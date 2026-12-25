---
title: "Ways to softmod a PS1"
date: 2026-12-19
tags: [psx, softmod, retro]
summary: "Intructions for a PS1 only route or softmodding a PS2 first to get there"
thumbnail: /images/the-indirect-way-i-softmodded-a-ps1/paste-20261219-123617.webp
preview_image: /images/the-indirect-way-i-softmodded-a-ps1/paste-20261219-123617.webp
---

## The PS1 only route

First the direct route - I didn't do this because I had a softmodded PS2 which I detail below. 

Burn the [UniROM boot disc](https://unirom.github.io/) to a CD-R. Folow their guide but basically you can swap to the burned disc with specific timing after  a retail game boots. Install it to a memory card in slot-2 so you only have to do the `swap trick` once.

<iframe width="560" height="315" src="https://www.youtube.com/embed/yDopEevII3o?si=_7qE_MzbvpVIrd7-" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>


> [!NOTE]
> Alternatively, you can buy a memory card with [FreePSXBoot](https://github.com/brad-lin/FreePSXBoot) already on it for slot 2. Or something like `MemCard Pro` for SD card usage in a memory card.

![](/images/the-indirect-way-i-softmodded-a-ps1/paste-20261219-123617.webp)


## Or from a PS2..
### First, I softmodded a PS2 (slim)

The following guide is just the journey I took to softmodding a PS2 first then to a PS1.

> [!NOTE]
> I did this circa-2009, so it's quite likely there's newer ways to do this in 2026.

[Guide: PS2 Game swap trick](https://sksapps.haldrie.com/bootleg/tutorials/fmcb/swap.php) / [Swap trick Archive](https://web.archive.org/web/20260303014620/https://sksapps.haldrie.com/bootleg/tutorials/fmcb/swap.php)

A PS2 has USB, so if you can execute arbitrary code, you can copy exploits onto both a PS2/PS1 memory card. In the case of the PS2, this modifies the system menu of the OS when you boot up. I'll get into how the mod works on PS1 later.

I won't go into the full details of the PS2 softmod/files (see the guide), but essentially..

1. I bought a cheap retail copy of `007 Agent Under Fire` (which had an unencrypted disc)
2. I made an ISO backup of this DVD
3. Following instructions, I took the file browser `BOOT.ELF` and replaced the game's second level, renaming it `DRIVING.ELF`. This step will vary per game.
4. I burned that modified DVD
5. On the PS2, I opened it up and taped down the lid sensors. You can search [PS2 Slim lid sensor bypass](https://ramendreams.wordpress.com/2007/09/05/modding-a-slimline-ps2/). This allows the tray to open and the disc to keep spinning.
6. I booted the retail 007 game, which passes security checks.
7. I had to play through level 1, which I believe is a car chase.
8. On the loading screen of level 2, I hot swapped the retail disc for the modified disc. (careful, don't damage the laser or harm yourself with a spinning disc)
9. Instead of booting level 2, it booted the file browser (Apache v1.1) 
10. I copied [Free McBoot (FMCB)](https://freemcboot.org/) from USB to the memory card.
11. I installed any other apps I wanted to the memory card
12. Restarting the PS2, these apps now show on the OS menu

### Second, I formatted the mod onto the PS1 memory card.

> [!NOTE]
> Once this is done, [FreePSXBoot](https://github.com/brad-lin/FreePSXBoot) will be in slot-2 and unable to be used for saving games. A seond, regular memory card in slot 1 is recommended.

This portion I did in 2026, so it's probably a modern enough take on PS1.

> [!WARNING]
> This process will wipe the PS1 memory card. You can copy save files to a PS1 or PS2 memory card (PS2 will only work on that console) or USB. 

1. Using the file browser on the PS2, I booted into [Memory Card Annihilator](https://github.com/ffgriever-pl/Memory-Card-Annihilator) and selected the PS1 memory card. 
2. Using the console's model number, I searched for the `slot 2 *.mcd file for [FreePSXBoot](https://github.com/brad-lin/FreePSXBoot)
3. Format the PS1 memory card with this file
4. Place the memory card in slot-2 of the PS1

## on PS1..
### Third, booting [Unirom](https://github.com/JonathanDotCel/unirom8_bootdisc_and_firmware_for_ps1) and CD-R backups

1. With the disc tray open, turn on the PS1 to the system menu.
2. Select Memory Card. Wait a few seconds (screen will cycle cyan/yellow), then Unirom screen will appear
3. Close lid, you can boot the backup disc

Unirom is setup with our formatting of this card. It also has the ability to force PAL 50hz into NTSC 60hz. 

![](/images/the-indirect-way-i-softmodded-a-ps1/paste-20261219-124740.webp)

![](/images/the-indirect-way-i-softmodded-a-ps1/paste-20261219-125511.webp)
