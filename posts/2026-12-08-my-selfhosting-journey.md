---
title: "My self-hosting journey"
date: 2026-12-08
tags: [linux, selfhosting, docker, podman]
summary: "Twenty-seven years of linux computers in closets, one year at a time."
links: false   # no "Links in this post" list; the timeline links each entry already
---

<div class="chart" style="margin:0 0 var(--space-4)">
<svg viewBox="0 0 720 300" width="100%" role="img" aria-labelledby="shj-title" style="font-family:var(--font-body);display:block"><title id="shj-title">Containers and things I wrote, per year, 2015 to 2026. Containers: 1 in 2015, 1 in 2021, 15 in 2026. Written by me: 1 in 2016, 3 in 2022, 2 in 2023, 2 in 2024, 1 in 2025, 3 in 2026.</title><rect x="36" y="14" width="12" height="12" rx="2" style="fill:var(--term-blue)"/><text x="54" y="24" style="fill:var(--text);font-size:13px">Container</text><rect x="156" y="14" width="12" height="12" rx="2" style="fill:var(--accent)"/><text x="174" y="24" style="fill:var(--text);font-size:13px">Written by me</text><line x1="36" x2="712" y1="256.0" y2="256.0" style="stroke:var(--line);stroke-width:1"/><text x="28" y="260.0" text-anchor="end" style="fill:var(--muted);font-size:12px">0</text><line x1="36" x2="712" y1="185.3" y2="185.3" style="stroke:var(--line);stroke-width:1"/><text x="28" y="189.3" text-anchor="end" style="fill:var(--muted);font-size:12px">5</text><line x1="36" x2="712" y1="114.7" y2="114.7" style="stroke:var(--line);stroke-width:1"/><text x="28" y="118.7" text-anchor="end" style="fill:var(--muted);font-size:12px">10</text><line x1="36" x2="712" y1="44.0" y2="44.0" style="stroke:var(--line);stroke-width:1"/><text x="28" y="48.0" text-anchor="end" style="fill:var(--muted);font-size:12px">15</text><path d="M47.2 256V245.9Q47.2 241.9 51.2 241.9H59.2Q63.2 241.9 63.2 245.9V256Z" style="fill:var(--term-blue)"><title>2015: 1 container</title></path><text x="55.2" y="235.9" text-anchor="middle" style="fill:var(--text);font-size:12px">1</text><text x="64.2" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2015</text><path d="M121.5 256V245.9Q121.5 241.9 125.5 241.9H133.5Q137.5 241.9 137.5 245.9V256Z" style="fill:var(--accent)"><title>2016: 1 written by me</title></path><text x="129.5" y="235.9" text-anchor="middle" style="fill:var(--text);font-size:12px">1</text><text x="120.5" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2016</text><text x="176.8" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2017</text><text x="233.2" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2018</text><text x="289.5" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2019</text><text x="345.8" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2020</text><path d="M385.2 256V245.9Q385.2 241.9 389.2 241.9H397.2Q401.2 241.9 401.2 245.9V256Z" style="fill:var(--term-blue)"><title>2021: 1 container</title></path><text x="393.2" y="235.9" text-anchor="middle" style="fill:var(--text);font-size:12px">1</text><text x="402.2" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2021</text><path d="M459.5 256V217.6Q459.5 213.6 463.5 213.6H471.5Q475.5 213.6 475.5 217.6V256Z" style="fill:var(--accent)"><title>2022: 3 written by me</title></path><text x="467.5" y="207.6" text-anchor="middle" style="fill:var(--text);font-size:12px">3</text><text x="458.5" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2022</text><path d="M515.8 256V231.7Q515.8 227.7 519.8 227.7H527.8Q531.8 227.7 531.8 231.7V256Z" style="fill:var(--accent)"><title>2023: 2 written by me</title></path><text x="523.8" y="221.7" text-anchor="middle" style="fill:var(--text);font-size:12px">2</text><text x="514.8" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2023</text><path d="M572.2 256V231.7Q572.2 227.7 576.2 227.7H584.2Q588.2 227.7 588.2 231.7V256Z" style="fill:var(--accent)"><title>2024: 2 written by me</title></path><text x="580.2" y="221.7" text-anchor="middle" style="fill:var(--text);font-size:12px">2</text><text x="571.2" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2024</text><path d="M628.5 256V245.9Q628.5 241.9 632.5 241.9H640.5Q644.5 241.9 644.5 245.9V256Z" style="fill:var(--accent)"><title>2025: 1 written by me</title></path><text x="636.5" y="235.9" text-anchor="middle" style="fill:var(--text);font-size:12px">1</text><text x="627.5" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2025</text><path d="M666.8 256V48.0Q666.8 44.0 670.8 44.0H678.8Q682.8 44.0 682.8 48.0V256Z" style="fill:var(--term-blue)"><title>2026: 15 container</title></path><text x="674.8" y="38.0" text-anchor="middle" style="fill:var(--text);font-size:12px">15</text><path d="M684.8 256V217.6Q684.8 213.6 688.8 213.6H696.8Q700.8 213.6 700.8 217.6V256Z" style="fill:var(--accent)"><title>2026: 3 written by me</title></path><text x="692.8" y="207.6" text-anchor="middle" style="fill:var(--text);font-size:12px">3</text><text x="683.8" y="276" text-anchor="middle" style="fill:var(--muted);font-size:12px">2026</text></svg>
</div>

