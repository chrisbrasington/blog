---
title: "The Ultimate PS2 Network Share"
date: 2026-12-20
tags: [ps2, softmod, retro, networking, samba, opl]
summary: "Using ethernet, a local server, and even a wifi hop to play games natively on a PS2"
preview_image: /images/the-ultimate-ps2-network-share/paste-20261220-172737.webp
thumbnail_keep_aspect: true
---

With all my [psx](/tags/psx/) hacking, I felt like revisiting the PS2 and [Open-PS2-Loader](https://github.com/ps2homebrew/Open-PS2-Loader) (OPL).

> [!NOTE]
> The game referenced in this guide is my physical copy of `Final Fantasy X` as seen below.

![](/images/the-ultimate-ps2-network-share/paste-20261220-172737.webp)

## Pre-requisite, a softmodded PS2

See the post: [#first-I-softmodded-a-ps2-slim](/posts/an-indirect-way-to-softmod-a-ps1/#first-i-softmodded-a-ps2-slim).

Also, I'm going to assume you can boot into the app [OPL v1.1.0](https://github.com/ps2homebrew/Open-PS2-Loader/releases). Which I recommend putting on a memory-card, but you can boot from USB.

## The Networking design
![](/images/the-ultimate-ps2-network-share/paste-20261220-174230.webp)

> [!NOTE]
> A fat model PS2 requires an ethernet adapter. The slim PS2 has ethernet already.

### Option A - Router Ethernet Connection

If you can run ethernet to the PS2, this is a bit simplier of a project. I however, could not.

### Option B - Raspberry Pi (or other small server) as Ethernet/Wi-Fi Bridge

> [!NOTE]
> I used a small server beefier than a `raspberry pi` but that does not change the overall design except perhaps performance. If using a pi, I'd recommend using a USB/SSD not the SD card the OS is on.

I still have ethernet between the local server and the PS2, but that's for samba and the server is online via wifi. I did realize that the ethernet can be a bridge to wifi, so this is actually a fully online PS2 with a wireless hop. 

This allows the setup to be in a room without an ethernet run.

<u>This post details Option B with the wifi bridge.</u>

> [!NOTE]
> Option B would work in an offline setup if you prefer, you could just keep games on a USB drive. 

## Networking Setup

### Overview

This setup connects a PS2 running Open PS2 Loader (OPL) directly to the Fedora PC `server` over Ethernet. The PC shares game files with Samba; its Wi‑Fi connection provides the PC’s internet access, and NetworkManager shares that connection over Ethernet.

| Device | Interface | Address | Purpose |
|---|---|---:|---|
| server | `wlp58s0` | `192.168.0.xx/24` | Wi‑Fi / home network |
| server | `eno1` | `10.10.10.1/24` | PS2 Ethernet LAN |
| PS2 | Ethernet | `10.10.10.2/24` | OPL client |

The PS2’s gateway is `10.10.10.1`. Its DNS is `192.168.0.xx` (AdGuard Home - local to this machine). DNS is not needed for OPL to reach Samba by IP, but it can be used for other network access.

### **1. Physical connection**

Connect the PS2 Ethernet port directly to `server`'s Ethernet port (`eno1`). We will be setting up the following network:

| Device  | Interface | IP address      |
| ------- | --------- | --------------- |
| server | `eno1`    | `10.10.10.1/24` |
| PS2     | Ethernet  | `10.10.10.2/24` |

### **2. Configure NetworkManager**

Create the Ethernet sharing profile:

```
sudo nmcli connection add type ethernet ifname eno1 con-name ps2-lan \
  ipv4.method shared ipv4.addresses 10.10.10.1/24 \
  ipv6.method disabled
```

Install the required dependency:

```
sudo dnf install dnsmasq
```

Disable the conflicting wired profile:

```
sudo nmcli connection modify "Wired connection 1" connection.autoconnect no
```

Activate the connection:

```
sudo nmcli connection up ps2-lan
```

### **3. Verify Ethernet connectivity**

```
nmcli device status
ip -4 addr show eno1
```

Expected:

- `eno1` is connected to `ps2-lan`.
- IP address is `10.10.10.1/24`.

### **4. Configure the firewall**

Allow SMB only from the PS2:

```
sudo firewall-cmd --permanent --zone=nm-shared \
  --add-rich-rule='rule family="ipv4" source address="10.10.10.2/32" port port="445" protocol="tcp" accept'

sudo firewall-cmd --reload
```

Verify:

```
sudo firewall-cmd --get-zone-of-interface=eno1
sudo firewall-cmd --zone=nm-shared --list-rich-rules
```

#### Special exception if also running DNS server / adguard

This server is my redundancy for adguard.

Modify `conf/AdGuardHome.yaml`:

From:
```
dns:
  bind_hosts:
    - 0.0.0.0
```
To:
```
dns:
  bind_hosts:
    - 192.168.0.xx # (use your network IP not xx)
```

### **5. Configure Samba**

The Samba share must be named `PS2SMB` and point to `/srv/ps2smb`.

Create the directory structure:

```
sudo mkdir -p /srv/ps2smb/{CD,DVD,ART,CFG,VMC}
```

Relevant Samba configuration:

```
[global]
    map to guest = Bad User
    guest account = nobody
    server min protocol = NT1

[PS2SMB]
    path = /srv/ps2smb
    browseable = yes
    read only = no
    guest ok = yes
    force user = nobody
```

Configure SELinux:

```
sudo semanage fcontext -a -t samba_share_t '/srv/ps2smb(/.*)?'
sudo restorecon -Rv /srv/ps2smb
```

Restart and verify Samba:

```
sudo testparm
sudo systemctl restart smb
sudo systemctl is-active smb
sudo ss -lntp | grep ':445'
```

### **6. Configure OPL**

In OPL, configure the network settings:

| Setting               | Value           |
| --------------------- | --------------- |
| IP address type       | Static          |
| PS2 IP address        | `10.10.10.2`    |
| Subnet mask           | `255.255.255.0` |
| Gateway               | `10.10.10.1`    |
| DNS                   | `192.168.0.xx`  |
| ETH device start mode | `AUTO`          |

Configure SMB:

| Setting             | Value        |
| ------------------- | ------------ |
| Server address type | IP address   |
| SMB server address  | `10.10.10.1` |
| SMB port            | `445`        |
| Share               | `PS2SMB`     |
| Username            | `<not set>`  |
| Password            | `<not set>`  |

**Important:** Select IP address, not NetBIOS, for the SMB server address type.

#### Extra OPL settings

##### General Settings
| Setting      | Value        |
| ------------ | ------------ |
| Default Menu | ETH Games    |

##### Display Settings
| Setting      | Value        |
| ------------ | ------------ |
| Cover Art    | On           |

### **7. Test the connection**

On `server`, start packet capture:

```
sudo tcpdump -ni eno1 'host 10.10.10.2 and tcp port 445'
```

While it runs, trigger OPL's SMB connection on the PS2.

Expected: TCP traffic between `10.10.10.2` and `10.10.10.1:445`.

Stop capture with `Ctrl+C`.

### **8. Troubleshooting**

| Observation                     | What to check                               |
| ------------------------------- | ------------------------------------------- |
| No packets                      | PS2 IP settings, cable, Ethernet connection |
| NetBIOS broadcasts only         | Change OPL server type to IP address        |
| TCP 445 reaches PC, login fails | Samba guest configuration and credentials   |
| No ARP reply                    | Confirm `eno1` has `10.10.10.1/24`          |
| OPL error 300                   | Network connectivity, firewall, SMB port    |
| OPL error 301                   | Samba guest authentication                  |

Useful diagnostic commands:

```
# NetworkManager
nmcli device status
ip -4 addr show eno1

# Samba
sudo testparm -s
sudo systemctl is-active smb
sudo ss -lntp | grep ':445'

# NetworkManager logs
sudo journalctl -u NetworkManager -b --no-pager | tail -60

# All PS2 network traffic
sudo tcpdump -eni eno1 'arp or host 10.10.10.2'
```

### Success

**Success criteria:** OPL connects to `10.10.10.1`, authenticates as guest, and displays games from the `CD` and `DVD` directories.

### Syncing Content Down from ROMM Manager

[ROMM Manager](https://romm.app/) in my setup is on a second server, so I wrote a script ([romm_dl](https://github.com/chrisbrasington/romm_dl)) just to browse PS2 games and sync them to the `server`. 

```
Selected: Final Fantasy X
Filename: SLUS_203.12.Final Fantasy X.iso
Saving to: /srv/ps2smb/DVD/SLUS_203.12.Final Fantasy X.iso
Starting download...
100.0%  4299.4 / 4299.4 MiB  6.99 MiB/s
Download complete: /srv/ps2smb/DVD/SLUS_203.12.Final Fantasy X.iso
```

> [!NOTE]
> My files are prepared for OPL and match the ART such as `SLUS_203.12.Final Fantasy X.iso` and `SLUS_203.12_COV.png`.

### PS1 on PS2 via samba

See [POPStarter (PS1) on PS2 Network Share](/posts/popstarter-ps1-on-ps2).