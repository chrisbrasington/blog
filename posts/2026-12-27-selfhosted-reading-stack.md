---
title: "#selfhosted reading stack"
date: 2026-12-27
tags: [ereader, crosspoint, koreader, docker, podman, storygraph, selfhosting, picco, kobo]
summary: "Overview of everything book related to #selfhosting"
thumbnail: /images/crosspoint-to-storygraph-sync/paste-20261227-161005.webp
preview_image: /images/crosspoint-to-storygraph-sync/paste-20261227-161005.webp
thumbnail_keep_aspect: true
---

## My #selfhosted Reading & Listening Stack

![Self-Hosted Reading Stack](/images/selfhosted-reading-stack/selfhosted-reading-stack.svg)

Here is a quick look at how I manage, read, and track ebooks and audiobooks across my devices without relying on proprietary ecosystems.

### The Server Stack
* **[Calibre-Web](https://github.com/janeczku/calibre-web)** — Hosts my ebook library and serves an OPDS (Open Publication Distirbution System) catalog so I can browse and download books directly over Wi-Fi.
* **[crosspoint-sync](https://github.com/crosspoint-reader/crosspoint-sync)** — Acts as my central sync hub, saving reading positions and highlights across e-readers.
* **[crosspoint-storygraph-sync](https://github.com/chrisbrasington/crosspoint-storygraph-sync)** — Pushes my reading progress from `crosspoint-sync` to The StoryGraph using session cookies since StoryGraph doesn't have a public API yet.
* **[Audiobookshelf](https://github.com/audiobookshelf/audiobookshelf)** — Serves and tracks my audiobooks. I'm keeping it separate from `crosspoint-sync` for now until word-level Whisper timestamp matching is implemented.

### Devices
* **Kobo Libra 2 ([KOReader](https://github.com/koreader/koreader))** & **BOOX Picco ([CrossPoint](https://crosspointreader.com/))** — Pull ebooks from Calibre-Web via OPDS and sync progress and clippings to `crosspoint-sync`.
* **Android** ([Absorb player](https://github.com/pounat/absorb)) / ([Absorb player AppStore](https://play.google.com/store/apps/details?id=com.barnabas.absorb&hl=en-US&pli=1)) — Connects to Audiobookshelf for listening on the go.
