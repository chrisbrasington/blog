---
title: "POPStarter (PS1) on PS2 Network Share"
date: 2026-12-21
tags: [psx, ps2, softmod, retro, networking, samba, opl ]
summary: "How to get PS1 games to boot on PS2 from samba share"
preview: 1
preview_image: /images/popstarter-ps1-on-ps2/paste-20261220-211906.webp
---

> [!WARNING]
> Quite playable, however POPS ran worse than a native disc in the `Threads of Fate`, which is a bit heavy on emulators. The game is playable, but you'll notice load hiccups. Performance is better on a native disc, ps1, psp, or [duckstation` emulator](https://www.duckstation.org/). Your milage may vary. 
>
> This was also tedious to setup as per game requires a configuration.
> 
> There are community cheats per game, so check [POPStarter Game Compatability List](https://www.ps2-home.com/forum/viewtopic.php?t=173)

![](/images/popstarter-ps1-on-ps2/paste-20261220-211906.webp)

## Samba tweaks 

I was getting `Validating..` hangs and silent `STATUS_ACCESS_DENIED` withou the following changes. 

Read prior [Configure Samba](/posts/the-ultimate-ps2-network-share/#5-configure-samba) if needed.

> `/etc/samba/smb.conf`
```
[global]
    workgroup = WORKGROUP
    map to guest = Bad User
    guest account = nobody
    server min protocol = NT1
    ntlm auth = yes

[PS2SMB]
    path = /srv/ps2smb
    browseable = yes
    read only = no
    guest ok = yes
    force user = nobody
    force group = nobody
```

## Files Needed:

`POPSTARTER` folder:

POPStarter is an unoffical PS1 emulator/loader thbat uses Sony's PS1 emualtion technology (POPS).

I cannot provide files.

```
POPSTARTER/
├── icon.sys
├── popstarter.icn
├── ps2dev9.irx
├── ps2smap.irx
├── smbman.irx
├── IPCONFIG.DAT
├── poweroff.irx
├── ps2ip.irx
├── SMBCONFIG.DAT
└── smsutils.irx
```

### SMBCONFIG.DAT
```
10.10.10.1:445 PS2SMB
```

### IPCONFIG.DAT
```
10.10.10.2 255.255.255.0 10.10.10.1
```

### PS1 Game Files

#### Convert cue/bin to VCD

Using [cue2pops-linux](https://github.com/makefu/cue2pops-linux)

#### Game Folder Structure

> [!NOTE]
> Memory card (VMC) is created when game is booted.

```
POPS/
├── DEWPRISM.VCD
├── POPS_IOX.PAK
├── POPSLOADER.ELF
└── DEWPRISM/
    ├── SLOT0.VMC
    └── SLOT1.VMC
```

#### Create Launcher

Obtain `POPSTARTER.ELF` and copy it to

```
cp POPSTARTER.ELF /srv/ps2smb/APPS/DEWPRISM/SB.DEWPRISM.ELF
```

Edit `/srv/ps2smb/conf_apps.cfg`

```
Threads of Fate=smb0:/APPS/SB.DEWPRISM.ELF
```

### OPL Allow Apps

OPL v1.1.0 Settings

| Setting               | Value           |
| --------------------- | --------------- |
| Applications Start mode | Auto          |

### Success

The game will show under `Apps` (dpad right). It won't get stuck on validating or deny, the game will boot. 

Enjoy!

### Alternatives

If a PS2 is what you've got, this works. I recommend a PS1, PSP or [duckstation` emulator](https://www.duckstation.org/) instead.

![](/images/popstarter-ps1-on-ps2/paste-20261220-211918.webp)