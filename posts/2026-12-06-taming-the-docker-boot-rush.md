---
title: "Taming the Docker boot rush on server restart"
date: 2026-12-06
tags: [selfhosting, docker]
summary: "Only critical container start after a reboot. Non-critical exited containers are started manually later"
scratch_note: "wait, let's try something else.."
thumbnail: /images/taming-the-docker-boot-rush/paste-20261223-155126.webp
thumbnail_fit: contain
thumbnail_zoom: false
---

> [!NOTE]
> I have since learned about podlet/quadlet and am exploring that option.

## not every docker-compose need restart - restart:no can make sense

~~
> When my server reboots, Docker starts every container with a restart policy at the same time. That's about twenty containers on a 4-core machine, all fighting for CPU.
> 
> Docker has no start order or priority for this. It also ignores compose's `depends_on` at boot. So my public site, [chrisandcodie.com](https://chrisandcodie.com), waits in line with everything else.
~~

**wait**.. it really doesn't make sense to turn on every docker container in a power-outage or restart scenario. This might be unique to me, but on aging hardware *I don't have the luxury tbh*. I mean yes, eventually I want full infrastructure back online, but on a reboot I maybe want a few critical containers up. 

Because less on startup makes sense, I've setup restart on a few priority containers. My [public site](https://chrisandcodie.com), `adguard`, `caddy`, `kopia` (backups) and some apps which I set to `restart: unless-stopped`; the rest are `restart: no`

Mostly because I realized I can query exited containers and start them in a loop if I remote in..

```
# See the exited containers:
docker ps -a --filter status=exited --format 'table {{.Names}}\t{{.Status}}\t{{.Image}}'

# Start the exited containers (the ones set to restart:no):
docker start $(docker ps -aq --filter status=exited)
```

## Prioritization - sort of
The rest of the blog post is about setting CPU priority on containers to turn on later. But to be honest, I ditched this for `restart:no`. I could refine this to `site` and `adguard` first, but those aren't slow to start tbh.

### Finding the heavy hitter

Each container's total CPU time since it started is a good stand-in. Most of them started at boot, so the big numbers are the ones that worked hardest during the rush:

```bash
for id in $(docker ps -q --no-trunc); do
  name=$(docker inspect --format '{{.Name}}' $id)
  usec=$(awk '/usage_usec/{print $2}' /sys/fs/cgroup/system.slice/docker-$id.scope/cpu.stat)
  echo "$((usec / 1000000))s $name"
done | sort -rn | head
```

After a reboot:

| Container | CPU time |
|---|---|
| **romm** | **118 s** |
| plex | 18 s |
| bookorbit-app | 16 s |
| homeassistant | 15 s |
| everything else | under 13 s each |

[RomM](https://romm.app/) used as much as the next six containers combined. When I restarted it, it hit 381% CPU (nearly all 4 cores) within 40 seconds. Then it calms down.

RomM is a game library. It can wait. 

### cpu_shares

One line per heavy container:

```yaml
  romm:
    restart: unless-stopped
    cpu_shares: 256
```

The default is 1024. A container at 256 gets a quarter of the weight when the CPU is maxed out, so everything else goes first. When the CPU isn't busy, it changes nothing. RomM can still use every core once the rush is over.

I added it to:

- [RomM](https://romm.app/), the big one
- [Plex](https://plex.tv/), which is heavy at start and after updates
- [Immich](https://immich.app/)'s machine learning container, which loads models at start

Apply it by recreating just that service:

```bash
docker compose up -d romm
```

## Summary

Unless your server is fast to boot, you can get away with only restarting critical containers and running commands to restart the exited containers later.

> [!INFO]
> This post is about Docker, not Podman. The boot rush happens because the Docker daemon starts every container with a restart policy at boot. Podman has no daemon, so it doesn't do this on its own. Containers only come back if `podman-restart.service` or systemd/Quadlet units start them.
>
> - **Carries over:** listing and starting exited containers (`podman ps -a --filter status=exited`, `podman start`), `restart: no` vs `unless-stopped`, and `cpu_shares` in a compose file.
> - **Doesn't carry over:** the CPU-time loop. It reads Docker's cgroup path (`docker-<id>.scope`). Podman uses `libpod-<id>.scope`, and rootless Podman puts it under `user.slice`.