What I self-host today is a journey of my hobbies and my career through the lens of technology.

::: timeline

### 2000 | 800 MHz Pentium II
![Cowboy Bebop title card](/images/my-selfhosting-journey/cowboy-bebop-title-card.webp)

After the `Apple II`, my first computer with `Windows Millennium Edition (ME)` was so atrocious that even my young self started experimenting with Linux because a friend's father had `Red Hat` CDs. 

I remember taking a mechanical drive out of this machine into a friend's machine for a copy of the anime `Cowboy Bebop`. 

tags: #hardware

### 2004 | [Ubuntu](https://ubuntu.com/download) LAMP server
![Ubuntu logo](/images/my-selfhosting-journey/ubuntu-logo.svg){: .logo}

Ubuntu was a large jump for accessibility. Here I remember experimenting with a LAMP (linux, apache, mysql, php) server and making a simple HTML private website.

tags: #hardware

### 2008 | mt-daapd music
![Music note](/images/my-selfhosting-journey/music-note.svg){: .logo}

In college, I hosted a linux music server compatible with iTunes. I found out many people on campus liked it because it was an "outdated" version where music could be downloaded from it - I had no idea. It just let me play music over the network. This was when ipods were a thing but before iphones. I had neither, but I did have a macbook for a year or two. 

### 2009 | Minecraft
![Minecraft in 2009, when it was still called Cave Game](/images/my-selfhosting-journey/minecraft-in-2009-when-it-was-still-called-cave-game.webp)

Hosted a beta minecraft server for others in computer science.

That game really went places.

### 2009 | [Stone Crawl Soup](https://crawl.develz.org/)
![Dungeon Crawl Stone Soup in ASCII](/images/my-selfhosting-journey/dungeon-crawl-stone-soup-in-ascii.webp)

