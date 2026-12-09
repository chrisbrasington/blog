---
title: "My self-hosting journey"
date: 2026-12-08
tags: [selfhosting, homelab]
summary: "Twenty-seven years of computers in closets, one year at a time."
draft: true
---

Placeholder data. Every entry, date and image below is made up so the timeline layout has something to show. Replace as you go.

::: timeline

### 2000 | 800 MHz Pentium II

After the `Apple II`, my first computer with `Windows Melinnium Edition (ME)` was so atrocious that even my twelve-year-old self started experimenting with because a friend's father had `Red Hat` CDs. 

I remember taking a mechanical drive out of this machine into a friend's machine for a copy of the anime `Cowboy Bebop`. 

### 2004 | Ubuntu LAMP server

Ubuntu was a large jump for accessibility. Here I remember experimenting with a LAMP (linux, apache, mysql, php) server and making a simple HTML private website.

### 2008 | mt-daapd music

In college, I hosted a linux music server compatible with iTunes. I found out many people on campus liked it because it was an "outdated" version where music could be downloaded from it - I had no idea. It just let me play music over the network. This was when ipods were a thing but before iphones. I had neither, but I did have a macbook for a year or two. 

### 2010 | Seti@home

I got into [Seti@home](https://setiathome.berkeley.edu/) part of distributed computing [Folding@home](https://en.wikipedia.org/wiki/Folding%40home) cause my first job out of college didn't care what I did on a server all that much. 

### 2011 | Raspberry Pi

[Raspberry Pi](https://www.raspberrypi.com/) is still one of the coolest way to host a lightweight server.

### 2013 | RAID System

4x RAID haddrive system, the server let it become a NAS (network assisted storage). Nothing fancy, I would just use `sftp` and still do over [nextcloud](https://nextcloud.com/).

### 2015 | Plex

[Plex](https://plex.tv/) was the first third-party program I really got into for a home server. It let me me stream my video to my TV. 

I still use this today. I never switched to [jellyfin](https://jellyfin.org/)
tags: #container

### 2016 | Washer/Dryer Monitor

Using an ESP8266, I wrote a [script with a shake sensor](https://github.com/chrisbrasington/washer-dryer-pushover-status-monitor-ESP8266) to text me when the washer and dryer was done. It was smart enough to not bug me if I couldn't yet move clothes into the dryer.
tags: #custom

### 2021-04 | valhalla (2.0)

Obtained a 12-year old decomissioned server from work. In 2026 it's still running.

### 2021-05 | [Home Assistant](https://www.home-assistant.io/)

Home automation of lights, thermometers, cameras, and various iOT devices.
tags: #container

### 2022-12-03 | AI Telephone Bot

When chatGPT AI was new, I experimented learning python and how to construct a discord bot. Honestly, it was mostl reading disord.py documentation. But I was able to make a [game-turn-bot](https://github.com/chrisbrasington/discord-game-turn-bot) listened to players for an image and maintained game-state and active turns. The game is still being played to this day.
tags: #python #custom

### 2022-12-14 | Deep Rock Bot

Discord Bot #2 - kept automated events before discord added reoccuring events.
tags: #python #custom

### 2022-12-31 | Manga Downloader

Using [mangadex](https://mangadex.org) [API](https://api.mangadex.org/docs/?ref=public_apis), [manga-downloader-sync](https://github.com/chrisbrasington/manga-downloader-sync) but downloaded manga images and created PDFs for my kobo ereader. It later got a web interface.
tags: #python #html #lua #custom

### 2023-04-15 | Screenshot Bot

Discord Bot #3 - [screenshot-bot](https://github.com/chrisbrasington/screenshot-bot) uses [steam API](https://steamcommunity.com/dev) to download uploaded screenshots and post into reddit. 
tags: #python #custom

### 2023-04-15 | Sonic Bot

Discord Bot #4 - [sonic-bot](https://github.com/chrisbrasington/sonic-bot) uses [VADER](https://vadersentiment.readthedocs.io/en/latest/) sentiment analysis to detect if a person is positive, negative or neutral. I mostly use it to annoy my friends. 
tags: #python #custom

### 2024-03-28 | Portfolio - [chrisincode.com](https://chrisincode.com/)

A static github pages. Started pretty basic and got refreshed for a single-screen app interface.
tags: #python #html #js #custom

### 2024-07-27 | One Piece Downloader

A breakout of manga-downloader, [onepiece_dl](https://github.com/chrisbrasington/onepiece_dl) required special scheduling. Latest One Piece manga chapters generally release a chapter a week sometimes with a 2 week break. 

This grew to a discord notifier (bot #5) to upload PDFs.
tags: #python #html #custom

### 2025-05-16 | [Denver Sky Image](https://github.com/chrisbrasington/denver-skyimage)

A way to record the Denver Museum of Nature & Science's City Park camera (and others) without overlap and play in a dashboard. 
tags: #python #custom 

### 2026-04-13 | [YouTube Zero](https://github.com/chrisbrasington/youtube-zero)

A way for me to add my youtube descriptions to folders (like gaming) and when I watch or dismiss a video it disappears. This removes the addictive algorithmic discover feed and becomes a reductive subscription list where I can glance at many videos without scrolling.  
tags: #python #custom 

### 2026-05-04 | [Calibre-web](https://github.com/janeczku/calibre-web) 

Calibre for epub ebooks was on this server's NAS but this is when I shifted it to a server. [Calibre-web](https://github.com/janeczku/calibre-web) with [OPDS](https://opds.io/learn.html) (Open Public Distribution System) let me pull books from my server to my ereader over wifi. 
tags: #container

### 2026-05-16 | Homepage Dashboard

[dash](https://gethomepage.dev/) is just a fancy homepage for containers.
tags: #container

### 2026-05-16 | [Flatnotes](https://github.com/Dullage/flatnotes)

A private replacement to google keep.
tags: #container

### 2026-05-19 | Docker Registry 

A private container registry because I was building images on a machine different than the server.
tags: #container

### 2026-06-04 | [Caddy](https://caddyserver.com/)

A way to reverse proxy and get off using http and ports and start using subdomains
tags: #container

### 2026-06-06 | [Audiobookshelf](https://audiobookshelf.org/) 

Immediately became my favorite container, this became a host for all my audiobooks and an alternative to audible.
tags: #container

### 2026-06-08 | [RomM](https://romm.app/)

A way to host all my retro game files because I only kept what I was playing on my device.
tags: #container

### 2026-06-11 | [Portainer](https://www.portainer.io/)

A way to track containers. 
tags: #container

### 2026-06-13 | [Mealie](https://mealie.io/) 

A way for the family to record and extract receipes websites.
tags: #container

### 2026-06-13 | [Plex](https://plex.tv) 

I had finally gained enough confidence to port my plex library from the host to a container because I found containers easier to update.
tags: #container

### 2026-07-01 | [AdGuard](https://adguard.com/en/welcome.html) 

Adblocking for the network.
tags: #container

### 2026-07-03 | [Chris and Codie .com](https://chrisandcodie.com/) 

Originally made in wordpress in 2018, I both ported it into a custom webapp and moved to self hosting.
tags: #custom #container #python #html #js

### 2026-07-05 | [Beszel](https://www.beszel.dev/)

[Beszel](https://www.beszel.dev/), the cooler [Portainer](https://www.portainer.io/)
tags: #container

### 2026-07-29 | [Diun](https://github.com/crazy-max/diun) 

I started using duin to text me (via signal) when containers had updates. Until I replaced this with a custom updater script called [stackup](https://github.com/chrisbrasington/stackup).
tags: #container

### 2026-11-21 | [BookOrbit](https://bookorbit.app/)

[BookOrbit](https://bookorbit.app/) did not replace [Calibre-web](https://github.com/janeczku/calibre-web) or [Audiobookshelf](https://audiobookshelf.org/), but it did offer a cool combination of both and a way to make a [read-aloud worker](https://blog.chrisincode.com/posts/the-painful-heroic-journey-of-adding-an-old-gpu-to-a-server/#book-orbit-custom-read-aloud-worker) to create a file that both play audio and display epub a the same time or sync an audiobook player app like [absorb](https://github.com/pounat/absorb) to a epub reader like [koreader](https://koreader.rocks/)
tags: #container

### 2026-12-02 | This blog

Github pages - you're here now!
tags: #custom #python

:::

Text after the timeline is a normal post again.
