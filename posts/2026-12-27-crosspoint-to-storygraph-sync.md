---
title: "Crosspoint to Storygraph Sync"
date: 2026-12-27
tags: [ereader, crosspoint, koreader, storygraph, docker, podman, selfhosting, picco, kobo]
summary: "Bridging my self-hosted CrossPoint Sync server to The StoryGraph with a lightweight Python sidecar container so both my BOOX Picco and Kobo Libra 2 sync reading progress automatically."
thumbnail: /images/crosspoint-to-storygraph-sync/paste-20261227-161005.webp
preview_image: /images/crosspoint-to-storygraph-sync/paste-20261227-161005.webp
thumbnail_keep_aspect: true
---

In my previous post on setting up CrossPoint Sync, I walked through self-hosting a central sync server using crosspoint-sync so my BOOX Picco (running native CrossPoint firmware) and my Kobo Libra 2 (running KOReader) could share reading progress seamlessly.

Because both devices already report their progress to the same self-hosted CrossPoint server, adding a server-side bridge means both e-readers now automatically push reading progress to The StoryGraph without needing separate device plugins or manual updates.

![](/images/crosspoint-to-storygraph-sync/paste-20261227-161005.webp)

## The Solution: [crosspoint-storygraph-sync](https://github.com/chrisbrasington/crosspoint-storygraph-sync)

Since The StoryGraph does not offer a public API, I put together a small Python sidecar container — [crosspoint-storygraph-sync](https://github.com/chrisbrasington/crosspoint-storygraph-sync) — that runs alongside the main CrossPoint Sync container.

Every 15 minutes, it:

1. Queries the CrossPoint Sync REST API (/api/v1/progress) for my specific user account.
2. Compares the rounded reading percentage against a local JSON state file (storygraph_sync_state.json), skipping any book whose percentage hasn't changed.
3. Fuzzy-matches the title against my StoryGraph Currently Reading shelf (stripping tags like (light novel) automatically, with a --map CLI flag for manual overrides).
4. Submits the updated percentage directly to StoryGraph's Rails endpoint using browser session cookies.

## Docker Compose Setup

The sidecar drops right into the existing docker-compose.yml next to crosspoint-sync and talks to it over Docker's internal network:
```yaml
services:
  crosspoint-sync:
    image: ghcr.io/crosspoint-reader/crosspoint-sync:latest
    container_name: crosspoint-sync
    restart: unless-stopped
    ports:
      - "8080:8080"
    volumes:
      - ./data:/data

  storygraph-sync:
    build:
      context: ./storygraph-sync
    container_name: storygraph-sync
    restart: unless-stopped
    depends_on:
      - crosspoint-sync
    env_file:
      - ./storygraph-sync/.env
    environment:
      - SYNC_INTERVAL=900 # Check every 15 minutes
    volumes:
      - ./storygraph-sync/data:/app/data
```

## Obtaining Your StoryGraph Cookies

To authenticate without an API, the container uses two cookies from an active browser session:

1. Open The StoryGraph in your browser and log in (make sure "Remember me" is checked).
2. Open Developer Tools (F12), then go to Application (Chrome/Edge) or Storage (Firefox) → Cookies → https://app.thestorygraph.com.
3. Copy the values for:
    - _story_graph_session (required)
    - remember_user_token (optional, helps keep the session alive longer)
4. Paste both values into your .env file as STORYGRAPH_SESSION_COOKIE and STORYGRAPH_REMEMBER_TOKEN.

##Cookie Expiration and Refreshing

To keep the session alive automatically, the script persists rotated cookies to sg_cookies.json and sends a daily keep-alive check during quiet reading weeks. Even so, because this relies on unofficial web session cookies, they can still expire eventually—such as after a server-side session reset or if you log out in the browser you copied them from.

When that happens, the script catches the redirect to users/sign_in and logs an error without overwriting your progress state. To refresh your session:

1. Log back into The StoryGraph in your browser and copy the new _story_graph_session (and remember_user_token) values from DevTools.
2. Update your .env file with the new cookie strings.
3. Recreate the sidecar container to load the updated .env values, then re-seed the 

persisted cookie jar (no image rebuild required):
```bash
docker compose up -d --force-recreate storygraph-sync
docker compose exec storygraph-sync python storygraph_sync.py --live --reset-cookies --heartbeat
```

Check out the full setup, Dockerfile, and example config files in the [crosspoint-storygraph-sync](https://github.com/chrisbrasington/crosspoint-storygraph-sync) repository.
