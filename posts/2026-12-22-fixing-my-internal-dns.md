---
title: "Fixing my internal DNS from being weird"
date: 2026-12-22
tags: [networking, tailscale, dns, adguard]
summary: "Adguard DNS stop competing with Tailscale DNS"
preview: 1
preview_image: /images/fixing-my-internal-dns/paste-20261222-192936.webp
---

> [!NOTE]
> `192.168.0.X` and `192.168.0.Y` - X/Y are just shorthand for the actual IP numbers. 

I have two AdGuard DNS servers on my network: `valhalla` (`192.168.0.X`) and `bifrost` (`192.168.0.Y`). I noticed a couple of odd issues:

1. DNS rewrites, like `*.home`, sometimes didn’t work.
1. Site blocking was inconsistent.

The problem was that my devices weren’t always using the DNS servers I expected. Tailscale and the router could both affect DNS and network routes.

## Why the fuss?

Well it all sorta worked. The shorthand of `plex.home/` is nice.

The inability to site blocking was driving me batty though. What good is blocking something for my sanity but it just works on my phone! I had to get this working.

## 1. Stop competing with Tailscale

[Tailscale DNS](https://tailscale.com/docs/reference/dns-in-tailscale) is useful, but I want my devices to use my AdGuard servers. I also don’t want Tailscale routes to get in the way when a device is already on my home network.

On a device where I want to use local networking and DNS, I turned off Tailscale’s DNS and route settings:

```bash
sudo tailscale set --accept-dns=false --accept-routes=false
```

To check which DNS servers the device is using, I ran:

```bash
resolvectl status
```

On Linux, `/etc/resolv.conf` may show `127.0.0.53`. That’s normal when `systemd-resolved` is running: it’s a local DNS relay. `resolvectl status` shows which DNS servers it forwards requests to.

I want to see my AdGuard servers, `192.168.0.X` and `192.168.0.Y`. If I also see `100.100.100.100`, Tailscale is supplying DNS. If I see `1.1.1.1` or my router’s address, another DNS setting may be in use.

## 2. Check for another DNS server

My router can hand out DNS settings over DHCP. That means a device may use the router’s DNS—or another server such as `1.1.1.1`—instead of AdGuard. When a device has multiple DNS servers configured, it may not use them in the order I expect. That can make local rewrites and blocking seem inconsistent.

I suspect `1.1.1.1` was sneaking into my server due to a `cloudflare tunnel` I used for self-hosting.

I checked the active DNS settings with `resolvectl status`. If the router is adding unwanted DNS servers, I need to change the network connection’s settings to ignore DNS from DHCP and use only my AdGuard servers.

On Ubuntu with Netplan, that can look like this. I replaced `enp5s0` with my network interface name:

```yaml
network:
  version: 2
  ethernets:
    enp5s0:
      dhcp4: true
      dhcp4-overrides:
        use-dns: false
      nameservers:
        addresses:
          - 192.168.0.X
          - 192.168.0.Y
```

Then I tested and applied the change:

```bash
sudo chmod 600 /etc/netplan/00-installer-config.Yaml
sudo netplan try
```

On a NetworkManager system, I can set the active connection to ignore DNS from DHCP and use the AdGuard servers instead:

```bash
nmcli -t -f NAME,DEVICE con show --active
sudo nmcli con mod "CONNECTION_NAME" ipv4.ignore-auto-dns yes
sudo nmcli con mod "CONNECTION_NAME" ipv4.dns "192.168.0.X,192.168.0.Y"
sudo nmcli con up "CONNECTION_NAME"
```

I don’t edit `/etc/resolv.conf` directly when it’s managed by `systemd-resolved` or a network manager; those tools can regenerate it.

## 3. Check the route to AdGuard

I also checked that traffic to each DNS server uses my local network interface, not Tailscale:

```bash
ip route get 192.168.0.X
ip route get 192.168.0.Y
```

I want the result to show my Ethernet or Wi-Fi interface, such as `enp5s0` or `wlp58s0`. If it shows `tailscale0`, traffic is going through Tailscale.

## 4. Check Docker networking

This was huge - my phone is always routing through tailscale exit node and in `adguard` the client was showing as the tailscale IP which fell outside my client definitions. I could either doubly define my clients (adguard doesn't know the magicDNS client names and I disabled that anyway), or I could fix adguard to use the host network. 

If AdGuard is running in Docker, the network mode can affect what client addresses appear in its logs. With standard bridge networking, AdGuard may see Docker’s address instead of the original client’s address.

Using host networking can let AdGuard see client IPs directly, but it changes how the container uses ports and network access. I’d check that setup before switching:

```yaml
network_mode: host
```

Once the devices use the intended DNS servers and reach them over the local network, the rewrites and blocking rules should behave more consistently.

## 5. Verify and Avoid timeout!

When I thought I was done, I realized one of my adguards was timing out from my laptop.

```
dig reddit.com
;; communications error to 192.168.0.X#53: timed out
```

While it fellover to the second adguard, the browser was noticably slow.

I can allow DNS traffic on local network and on tailscale without the wider internet with:

```
sudo ufw allow from 192.168.0.0/24 to any port 53
sudo ufw allow from 100.64.0.0/10 to any port 53
```

## 6. Replace Tailscale MagicDNS with AdGuard's DNS Rewrites

My laptop stopped finding `bifrost` and realizing it was `192.168.0.Y` without tailscale's MagicDNS.

Well `adguard` DNS rewrite can do just that, just be sure to add to both servers. 
