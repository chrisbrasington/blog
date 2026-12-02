---
title: "Caddy as a reverse proxy for homelab containers"
date: 2026-11-24
tags: [self-hosting, docker, linux]
summary: "One Caddyfile, one Docker network, and every service gets a clean name with HTTPS."
draft: false
---

Every self-hosted app wants its own port. After a few of them you end up with a bookmark folder full of `192.168.1.20:8096`, `:3000`, `:9000`. A reverse proxy fixes that. Each service gets a name, the proxy picks the right container, and HTTPS comes along for free.

I use [Caddy](https://caddyserver.com/) because the whole config fits on one screen.

## The setup

| Piece | Job |
|---|---|
| `caddy` container | Listens on 80/443, holds certificates |
| `proxy` Docker network | Lets Caddy reach other containers by name |
| `Caddyfile` | Maps hostnames to containers |
| Local DNS (Pi-hole, AdGuard, router) | Points `*.home.example.com` at the Docker host |

## Docker Compose

```yaml
services:
  caddy:
    image: caddy:2
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
      - "443:443/udp"   # HTTP/3
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy_data:/data
      - caddy_config:/config
    networks: [proxy]

volumes:
  caddy_data:
  caddy_config:

networks:
  proxy:
    name: proxy
```

Keep `caddy_data` in a volume. It holds your certificates, and losing it means requesting new ones.

Other stacks join the same network and drop their `ports:` section. Caddy is now the only way in:

```yaml
services:
  jellyfin:
    image: jellyfin/jellyfin
    networks: [proxy]

networks:
  proxy:
    external: true
```

## The Caddyfile

```caddyfile
jellyfin.home.example.com {
    tls internal
    reverse_proxy jellyfin:8096
}

git.home.example.com {
    tls internal
    reverse_proxy forgejo:3000
}
```

`tls internal` tells Caddy to sign certificates with its own local CA. Use it for names that only exist on your LAN. For a public domain, delete that line and Caddy gets a real certificate from Let's Encrypt.

## Reload after edits

```console
$ docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
```

No restart, no dropped connections.

## Trust the local CA

Browsers warn about `tls internal` certificates until they trust Caddy's root. Copy it out of the container and import it on each device:

```console
$ docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt ./caddy-root.crt
```

> Only import a root you created yourself, and keep `caddy_data` private. Anyone with that key can sign certificates your devices will trust.
