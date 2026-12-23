---
title: "updating my Podman/Docker Compose stacks in bulk - via stackup"
date: 2026-12-06
tags: [selfhosting, docker, podman, python]
summary: "A small menu-driven helper that does docker compose pull and up -d across all my self-hosted apps"
thumbnail: /images/taming-the-docker-boot-rush/paste-20261223-155126.webp
thumbnail_fit: contain
thumbnail_zoom: false
---

I self-host a bunch of apps with Docker Compose, one folder per app. To update one, I'd go into its folder and run:

```bash
docker compose pull
docker compose up -d
```

Then do it again for the next folder, and the next. [stackup](https://github.com/chrisbrasington/stackup) does that in bulk. It's a basic helper for my setup, nothing magical.

It works with both Docker and Podman. If it finds both, it asks which one to use and saves the answer in `.engine`, so it only asks once.

> [!INFO]
> Anywhere I say Docker on this blog, Podman generally works the same way. I can use the phrase interchangeably. 
> 
> Actually I've been moving off docker to podman on new machines over time.

## The menu

It checks each running container against its registry and lists the ones with a newer image. Everything starts ticked. Space toggles, `r` runs, `q` quits.

This time I only want AdGuard and Calibre-Web:

```term
[[bold: Container updates: 7 stacks have new images, 2 selected   (checked 12:54)]]

[[reverse: [x] adguard]]
       adguard                  v1.0.0  ->  v1.0.1
[[bold: [ ] bookorbit]]
       app                      v3.9.0  ->  v3.12.0
[[bold: [x] calibre]]
       calibre-web              0.6.27-ls411  ->  0.6.27-ls413
[[bold: [ ] homeassistant]]
       homeassistant            2026.11.3  ->  2026.12.0
[[bold: [ ] mealie]]
       mealie                   v3.31.0  ->  v3.32.0
[[bold: [ ] plex]]
       plex                     1.43.5.11079-b3b13e506  ->  1.43.6.11212-fa660d0cd
[[bold: [ ] romm]]
       romm-db                  13.0.2  ->  13.1.2

     [ Select all ]
     [[green,bold:[ Run ]]]

[[dim: space/enter toggle   a all/none   r run   q quit]]
```

## The run

It updates one stack at a time and prints each step. Pressing `q` stops after the current step.

```term
[[bold:Updating 2 stacks]][[dim:   (press q to stop)]]

[[bold:[1/2] adguard]]
  -> Pulling new images: adguard
[[dim:    $ docker compose --progress plain pull adguard]]
       Image adguard/adguardhome:latest Pulling
       Image adguard/adguardhome:latest Pulled
  -> Restarting with the new images
[[dim:    $ docker compose --progress plain up -d --no-deps adguard]]
       Container adguard Recreate
       Container adguard Recreated
       Container adguard Starting
       Container adguard Started
  -> Checking containers
      adguard                  [[green:running]]
[[green:  ok]]

[[bold:[2/2] calibre]]
  -> Pulling new images: calibre-web
[[dim:    $ docker compose --progress plain pull calibre-web]]
       Image lscr.io/linuxserver/calibre-web:latest Pulling
       Image lscr.io/linuxserver/calibre-web:latest Pulled
  -> Restarting with the new images
[[dim:    $ docker compose --progress plain up -d --no-deps calibre-web]]
       Container calibre-web Recreate
       Container calibre-web Recreated
       Container calibre-web Starting
       Container calibre-web Started
  -> Checking containers
      calibre-web              [[green:running]]
[[green:  ok]]

[[bold:Cleaning up old images]]
[[dim:    $ docker image prune -f]]

[[bold:Summary]]
  adguard                  [[green:updated]]
  calibre                  [[green:updated]]
```

Only the services with updates get pulled and restarted. At the end it prunes the old images the updates replaced, which gets that disk space back.

## When something fails

If a restart fails, stackup says so and moves on to the next stack. It also skips the cleanup. After a failed restart, the old image is the one that still works, and pruning would delete it.

That happened with Plex:

```term
[[bold:[4/5] plex]]
  -> Pulling new images: plex
[[dim:    $ docker compose --progress plain pull plex]]
       Image plexinc/pms-docker:latest Pulling
       Image plexinc/pms-docker:latest Pulled
  -> Restarting with the new images
[[dim:    $ docker compose --progress plain up -d --no-deps plex]]
       Container plex Recreate
       Container plex Recreated
       Container plex Starting
       Container plex Error response from daemon: failed to create task for container: ... failed to initialize NVML: Driver/library version mismatch
[[red:  x Restart failed. Check it with: docker compose logs]]

[[yellow:Skipping cleanup: something failed, so old images are kept in case you need to roll back.]]
```

The new Plex image was fine. The problem was the NVIDIA driver. Ubuntu's automatic updates had installed a new driver a few days earlier, but the server hadn't rebooted, so the old driver was still loaded. Anything that touched the GPU failed with that "version mismatch" error, and Plex was just the first container to restart.

A reboot loaded the new driver, and Plex came right back. To keep it from happening again, I took NVIDIA packages out of automatic updates, so driver updates only happen when I'm ready to reboot:

```bash
# /etc/apt/apt.conf.d/51-no-auto-nvidia
Unattended-Upgrade::Package-Blacklist {
    "nvidia-";
    "libnvidia-";
    "xserver-xorg-video-nvidia";
};
```

## Updating one container in a stack

My site [chrisandcodie.com](https://www.chrisandcodie.com) is one compose file with several containers. The web app is built from my own Dockerfile, and I manage the rest of it myself too. The one thing I want kept current is `cloudflared`, the tunnel.

It lives outside my containers folder, so I add it in stackup's `.env` and limit it to that one service:

```bash
EXTRA_STACK_DIRS=/home/chris/site/chrisandcodie
ONLY_SERVICES=chrisandcodie:cloudflared
```

Now only cloudflared shows up for that stack, and the others are listed as left out:

```term
[[bold: [x] chrisandcodie]]
       cloudflared              built 2026-11-23  ->  built 2026-12-03

[[dim: Left out by ONLY_SERVICES in .env:]]
[[dim:   chrisandcodie/redis]]
[[dim:   chrisandcodie/web]]
```

The cloudflared image doesn't carry a version number, so stackup shows build dates instead.

## What it leaves alone

- **Images built on the machine.** If a service is built from a Dockerfile, there's no registry to compare it to. stackup lists it as "Built here, so you manage these" and never pulls it.
- **Stopped containers.** If something is off, it's off on purpose. stackup lists it as skipped and never pulls or starts it.

It also saves the day's registry checks, so running it a few times won't trip Docker Hub's rate limit.

## Source

[github.com/chrisbrasington/stackup](https://github.com/chrisbrasington/stackup). Python, standard library only.
