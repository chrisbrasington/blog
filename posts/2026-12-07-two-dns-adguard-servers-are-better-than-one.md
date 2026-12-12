---
title: "Two DNS/adguard servers are better than one"
date: 2026-12-07
tags: [selfhosting, adguard, docker, podman, networking, android]
summary: "Simple advice on adguard and DNS"
thumbnail: /images/two-dns-adguard-servers-are-better-than-one/paste-20261207-221808.webp
thumbnail_fit: center
thumbnail_zoom: false
---
![](/images/two-dns-adguard-servers-are-better-than-one/paste-20261207-221808.webp)

I've been happily using [adguard](https://adguard.com/en/welcome.html) (alternative to [pi-hole](https://pi-hole.net/)) for ad-blocking on my network for some time, but I only had one server.

This meant that if that machine reboots for maintenance - the internet goes down. Or a power outage is more cumbersome to recover from.

## Simple advice
This blog is straightforward - two servers are better than one for DNS. Especially if one of them is minimal and boots quickly. 

And by two, I mean two separate physical machines not VMs or container instances.

### Tips..
- the redundancy server should be..
    - lightweight and fast to startup (and always on)
    - minimal and low-wattage like a raspberry pi or small-form factor
    - or - if you can run adguard on the router itself, look into that (I cannot atm)
- dont forget to:
    - set both the primary/secondary on the router
    - change BIOS to automatic Power ON (machine will turn on from outage without physical power button)

## Usage

I'm finding by default about a 60/40 split between primary and secondary DNS servers on my network.

## Off network - tailscale exit node

I also run [tailscale](https://tailscale.com/), which lets me set one of my servers as an [exit node](https://tailscale.com/kb/1103/exit-nodes). On my phone I route traffic through that exit node, so DNS goes through adguard and I get ad blocking even when I'm off my home network.

## Experimental - old android phone as a server?

I've been thinking of running an experiment.. tbh I haven't tried this yet but turning old android phones into linux servers (removing the battery) has become a thing. I could see attempting to modify my old pixel-4a to run [postMarketOS](https://nura.eco/) with a usb-c/ethernet hub to run adguard. Could be a low wattage solution. 

Currently this retired device is shelved and running [lineageOS](https://lineageos.org/) - I would have to root it for binding port 53, but you could do it wither termux and some do-not-kill rules for the process.

