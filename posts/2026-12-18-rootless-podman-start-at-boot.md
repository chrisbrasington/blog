---
title: "Rootless Podman containers that start at boot"
date: 2026-12-18
tags: [selfhosting, podman, linux]
summary: "restart: unless-stopped isn't enough for rootless Podman. Three settings make containers come back after a reboot"
preview: 1
preview_image: /images/rootless-podman-start-at-boot/podman-logo-card-2.webp
#thumbnail: /images/rootless-podman-start-at-boot/podman-logo.webp
thumbnail: /images/taming-the-docker-boot-rush/paste-20261223-155126.webp
thumbnail_fit: contain
thumbnail_zoom: false
---
The power went out. My second [AdGuard Home](https://github.com/AdguardTeam/AdGuardHome) server, bifrost, runs in rootless [Podman](https://podman.io/) with `restart: unless-stopped`. It didn't come back on its own.

Docker has a daemon that starts at boot and restarts containers. Podman has no daemon, so the restart policy only works if something starts Podman at boot. On bifrost nothing did:

```bash
[chris@bifrost adguard]$ systemctl is-enabled podman-restart.service
disabled
[chris@bifrost adguard]$ systemctl --user is-enabled podman-restart.service
disabled
```

## The fix

Run these as the user that owns the containers, not root.

**1. Let your user's services run at boot, without logging in**

```bash
sudo loginctl enable-linger $USER
```

**2. Turn on Podman's restart service for your user**

```bash
systemctl --user enable podman-restart.service
```

**3. Only if a container uses a port below 1024**

Rootless containers can't bind ports like 53 (DNS) or 80/443 by default. Save the setting so it survives a reboot:

```bash
echo 'net.ipv4.ip_unprivileged_port_start=53' | sudo tee /etc/sysctl.d/99-unpriv-ports.conf
sudo sysctl --system
```

**4. Set a restart policy in each compose file**

```yaml
    restart: always
```

`always` works on every Podman version. `unless-stopped` needs a newer one.

**5. Recreate the container so it picks up the policy**

```bash
podman compose up -d
```

## Check

```bash
loginctl show-user $USER -p Linger
systemctl --user is-enabled podman-restart.service
podman inspect adguard --format '{{.HostConfig.RestartPolicy.Name}}'
```

On bifrost:

```bash
[chris@bifrost adguard]$ loginctl show-user chris -p Linger
Linger=yes
[chris@bifrost adguard]$ systemctl --user is-enabled podman-restart.service
enabled
```

Last step: reboot, don't log in, and check the app from another machine. For AdGuard:

```bash
dig +short dash.home @192.168.0.xx
```
