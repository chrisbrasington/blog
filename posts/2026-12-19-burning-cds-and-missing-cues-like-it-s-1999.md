---
title: "Burning CDs and missing cues, like it's 1999"
date: 2026-12-19
tags: [psx, softmod, retro]
summary: "So bin/cue does mean something.."
preview_image: /images/burning-cds-and-missing-cues-like-it-s-1999/paste-20261219-132612.webp
thumbnail: /images/burning-cds-and-missing-cues-like-it-s-1999/paste-20261219-132612.webp
---

If you've gone through the process of digitizing your collection, you know ripping CD/DVDs is time consuming. 

My PS2 backups were `.iso`, but I realized most of my PS1 backups were `.bin` files with a missing `.cue` file. I most have figured only the `.bin` mattered with actual data (and it is enough for emulators) but `.cue` holds the track layout information and it's what you want to select when burning discs. I haven't burned a disc in decades..

Rather than reripping my copy of `Threads of Fate` (go play it) - I realized I could generate or match the bin to a database of cue files. 

![](/images/burning-cds-and-missing-cues-like-it-s-1999/paste-20261219-132612.webp)

## I can't stress this enough..
Here's my physical copy of `Threads of Fate` that I own referenced in this guide:
![](/images/burning-cds-and-missing-cues-like-it-s-1999/paste-20261219-133209.webp)

## Option 1 - generate the cue file
Use the [missing cue file generator](https://duckstation.org/cue-maker/)
`https://duckstation.org/cue-maker/`

## Option 2 - manually match bin/cue with a repository

Using [Playstation cue and sbi collection](https://github.com/opsxcq/psx-cue-sbi-collection)

1. `sha1sum file.bin`
2. find in disk.hash
```
grep -i "375e4a344c4feef969bef6042ff1f90e350fa5d5" psx-cue-sbi-collection/disk.hash 
375e4a344c4feef969bef6042ff1f90e350fa5d5 *Threads of Fate (USA).bin
```
3. find cue
```
find . -iname 'Threads of Fate (USA).cue'
./psx-cue-sbi-collection/redump.org/Threads of Fate (USA).cue
```

#### Or just use my script
[ps1-cue-finder](https://github.com/chrisbrasington/ps1-cue-finder) - with either a `BIN` file or `sha1sum`
```
./find_cue.py 375e4a344c4feef969bef6042ff1f90e350fa5d5
or
./find_cue.py FILE.BIN
Matching BIN: Threads of Fate (USA).bin

CUE FOUND:
psx-cue-finder/psx-cue-sbi-collection/redump.org/Threads of Fate (USA).cue
```

### [ROMM Manager](https://romm.app/) API integration

With a [ROMM API key](https://docs.romm.app/4.5.0/API-and-Development/API-Reference/) scoped to `roms.read` `roms.write` and `platform.read`, this script will read PS1 games hosted in ROMM and match missing cue files and upload.

```
./romm_cue_fixer.py

Selected: Threads of Fate

BIN: DEWPRISM.BIN
SHA-1: 375e4a344c4feef969bef6042ff1f90e350fa5d5
Found: psx-cue-finder/psx-cue-sbi-collection/redump.org/Threads of Fate (USA).cue
Upload filename: DEWPRISM.cue
Upload this CUE? [y/N]: y

Starting upload: DEWPRISM.cue (74 bytes)
  POST /roms/upload/start
  HTTP 201
Upload session: 550ea972-6895-4dd4-861c-c0a29046c011
Uploading CUE contents...
Chunk response: HTTP 200
Finalizing upload...
  POST /roms/upload/550ea972-6895-4dd4-861c-c0a29046c011/complete
  HTTP 201

SUCCESS: Uploaded DEWPRISM.cue
```

### Burning CDs

I did 16x speed, I dunno if 52x or whatever the CD-R says works..

#### Linux

Burn (optional eject):
```
cdrdao write --device /dev/sr0 --speed 16 --eject image.cue
```

Verify:
```
cdrdao read-toc --device /dev/sr0 /tmp/verify.toc
```

#### Windows

Use the ever trusted `ImgBurn`

Install:
```
winget install -e --id LIGHTNINGUK.ImgBurn
```