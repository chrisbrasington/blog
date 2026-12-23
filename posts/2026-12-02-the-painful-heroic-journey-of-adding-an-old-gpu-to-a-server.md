---
title: "The painful, heroic journey of adding an old 1060 GPU to a linux server"
date: 2026-12-02
tags: [selfhosting, docker, podman, nvidia, amd, gpu]
summary: "Outdated hardware can be powerful and a pain"
thumbnail: /images/the-painful-heroic-journey-of-adding-an-old-gpu-to-a-server/paste-20261223-161116.webp
thumbnail_fit: contain
thumbnail_zoom: false
---

In 2026, I've been [#amd](/tags/amd/) team RED for years since `amdgpu` support in the linux kernel is easy-peasy. But I had old  [#nvidia](/tags/nvidia/) tech lying around, so you know how that goes..

## GTX 1060ti 6GB in a server

### ok.. but why?

There's a containers I was running that had some computationally expensive operations that would just cook my... *checks notes* 17-year-old 4x XEON processor in my server (yeesh) such as..

- [plex](https://watch.plex.tv/) has GPU transcoding - so if you change the streaming quality of a video on the fly while watching
- [home assistant](https://www.home-assistant.io/) can do text-to-speech with [wyoming-faster-whisper](https://github.com/OHF-Voice/wyoming-faster-whisper) so it can talk to you and say "hey, I did turn on Christmas lights"
- [book orbit](https://bookorbit.app/) can create a [read-aloud](https://bookorbit.app/storyteller-read-aloud) file, which processes text from an ebook (epub) and audio from an audiobook (mp3). This file can play audio and highlight the text - or even cooler imo, listening to an audiobook via [absorb](https://github.com/pounat/absorb) on your phone can sycnronize your location on a kobo ereader with [KOreader](https://koreader.rocks/) allowing you to jump between audio and text reading in with a moving place holder.
    - on a CPU, this took over an hour to process for a 20 hour audiobook
    - on a GPU, this took under 10 minutes
- [immich](https://immich.app/) - machine learning analysis for photographs, like google photos

My server hosts a public website, so these tasks I would not want to run on the CPU.

### what was challenging?

What sucked about using a 1000x series and older [CUDA](https://en.wikipedia.org/wiki/CUDA) is that these containers by default use newer CUDA. I had to lock in older versions of dependancies of containers - in the case of `book orbit` building my own worker container. 

> [!DISCLAIMER]
> Targeting older GPU/CUDA dependancies was AI assisted - it's a challenging task.

## Results

### plex

Plex transcoding is enabled.

`docker-compose.yml`
```yaml
services:
  plex:
    #image: plexinc/pms-docker:1.43.2.10687-563d026ea  # pin to current version
    image: plexinc/pms-docker:latest
    container_name: plex
    network_mode: host # preserves existing LAN discovery
    restart: unless-stopped
    runtime: nvidia
    environment:
      - PLEX_UID=997      # matches existing plex uid
      - PLEX_GID=997      # matches existing plex gid
      - NVIDIA_VISIBLE_DEVICES=all
      - NVIDIA_DRIVER_CAPABILITIES=compute,video,utility
    volumes:
      - type: bind
        source: ./plex-library
        target: "/config/Library/Application Support/Plex Media Server"
      - type: bind
        source: /mnt/NAS
        target: /mnt/NAS
        read_only: true
    devices:
      - /dev/dri:/dev/dri   # hardware acceleration (render group access)
      - /dev/bus/usb:/dev/bus/usb

```
### home assistance - speech-to-text

`docker-compose.yml`
```yaml
services:
  homeassistant:
    image: ghcr.io/home-assistant/home-assistant:stable
    container_name: homeassistant
    restart: unless-stopped
    privileged: true
    network_mode: host
    volumes:
      - ./config:/config

  # Speech-to-text: faster-whisper on GTX 1060 (Pascal), CUDA 11.8 + cuDNN8, int8_float16 compute
  wyoming-whisper:
    build: ./wyoming-whisper
    gpus: all
    container_name: wyoming-whisper
    restart: unless-stopped
    command:
      - "python"
      - "-m"
      - "wyoming_faster_whisper"
      - "--model"
      - "small-int8"
      - "--language"
      - "en"
      - "--uri"
      - "tcp://0.0.0.0:10300"
      - "--data-dir"
      - "/data"
      - "--download-dir"
      - "/data"
      - "--device"
      - "cuda"
      - "--compute-type"
      - "int8"
    volumes:
      - ./whisper-data:/data
    ports:
      - 127.0.0.1:10300:10300  # local only; Home Assistant uses host networking

  # Text-to-speech: Kokoro (82M param, CPU ONNX)
  kokoro-wyoming:
    image: ghcr.io/relvacode/kokoro-wyoming:latest
    container_name: kokoro-wyoming
    restart: unless-stopped
    ports:
      - 127.0.0.1:10210:10210  # local only
```

### book orbit - custom read-aloud worker

> [!WARNING]
> **Before copying:** this Dockerfile pipes the NodeSource setup script into `bash`, lets every package run its install scripts (`--dangerously-allow-all-builds`) and builds whatever is on Book Orbit's main branch. Fine for a box you control. Read the script and pin a commit if you want repeatable builds.

`Dockerfile.cuda`
```dockerfile
FROM nvidia/cuda:12.6.3-cudnn-runtime-ubuntu24.04

ENV DEBIAN_FRONTEND=noninteractive
ENV LD_LIBRARY_PATH="/usr/local/cuda/lib64:/usr/lib/x86_64-linux-gnu:${LD_LIBRARY_PATH}"

# Install Node.js 24, FFmpeg 7+, and build essentials
RUN apt-get update && apt-get install -y \
    curl git ca-certificates ffmpeg python3 make g++ \
    && curl -fsSL https://deb.nodesource.com/setup_24.x | bash - \
    && apt-get install -y nodejs \
    && corepack enable \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN git clone --depth 1 https://github.com/bookorbit/bookorbit.git .

# 1. Force onnxruntime-node@1.23.2 (CUDA 12.6 + cuDNN 9 + GTX 1060 sm_61) in pnpm-workspace.yaml & package.json
# 2. Run onnxruntime-node's postinstall script directly via node so pnpm 10/11 cannot block CUDA .so downloads
RUN node -e '\
  const fs = require("fs"); \
  for (const pkgPath of ["./package.json", "./workers/read-aloud/package.json"]) { \
    if (!fs.existsSync(pkgPath)) continue; \
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8")); \
    for (const field of ["dependencies", "devDependencies", "optionalDependencies"]) { \
      if (pkg[field]?.["onnxruntime-node"]) pkg[field]["onnxruntime-node"] = "1.23.2"; \
    } \
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2)); \
  } \
  let ws = fs.existsSync("./pnpm-workspace.yaml") ? fs.readFileSync("./pnpm-workspace.yaml", "utf8") : ""; \
  ws = ws.replace(/onnxruntime-node:[^\n]*/g, ""); \
  if (!ws.includes("overrides:")) { \
    ws += "\noverrides:\n  onnxruntime-node: 1.23.2\n"; \
  } else { \
    ws = ws.replace("overrides:", "overrides:\n  onnxruntime-node: 1.23.2"); \
  } \
  if (ws.includes("onlyBuiltDependencies:")) { \
    ws = ws.replace("onlyBuiltDependencies:", "onlyBuiltDependencies:\n  - onnxruntime-node"); \
  } else { \
    ws += "\nonlyBuiltDependencies:\n  - onnxruntime-node\n"; \
  } \
  fs.writeFileSync("./pnpm-workspace.yaml", ws); \
' && pnpm install --no-frozen-lockfile --dangerously-allow-all-builds || pnpm install --no-frozen-lockfile \
  && node "$(find node_modules -path '*onnxruntime-node@1.23.2/node_modules/onnxruntime-node/script/install.js' | head -n 1)" \
  && ! find node_modules -path "*onnxruntime-node@1.30*" | grep -q . \
  && test -f "$(find node_modules -name 'libonnxruntime_providers_cuda.so' | head -n 1)" \
  && pnpm --filter @bookorbit/types build \
  && pnpm --filter @bookorbit/read-aloud-worker build

EXPOSE 8787
CMD ["pnpm", "--filter", "@bookorbit/read-aloud-worker", "start"]
```

`docker-compose.yml` (snippet)
```yaml
name: bookorbit

services:
  app:
    container_name: bookorbit-app
    image: ${APP_IMAGE?required}
    restart: unless-stopped
    init: true
    # (needed before an AI provider key can be saved) reach the app from .env through env_file.
    env_file:
      - .env
    ports:
      - "${APP_PORT:-3000}:${PORT:-3000}"
    environment:
      NODE_ENV: production
      PORT: ${PORT:-3000}
      DATABASE_URL: ${DATABASE_URL:-}
      POSTGRES_HOST: ${POSTGRES_HOST:-postgres}
      POSTGRES_PORT: ${POSTGRES_PORT:-5432}
      POSTGRES_USER: ${POSTGRES_USER?required}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD?required}
      POSTGRES_DB: ${POSTGRES_DB?required}
      JWT_SECRET: ${JWT_SECRET?required}
      SETUP_BOOTSTRAP_TOKEN: ${SETUP_BOOTSTRAP_TOKEN?required}
      APP_URL: ${APP_URL?required}
      CLIENT_URL: ${CLIENT_URL:-${APP_URL?required}}
      TZ: ${TZ:-UTC}
      PUID: ${PUID:-1000}
      PGID: ${PGID:-1000}
      NODE_MAX_OLD_SPACE_SIZE: ${NODE_MAX_OLD_SPACE_SIZE:-auto}
      BOOK_DOCK_PATH: ${BOOK_DOCK_PATH:-}
      LIBRARY_BROWSE_ROOT: ${LIBRARY_BROWSE_ROOT:-}
      DISABLE_LOCAL_AUTH: ${DISABLE_LOCAL_AUTH:-false}
      READ_ALOUD_WORKER_URL: ${READ_ALOUD_WORKER_URL:-}
      READ_ALOUD_WORKER_TOKEN: ${READ_ALOUD_WORKER_TOKEN:-}
      READ_ALOUD_WORKER_TOKEN_FILE: ${READ_ALOUD_WORKER_TOKEN_FILE:-}
      READ_ALOUD_MAX_OUTPUT_BYTES: ${READ_ALOUD_MAX_OUTPUT_BYTES:-21474836480}
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - ./data/app:/data
      - /mnt/NAS/ebooks:/books:ro     # Point to your NAS Calibre folder as read-only
      - /mnt/NAS/audiobooks:/audiobooks:ro
      - /mnt/NAS/read-aloud:/read-aloud
    read_only: true
    tmpfs:
      - /tmp
    cap_drop:
      - ALL
    cap_add:
      - CHOWN
      - DAC_OVERRIDE
      - FOWNER
      - SETGID
      - SETUID
    security_opt:
      - no-new-privileges:true
    stop_grace_period: 30s

  # Opt-in: set COMPOSE_PROFILES=read-aloud, READ_ALOUD_WORKER_URL=http://read-aloud-worker:8787,
  # and a shared READ_ALOUD_WORKER_TOKEN. The worker is private to the compose network and runs on
  # CUDA GPU. It reads libraries read-only and writes only its own read-aloud folder; libraries mounted
  # elsewhere in the app need the same read-only mount here and a READ_ALOUD_LIBRARY_ROOTS entry.
  read-aloud-worker:
    container_name: bookorbit-read-aloud-worker
    image: ${READ_ALOUD_WORKER_IMAGE:-bookorbit-read-aloud-worker:cuda}
    build:
      context: .
      dockerfile: Dockerfile.cuda
    profiles: ["read-aloud"]
    restart: unless-stopped
    labels:
      - "homepage.group=Media"
      - "homepage.name=BookOrbit Read-Aloud Worker"
      - "homepage.icon=mdi-account-voice"
      - "homepage.description=Speech alignment and audio sync worker"
    env_file:
      - .env
    environment:
      READ_ALOUD_WORKER_HOST: 0.0.0.0
      READ_ALOUD_WORKER_TOKEN: ${READ_ALOUD_WORKER_TOKEN:-}
      READ_ALOUD_WORKER_TOKEN_FILE: ${READ_ALOUD_WORKER_TOKEN_FILE:-}
      READ_ALOUD_LIBRARY_ROOTS: ${READ_ALOUD_LIBRARY_ROOTS:-/read-aloud}
      READ_ALOUD_WORK_ROOT: /data/read-aloud/jobs
      READ_ALOUD_CTC_DEVICE: ${READ_ALOUD_CTC_DEVICE:-cuda}
      READ_ALOUD_CTC_DTYPE: ${READ_ALOUD_CTC_DTYPE:-fp32}
      READ_ALOUD_CTC_BATCH_SIZE: ${READ_ALOUD_CTC_BATCH_SIZE:-8}
      NVIDIA_VISIBLE_DEVICES: all
      NVIDIA_DRIVER_CAPABILITIES: compute,utility
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: 1
              capabilities: [gpu]
    depends_on:
      app:
        condition: service_healthy
    expose:
      - "8787"
    volumes:
      - /mnt/NAS/read-aloud:/read-aloud:ro
      - ./data/app/read-aloud:/data/read-aloud
    stop_grace_period: 60s
    healthcheck:
      test:
        [
          "CMD-SHELL",
          'node -e "const fs=require(''node:fs'');const token=process.env.READ_ALOUD_WORKER_TOKEN||fs.readFileSync(process.env.READ_ALOUD_WORKER_TOKEN_FILE,''utf8'').trim();fetch(''http://127.0.0.1:8787/health'',{headers:{authorization:''Bearer ''+token}}).then(r=>{if(!r.ok)process.exit(1)})"',
        ]
      interval: 30s
      timeout: 10s
      retries: 5
      start_period: 60s

  postgres:
    container_name: bookorbit-db
    image: pgvector/pgvector:pg18
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${POSTGRES_USER?required}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD?required}
      POSTGRES_DB: ${POSTGRES_DB?required}
      PGDATA: /var/lib/postgresql/data/pgdata
    volumes:
      - ./data/postgres:/var/lib/postgresql/data
    healthcheck:
      test:
        ["CMD-SHELL", 'pg_isready -U "$${POSTGRES_USER}" -d "$${POSTGRES_DB}"']
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 20s
```

That last one was a doozy, almost gave up. 