Hosted a leaderboard for friends for the game [Stone Crawl Soup](https://crawl.develz.org/).

### 2010 | Seti@home
![SETI@home Multi-Beam screensaver](/images/my-selfhosting-journey/seti-home-multi-beam-screensaver.webp)

I got into [Seti@home](https://setiathome.berkeley.edu/) part of distributed computing [Folding@home](https://en.wikipedia.org/wiki/Folding%40home) cause my first job out of college didn't care what I did on a server all that much. 

### 2011 | Raspberry Pi
![Raspberry Pi logo](/images/my-selfhosting-journey/raspberry-pi-logo.svg){: .logo}

[Raspberry Pi](https://www.raspberrypi.com/) is still one of the coolest way to host a lightweight server.

tags: #hardware

### 2013 | RAID System

4x RAID haddrive system, the server let it become a NAS (network assisted storage). Nothing fancy, I would just use `sftp` and still do over [nextcloud](https://nextcloud.com/).

tags: #hardware

### 2015 | Plex
![Plex logo](/images/my-selfhosting-journey/plex-logo.svg){: .logo}

[Plex](https://plex.tv/) was the first third-party program I really got into for a home server. It let me me stream my video to my TV. 

I still use this today. I never switched to [jellyfin](https://jellyfin.org/) tbh.
tags: #container

### 2016 | Washer/Dryer Monitor

Using an ESP8266, I wrote a [script with a shake sensor](https://github.com/chrisbrasington/washer-dryer-pushover-status-monitor-ESP8266) to text me when the washer and dryer was done. It was smart enough to not bug me if I couldn't yet move clothes into the dryer.
tags: #custom

### 2021-04 | valhalla (2.0)

Obtained a 12-year old decomissioned server from work. In 2026 it's still running.

tags: #hardware

### 2021-05 | [Home Assistant](https://www.home-assistant.io/)
![Home Assistant logo](/images/my-selfhosting-journey/home-assistant-logo.svg){: .logo}

Home automation of lights, thermometers, cameras, and various iOT devices.
tags: #container

### 2022-12-03 | AI Telephone Bot
![Discord logo](/images/my-selfhosting-journey/discord-logo.svg){: .logo}

When chatGPT AI was new, I experimented learning python and how to construct a discord bot. Honestly, it was mostl reading disord.py documentation. But I was able to make a [game-turn-bot](https://github.com/chrisbrasington/discord-game-turn-bot) listened to players for an image and maintained game-state and active turns. The game is still being played to this day.
tags: #python #custom

### 2022-12-14 | Deep Rock Bot
![Discord logo](/images/my-selfhosting-journey/discord-logo.svg){: .logo}

Discord Bot #2 - kept automated events before discord added reoccuring events.
tags: #python #custom

### 2022-12-31 | Manga Downloader
![Manga downloader web interface](/images/my-selfhosting-journey/manga-downloader-web-interface.webp)
![Manga PDF on a Kobo](/images/my-selfhosting-journey/manga-pdf-on-a-kobo.webp)

Using [mangadex](https://mangadex.org) [API](https://api.mangadex.org/docs/?ref=public_apis), [manga-downloader-sync](https://github.com/chrisbrasington/manga-downloader-sync) but downloaded manga images and created PDFs for my kobo ereader. It later got a web interface.
tags: #python #html #lua #custom

### 2023-04-15 | Screenshot Bot
![Discord logo](/images/my-selfhosting-journey/discord-logo.svg){: .logo}

Discord Bot #3 - [screenshot-bot](https://github.com/chrisbrasington/screenshot-bot) uses [steam API](https://steamcommunity.com/dev) to download uploaded screenshots and post into reddit. 
tags: #python #custom

### 2023-04-15 | Sonic Bot
![Discord logo](/images/my-selfhosting-journey/discord-logo.svg){: .logo}

Discord Bot #4 - [sonic-bot](https://github.com/chrisbrasington/sonic-bot) uses [VADER](https://vadersentiment.readthedocs.io/en/latest/) sentiment analysis to detect if a person is positive, negative or neutral. I mostly use it to annoy my friends. 
tags: #python #custom

### 2024-03-28 | Portfolio - [chrisincode.com](https://chrisincode.com/)
![chrisincode.com portfolio](/images/my-selfhosting-journey/chrisincode-com-portfolio.webp)
![chrisincode.com reading list](/images/my-selfhosting-journey/chrisincode-com-reading-list.webp)

A static github pages. Started pretty basic and got refreshed for a single-screen app interface.
tags: #python #html #js #custom

### 2024-07-27 | One Piece Downloader
![One Piece chapter list](/images/my-selfhosting-journey/one-piece-chapter-list.webp)
![One Piece chapter on an e-reader](/images/my-selfhosting-journey/one-piece-chapter-on-an-e-reader.webp)

A breakout of manga-downloader, [onepiece_dl](https://github.com/chrisbrasington/onepiece_dl) required special scheduling. Latest One Piece manga chapters generally release a chapter a week sometimes with a 2 week break. 

This grew to a discord notifier (bot #5) to upload PDFs.
tags: #python #html #custom

### 2025-05-16 | [Denver Sky Image](https://github.com/chrisbrasington/denver-skyimage)
![Denver Sky Image timeline view](/images/my-selfhosting-journey/denver-sky-image-timeline-view.webp)
![Denver Sky Image multi-view](/images/my-selfhosting-journey/denver-sky-image-multi-view.webp)

A way to record the Denver Museum of Nature & Science's City Park camera (and others) without overlap and play in a dashboard. 
tags: #python #custom 

### 2026-04-13 | [YouTube Zero](https://github.com/chrisbrasington/youtube-zero)
![YouTube Zero subscription list](/images/my-selfhosting-journey/youtube-zero-subscription-list.webp)
![YouTube Zero video menu](/images/my-selfhosting-journey/youtube-zero-video-menu.webp)

A way for me to add my youtube descriptions to folders (like gaming) and when I watch or dismiss a video it disappears. This removes the addictive algorithmic discover feed and becomes a reductive subscription list where I can glance at many videos without scrolling.  
tags: #python #custom 

### 2026-05-04 | [Calibre-web](https://github.com/janeczku/calibre-web) 
![Calibre-web logo](/images/my-selfhosting-journey/calibre-web-logo.svg){: .logo}

Calibre for epub ebooks was on this server's NAS but this is when I shifted it to a server. [Calibre-web](https://github.com/janeczku/calibre-web) with [OPDS](https://opds.io/learn.html) (Open Public Distribution System) let me pull books from my server to my ereader over wifi. 
tags: #container

### 2026-05-16 | Homepage Dashboard
![Homepage logo](/images/my-selfhosting-journey/homepage-logo.webp){: .logo}

[dash](https://gethomepage.dev/) is just a fancy homepage for containers.
tags: #container

### 2026-05-16 | [Flatnotes](https://github.com/Dullage/flatnotes)
![Flatnotes logo](/images/my-selfhosting-journey/flatnotes-logo.svg){: .logo}

A private replacement to google keep.
tags: #container

### 2026-05-19 | Docker Registry 
![Docker logo](/images/my-selfhosting-journey/docker-logo.svg){: .logo}

A private container registry because I was building images on a machine different than the server.
tags: #container

### 2026-06-04 | [Caddy](https://caddyserver.com/)
![Caddy logo](/images/my-selfhosting-journey/caddy-logo.svg){: .logo}

A way to reverse proxy and get off using http and ports and start using subdomains
tags: #container

### 2026-06-06 | [Audiobookshelf](https://audiobookshelf.org/) 
![Audiobookshelf logo](/images/my-selfhosting-journey/audiobookshelf-logo.svg){: .logo}

Immediately became my favorite container, this became a host for all my audiobooks and an alternative to audible.
tags: #container

### 2026-06-08 | [RomM](https://romm.app/)
![RomM logo](/images/my-selfhosting-journey/romm-logo.svg){: .logo}

A way to host all my retro game files because I only kept what I was playing on my device.
tags: #container

### 2026-06-11 | [Portainer](https://www.portainer.io/)
![Portainer logo](/images/my-selfhosting-journey/portainer-logo.svg){: .logo}

A way to track containers. 
tags: #container

### 2026-06-13 | [Mealie](https://mealie.io/) 
![Mealie logo](/images/my-selfhosting-journey/mealie-logo.svg){: .logo}

A way for the family to record and extract receipes websites.
tags: #container

### 2026-06-13 | [Plex](https://plex.tv) 
![Plex logo](/images/my-selfhosting-journey/plex-logo.svg){: .logo}

I had finally gained enough confidence to port my plex library from the host to a container because I found containers easier to update.
tags: #container

### 2026-07-01 | [AdGuard](https://adguard.com/en/welcome.html) 
![AdGuard Home logo](/images/my-selfhosting-journey/adguard-home-logo.svg){: .logo}

Adblocking for the network. This became two physical servers.
tags: #container #hardware

### 2026-07-03 | [Chris and Codie .com](https://chrisandcodie.com/) 
![Chris and Codie home page](/images/my-selfhosting-journey/chris-and-codie-home-page.webp)
![Chris and Codie photo gallery](/images/my-selfhosting-journey/chris-and-codie-photo-gallery.webp)
![Chris and Codie blog post](/images/my-selfhosting-journey/chris-and-codie-blog-post.webp)

Originally made in wordpress in 2018, I both ported it into a custom webapp and moved to self hosting.
tags: #custom #container #python #html #js

### 2026-07-05 | [Beszel](https://www.beszel.dev/)
![Beszel logo](/images/my-selfhosting-journey/beszel-logo.svg){: .logo}

[Beszel](https://www.beszel.dev/), the cooler [Portainer](https://www.portainer.io/)
tags: #container

### 2026-07-29 | [Diun](https://github.com/crazy-max/diun) 
![Diun logo](/images/my-selfhosting-journey/diun-logo.webp){: .logo}

I started using duin to text me (via signal) when containers had updates. Until I replaced this with a custom updater script called [stackup](https://github.com/chrisbrasington/stackup).
tags: #container

### 2026-11-21 | [BookOrbit](https://bookorbit.app/)
![BookOrbit logo](/images/my-selfhosting-journey/bookorbit-logo.webp){: .logo}

[BookOrbit](https://bookorbit.app/) did not replace [Calibre-web](https://github.com/janeczku/calibre-web) or [Audiobookshelf](https://audiobookshelf.org/), but it did offer a cool combination of both and a way to make a [read-aloud worker](https://blog.chrisincode.com/posts/the-painful-heroic-journey-of-adding-an-old-gpu-to-a-server/#book-orbit-custom-read-aloud-worker) to create a file that both play audio and display epub a the same time or sync an audiobook player app like [absorb](https://github.com/pounat/absorb) to a epub reader like [koreader](https://koreader.rocks/)
tags: #container

### 2026-12-02 | This blog

Github pages - you're here now!
tags: #custom #python

:::

Cheers!