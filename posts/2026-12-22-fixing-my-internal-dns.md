---
title: "Fixing my internal DNS"
date: 2026-12-22
tags: [networking, tailscale, dns, adguard]
summary: "Stop competing with tailscale"
draft: true
---

I have two DNS/adguard servers on my network `valhalla` (192.168.0.x) and `bifrost` (192.168.0.y). But I had some odd behaviors

- DNS rewrites sometiems didn't work
  - `*.home` was rewritten to `valhalla`
- Site blocking was inconsistent, sometimes didn't work

## Stop competition with tailscale

I realized that tailscale DNS is on by default. While lovely generally, I want it off and I want my DNS servers to decide. 

Also sometimes tailscale can decide to route through its VPN to get to a local server instead of the local ethernet/wifi. 

Disable those with:
```
sudo tailscale set --accept-dns=false --accept-routes=false
```

## Ensure no 1.1.1.1 rule

...