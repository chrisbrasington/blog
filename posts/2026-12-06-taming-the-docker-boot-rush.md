---
title: "Taming the Docker boot rush on server restart"
date: 2026-12-06
tags: [selfhosting, docker]
summary: "Every container starts at once after a reboot. cpu_shares lets the important ones go first."
---

When my server reboots, Docker starts every container with a restart policy at the same time. That's about twenty containers on a 4-core machine, all fighting for CPU. 

Docker has no start order or priority for this. It also ignores compose's `depends_on` at boot. So my public site, [chrisandcodie.com](https://chrisandcodie.com), waits in line with everything else.

## Finding the heavy hitter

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

## cpu_shares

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

## Things that don't need to start at all

Some containers such as emulators (Dolphin and PCSX2) don't need to run all the time. They can drop on a restart. They're now set to stay off until I want them:

```yaml
  dolphin:
    restart: "no"   # start by hand: docker compose up -d dolphin
```

## Summary

In short, my [#selfhosted](/tags/selfhosting/) site should come up at higher priority. I could get more granular if I wanted, but this is enough of an improvement for me. 