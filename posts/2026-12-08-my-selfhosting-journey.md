---
title: "My self-hosting journey"
date: 2026-12-08
tags: [linux, selfhosting, docker, podman]
summary: "Twenty-seven years of linux computers in closets, one year at a time."
links: false   # no "Links in this post" list; the timeline links each entry already
---

<div class="chart" style="margin:0 0 var(--space-4)">
<svg viewBox="0 0 790 320" width="100%" role="img" aria-labelledby="shj-title" style="display:block"><title id="shj-title">Running total of containers and things I wrote, 2020 to 2026. Containers: 1 in 2020, 2 in 2021, 2 in 2022, 2 in 2023, 2 in 2024, 2 in 2025, 19 in 2026. Written by me: 1 in 2020, 1 in 2021, 4 in 2022, 6 in 2023, 8 in 2024, 9 in 2025, 12 in 2026.</title><defs><filter id="shj-p1" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter><filter id="shj-p2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="2.8"/></filter></defs><path d="M44 204.0H640" filter="url(#shj-p1)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:1;opacity:0.3825"/><path d="M44 204.0H640" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.6;opacity:0.2025"/><text x="34" y="210.0" text-anchor="end" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">5</text><path d="M44 146.0H640" filter="url(#shj-p1)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:1;opacity:0.3825"/><path d="M44 146.0H640" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.6;opacity:0.2025"/><text x="34" y="152.0" text-anchor="end" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">10</text><path d="M44 88.0H640" filter="url(#shj-p1)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:1;opacity:0.3825"/><path d="M44 88.0H640" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.6;opacity:0.2025"/><text x="34" y="94.0" text-anchor="end" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">15</text><path d="M44 30.0H640" filter="url(#shj-p1)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:1;opacity:0.3825"/><path d="M44 30.0H640" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.6;opacity:0.2025"/><text x="34" y="36.0" text-anchor="end" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">20</text><text x="34" y="268" text-anchor="end" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">0</text><path d="M40 262H646" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M40 262H646" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><text x="44.0" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">2020</text><text x="143.3" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">2021</text><text x="242.7" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">2022</text><text x="342.0" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">2023</text><text x="441.3" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">2024</text><text x="540.7" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">2025</text><text x="640.0" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">2026</text><path d="M44.0 250.4 C77.1 246.5 110.2 238.8 143.3 238.8 C176.4 238.8 209.6 238.8 242.7 238.8 C275.8 238.8 308.9 238.8 342.0 238.8 C375.1 238.8 408.2 238.8 441.3 238.8 C474.4 238.8 507.6 238.8 540.7 238.8 C573.8 238.8 606.9 99.6 640.0 41.6" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:2;opacity:0.85"/><path d="M44.0 250.4 C77.1 246.5 110.2 238.8 143.3 238.8 C176.4 238.8 209.6 238.8 242.7 238.8 C275.8 238.8 308.9 238.8 342.0 238.8 C375.1 238.8 408.2 238.8 441.3 238.8 C474.4 238.8 507.6 238.8 540.7 238.8 C573.8 238.8 606.9 99.6 640.0 41.6" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.2;opacity:0.45"/><path d="M40.0 250.4a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M40.0 250.4a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="44.0" cy="250.4" r="10" style="fill:transparent"><title>2020: 1 containers in total</title></circle><path d="M139.3 238.8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M139.3 238.8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="143.3" cy="238.8" r="10" style="fill:transparent"><title>2021: 2 containers in total</title></circle><path d="M238.7 238.8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M238.7 238.8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="242.7" cy="238.8" r="10" style="fill:transparent"><title>2022: 2 containers in total</title></circle><path d="M338.0 238.8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M338.0 238.8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="342.0" cy="238.8" r="10" style="fill:transparent"><title>2023: 2 containers in total</title></circle><path d="M437.3 238.8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M437.3 238.8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="441.3" cy="238.8" r="10" style="fill:transparent"><title>2024: 2 containers in total</title></circle><path d="M536.7 238.8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M536.7 238.8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="540.7" cy="238.8" r="10" style="fill:transparent"><title>2025: 2 containers in total</title></circle><path d="M636.0 41.6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M636.0 41.6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="640.0" cy="41.6" r="10" style="fill:transparent"><title>2026: 19 containers in total</title></circle><path d="M44.0 250.4 C77.1 250.4 110.2 250.4 143.3 250.4 C176.4 250.4 209.6 224.9 242.7 215.6 C275.8 206.3 308.9 200.1 342.0 192.4 C375.1 184.7 408.2 174.4 441.3 169.2 C474.4 164.0 507.6 163.4 540.7 157.6 C573.8 151.8 606.9 134.4 640.0 122.8" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6;stroke-width:2;opacity:0.85"/><path d="M44.0 250.4 C77.1 250.4 110.2 250.4 143.3 250.4 C176.4 250.4 209.6 224.9 242.7 215.6 C275.8 206.3 308.9 200.1 342.0 192.4 C375.1 184.7 408.2 174.4 441.3 169.2 C474.4 164.0 507.6 163.4 540.7 157.6 C573.8 151.8 606.9 134.4 640.0 122.8" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6;stroke-width:1.2;opacity:0.45"/><path d="M40.0 246.4L48.0 254.4M48.0 246.4L40.0 254.4" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M40.0 246.4L48.0 254.4M48.0 246.4L40.0 254.4" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="44.0" cy="250.4" r="10" style="fill:transparent"><title>2020: 1 written by me in total</title></circle><path d="M139.3 246.4L147.3 254.4M147.3 246.4L139.3 254.4" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M139.3 246.4L147.3 254.4M147.3 246.4L139.3 254.4" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="143.3" cy="250.4" r="10" style="fill:transparent"><title>2021: 1 written by me in total</title></circle><path d="M238.7 211.6L246.7 219.6M246.7 211.6L238.7 219.6" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M238.7 211.6L246.7 219.6M246.7 211.6L238.7 219.6" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="242.7" cy="215.6" r="10" style="fill:transparent"><title>2022: 4 written by me in total</title></circle><path d="M338.0 188.4L346.0 196.4M346.0 188.4L338.0 196.4" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M338.0 188.4L346.0 196.4M346.0 188.4L338.0 196.4" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="342.0" cy="192.4" r="10" style="fill:transparent"><title>2023: 6 written by me in total</title></circle><path d="M437.3 165.2L445.3 173.2M445.3 165.2L437.3 173.2" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M437.3 165.2L445.3 173.2M445.3 165.2L437.3 173.2" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="441.3" cy="169.2" r="10" style="fill:transparent"><title>2024: 8 written by me in total</title></circle><path d="M536.7 153.6L544.7 161.6M544.7 153.6L536.7 161.6" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M536.7 153.6L544.7 161.6M544.7 153.6L536.7 161.6" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="540.7" cy="157.6" r="10" style="fill:transparent"><title>2025: 9 written by me in total</title></circle><path d="M636.0 118.8L644.0 126.8M644.0 118.8L636.0 126.8" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M636.0 118.8L644.0 126.8M644.0 118.8L636.0 126.8" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="640.0" cy="122.8" r="10" style="fill:transparent"><title>2026: 12 written by me in total</title></circle><text x="654" y="47.6" style="font-family:var(--font-hand);fill:var(--text);font-size:21px">19 containers</text><text x="654" y="128.8" style="font-family:var(--font-hand);fill:var(--text);font-size:21px">12 written by me</text><path d="M54 20H84" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:2;opacity:0.85"/><path d="M54 20H84" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.2;opacity:0.45"/><path d="M65 20a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M65 20a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><text x="92" y="26" style="font-family:var(--font-hand);fill:var(--text);font-size:20px">containers</text><path d="M204 20H234" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6;stroke-width:2;opacity:0.85"/><path d="M204 20H234" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6;stroke-width:1.2;opacity:0.45"/><path d="M215 16L223 24M223 16L215 24" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M215 16L223 24M223 16L215 24" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><text x="242" y="26" style="font-family:var(--font-hand);fill:var(--text);font-size:20px">written by me</text></svg>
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

### 2026-12-09 | Salem cat camera web app
![Salem cat camera web app](/images/salem-cat-camera/salem-cat-camera-web-app.webp)
![Salem detector debug page](/images/salem-cat-camera/salem-detector-debug-page-2.webp)

Making sure our outdoor cat is comfy in the winter. 

:::

Cheers!