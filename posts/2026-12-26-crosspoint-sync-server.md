---
title: "Crosspoint Sync Server"
date: 2026-12-26
tags: [ereader, picco, kobo, crosspoint, selfhosting, docker, podman]
summary: "Save reading progress to remote server"
preview: 1
thumbnail: /images/crosspoint-sync-server/paste-20261226-233721.webp
preview_image: /images/crosspoint-sync-server/paste-20261226-233721.webp
---

## Crosspoint Sync Server
[Crosspoint Sync Server](https://github.com/crosspoint-reader/crosspoint-sync/tree/main) lets you host a server to save progress and clippings between devices with a nice web interface.

![](/images/crosspoint-sync-server/paste-20261226-233721.webp)
![](/images/crosspoint-sync-server/paste-20261226-233749.webp)

## Picco Settings

Settings / Connectivity / Crosspoint Sync

You can create the user here or in the web URL.

Be sure to `Send Document Metadata` and `Sync Clippings`. 

For debugging, set `Sync Behavior` to `Ask Every Time` but I leave on `Smart Sync`. 

Most importantly set `Sync on Sleep`.

## Kobo / KOReader Settings

Install the latest [KOReader](https://github.com/koreader/koreader/releases) version and [Crosspoint Reader Plugin](https://github.com/crosspoint-reader/calibre-plugins/releases).

Authenticate KOReader from Settings (first tab), `NEW: Crosspoint Sync` and when in a document `Progress Sync` with `custom sync server`. You need both, but the behaviors use the existing Progress Sync hooks.

## Using the public site

Just directly use [https://sync.crosspointreader.com/app/](https://sync.crosspointreader.com/app/)

## Container Compose

If you want to self-host:

```
services:
  crosspoint-sync:
    image: ghcr.io/crosspoint-reader/crosspoint-sync:sha-e5dce3f
    container_name: crosspoint-sync
    restart: unless-stopped
    ports:
      - "127.0.0.1:4001:8080"
    volumes:
      - ./data:/app/data
    environment:
      LISTEN_ADDRESS: "::"
      TRUST_PROXY: "true"
      REGISTRATION_DIABLED: "false"
```

## Issues (YMMV)
### Imperfect audiobookshelf sync (WIP)

It has many connectors but 50% in my epub was not 50% in my audiobook - so I'm going to wait for them to implement whisper and word-level audiobook syncing. [gittezla/audiobookshelf-crosspoint-sync](https://github.com/gittezla/audiobookshelf-crosspoint-sync) does achieve this and reasonably quickly but it only has manual triggers. It appears to be a work-in-progress feature with [PR 228](https://github.com/crosspoint-reader/crosspoint-sync/pull/228)

![](/images/crosspoint-sync-server/paste-20261226-233813.webp)