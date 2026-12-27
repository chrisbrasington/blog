---
title: "Boox Picco - CrossPoint and Calibre OPDS"
date: 2026-12-25
tags: [ereader, picco, calibre, crosspoint, selfhosting]
summary: "Flashing CrossPoint and remotely downloading epub"
preview: 1
thumbnail: /images/boox-picco/paste-20261225-114814.webp
thumbnail_keep_aspect: true
---

## Boox Picco

[Boox Picco](https://shop.boox.com/products/picco) is a card-sized ereader for about $100 and competition to the great [XTEINK eink](https://www.xteink.com/) devices. 

![](/images/boox-picco/paste-20261225-114814.webp)
![](/images/boox-picco/paste-20261225-115051.webp)
{: .pair }

Both Boox Picco and XTEINK are non-android (**focused devices**) with wifi and bluetooth. <u>Both support [CrossPoint Reader](https://crosspointreader.com/) firmware.</u> Both have a microSD card slot. Boox Picco has some advantages over the XTEINK device:

Pros:

- usb-c
- touchscreen
- backlight switch

Cons (fixable):

- requires CrossPoint to load books via usb (otherwise uses a free app/web interface)
- case is required for magnet (it is a nice, slim case)

## CrossPoint Install

At first, the way it loads books in stock firmware was a no-go for me, however before launch they [CrossPoint Reader](https://crosspointreader.com/) announced support.

Use a good USB and make sure your user (linux) has permissions for serial devices:

```
sudo usermod -aG dialout $USER
```

1. Use chromium (firefox does not have web serial support)
1. Use [Install CrossPoint over USB](https://crosspointreader.com/install)

## Connect to Calibre OPDS

> [!NOTE]
> OPDS: Open Publication Distribution System
> Also works for Kobo [KOReader](https://koreader.rocks/)

Connect to Wifi. Using either [Calibre-Web](https://github.com/janeczku/calibre-web) or [BookOrbit](https://bookorbit.app/) OPDS, use a full URL (no redirects with DNS) and you can browse your library remotely and download to device. 

![](/images/boox-picco/paste-20261225-115135.webp)
![](/images/boox-picco/paste-20261225-115159.webp)
{: .pair }

## USB File Transfer

From the CrossPoint menu, select `File Transfer` and `USB Drive`. 

### Alternative File Transfer

Fro the CrossPoint menu and `File Transfer` you also have

1. Calibre Wireless
1. Create Hotspot

I'm going to use `USB Drive` to push to the device or `OPDS` to pull to the device. You can reade more here: [CrossPoint - Calibre Wirelss Transfer](https://crosspointreader.com/docs#351-calibre-wireless-transfers) or other [CrossPoint - File Transfer Screen](https://crosspointreader.com/docs#35-file-transfer-screen?doc=user_guide)

## Progress Sync

You can [sync progress](https://crosspointreader.com/docs#367-koreader-sync-quick-setup) to CrossPoint Sync Server or other self-hosted options via WIFI if syncing progress across devices is important to you.
