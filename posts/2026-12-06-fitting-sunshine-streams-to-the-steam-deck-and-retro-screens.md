---
title: "Fitting Sunshine streams to the Steam Deck and retro screens"
date: 2026-12-06
tags: [sunshine, moonlight, steamdeck, kde, linux, networking, retro]
summary: "Sunshine hook scripts that switch a monitor to 1280x800 when the Steam Deck connects, and switch it back when it leaves"
draft: false
preview: 1
preview_image: /images/fitting-sunshine-streams-to-the-steam-deck-and-retro-screens/silksong-5x4.webp
thumbnail_keep_aspect: true
---

I stream games from my desktop to a Steam Deck. [Sunshine](https://github.com/LizardByte/Sunshine) runs on the PC and sends the stream. [Moonlight](https://moonlight-stream.org/) runs on the Deck and plays it.

My monitors run at 1440p and 1080p. The Steam Deck screen is 1280x800. Rendering a game at 1080p and shrinking it down to 800p wastes GPU work that nobody sees.

While it's not required, the fix is simple: change the monitor's resolution before the game starts, and change it back afterward. Sunshine can run a script when a client connects and another when it disconnects, so this happens on its own.

Repo: [chrisbrasington/sunshine-kde-monitor-swapper](https://github.com/chrisbrasington/sunshine-kde-monitor-swapper)

## What it does

When the Deck connects:

1. One monitor switches to 1280x800.
2. That monitor becomes the primary monitor. Most games launch on the primary monitor, so this makes them open on the screen Sunshine is streaming. In my setup, this monitor is only primary while I'm streaming.
3. Steam Big Picture opens.

When the Deck disconnects:

1. The monitor goes back to 1920x1080.
2. My normal monitor becomes primary again.
3. Big Picture closes and the regular Steam library opens.

## Why match the screen?

![Screen shapes drawn to scale: a 16:9 PC monitor at 2560x1440, the 16:10 Steam Deck at 1280x800, and a 5:4 retro screen at 1280x1024. Below, a 16:9 picture leaves thin black bars on the Deck and big ones on the retro screen, while sending each screen its own shape fills it.](/images/fitting-sunshine-streams-to-the-steam-deck-and-retro-screens/screen-shapes.svg)

**Better performance.** The GPU renders 1280x800 instead of 1920x1080. That's about half the pixels. Frame rates go up, and the stream doesn't lose any detail, because the Deck can't show more than 1280x800 anyway.

**No black bars on the Deck.** The Deck screen is 16:10. A 1080p monitor is 16:9. When Moonlight gets a 16:9 picture, it fits it to 1280x720 and puts black bars at the top and bottom. When the PC sends 1280x800 instead, many games fill the whole screen. On the PC, the 16:9 monitor shows the black bars instead, which I don't care about while I'm on the couch.

**Other devices too.** The same idea works for any client. I have a second setup for retro games that sends a squarer (5:4), old-school resolution (1280x1024) to an older low-end machine with that kind of monitor. This one benefits the most. A widescreen stream on a 5:4 screen leaves big black bars, and sending 5:4 from the start gets rid of them. In the repo, that's `retro_connect.sh` and `retro_disconnect.sh`. They work the same way as the Steam Deck scripts but use `RETRO_MODE` from the config.

### Not every game plays along, but it's awesome when they can

Not all games support resolutions that aren't 16:9. Most of the time, a game that doesn't will fall back to 1280x720, and you get black bars anyway.

Ultrawide mods are an interesting exception. Many of them also work at 16:10 and 5:4, so even a retro resolution works, because the mod removes the game's fixed aspect ratio. [Silksong](https://store.steampowered.com/app/1030300/Hollow_Knight_Silksong/) is a great example: with [this ultrawide mod](https://www.nexusmods.com/hollowknightsilksong/mods/32) I can play it at 5:4, and it's a different experience of the game. [Sulfur](https://store.steampowered.com/app/2124120/SULFUR/) supports 5:4 natively (I scaled up the UI from the menu).

![Hollow Knight: Silksong at 1280x1024 with the ultrawide mod](/images/fitting-sunshine-streams-to-the-steam-deck-and-retro-screens/silksong-5x4.webp)
![Sulfur at 1280x1024 with the UI scaled up](/images/fitting-sunshine-streams-to-the-steam-deck-and-retro-screens/sulfur-5x4.webp)
{: .pair }

> [!INFO]
> Ultrawide mods aren't only for streaming. They work the same when you play directly on a 16:10 or 5:4 monitor, with no Sunshine or Moonlight involved.

## The Scripts

### Config

Each script reads one small config file. Monitor names come from `kscreen-doctor -o` (more on that below).

```bash
# sunshine.conf

# Monitor that Sunshine streams from. Made primary on connect.
STREAM_MONITOR="HDMI-A-1"

# Resolution+refresh for the stream monitor while streaming.
STREAM_MODE="1280x800@60"

# Resolution+refresh to restore the stream monitor to after disconnect.
RESTORE_MODE="1920x1080@60"

# Monitor to make primary again after disconnect.
PRIMARY_MONITOR="DP-3"
```

### Connect script

```bash
#!/bin/bash
# sunshine_connect.sh
export WAYLAND_DISPLAY=/run/user/1000/wayland-0

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/sunshine.conf"

echo "Sunshine connect: setting $STREAM_MONITOR to $STREAM_MODE and making it primary..."

kscreen-doctor "output.$STREAM_MONITOR.mode.$STREAM_MODE" "output.$STREAM_MONITOR.priority.1"

if [ $? -eq 0 ]; then
    echo "Done: $STREAM_MONITOR is now $STREAM_MODE, priority 1."
else
    echo "Error: kscreen-doctor failed (exit code $?)."
    exit 1
fi

if grep -q '"BigPictureInForeground"\s*"1"' "$HOME/.steam/registry.vdf" 2>/dev/null; then
    echo "Steam Big Picture already active."
else
    echo "Launching Steam Big Picture..."
    setsid steam steam://open/bigpicture >/dev/null 2>&1 &
fi
```

One `kscreen-doctor` call does both jobs: it sets the mode and makes the monitor primary. The last block checks whether Big Picture is already open, so it doesn't launch it twice.

### Disconnect script

```bash
#!/bin/bash
# sunshine_disconnect.sh
export WAYLAND_DISPLAY=/run/user/1000/wayland-0

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/sunshine.conf"

echo "Sunshine disconnect: restoring $STREAM_MONITOR to $RESTORE_MODE and setting $PRIMARY_MONITOR as primary..."

kscreen-doctor "output.$STREAM_MONITOR.mode.$RESTORE_MODE" "output.$PRIMARY_MONITOR.priority.1"

if [ $? -eq 0 ]; then
    echo "Done: $STREAM_MONITOR is now $RESTORE_MODE, $PRIMARY_MONITOR is priority 1."
else
    echo "Error: kscreen-doctor failed (exit code $?)."
    exit 1
fi

echo "Closing Steam Big Picture and opening library..."
setsid steam steam://close/bigpicture >/dev/null 2>&1 &
sleep 1
setsid steam steam://open/games >/dev/null 2>&1 &
```

This is the connect script in reverse.

### apps.json - hooking it into Sunshine

Sunshine keeps its list of apps in `~/.config/sunshine/apps.json`. Each app can have a `prep-cmd` with two parts:

- `do` runs when a client starts the app.
- `undo` runs when the stream ends.

```json
{
  "apps": [
    {
      "name": "Steam Deck Desktop",
      "image-path": "/home/chris/sunshine/steamdeck.png",
      "prep-cmd": [
        {
          "do": "/home/chris/sunshine/sunshine_connect.sh",
          "undo": "/home/chris/sunshine/sunshine_disconnect.sh"
        }
      ]
    }
  ]
}
```

> **Make it yours:** the paths above point to `/home/chris/sunshine`. Change them to wherever you put the scripts. Set `STREAM_MONITOR` and `PRIMARY_MONITOR` in `sunshine.conf` to your own monitor names from `kscreen-doctor -o`. Mine (`HDMI-A-1`, `DP-3`) probably won't match yours.

On the Deck, I open Moonlight and pick "Steam Deck Desktop." Sunshine runs the connect script, the monitor switches to 1280x800, and Big Picture opens. When I quit the stream, Sunshine runs the disconnect script and my desk goes back to normal.

#### It’s a choice, not a default

Each entry in `apps.json` shows up as its own tile in Moonlight. The resolution switch only happens when I pick the "Steam Deck Desktop" tile. Connecting doesn't trigger it by itself.

That matters because the Deck isn't my only client. When I stream to a TV that's already 1080p or higher, I don't want the monitor dropping to 1280x800. So from the TV I pick a plain "Desktop" entry with no `prep-cmd`, and the monitors stay as they are:

```json
{
  "name": "Desktop",
  "image-path": "desktop.png"
}
```

One Sunshine host, different launch options for each screen.

## Why this targets KDE Plasma

Changing a monitor's resolution from a script works differently on each Linux desktop. These scripts are written for **KDE Plasma on Wayland**.

- **`kscreen-doctor`** is KDE's command-line tool for display settings. It comes with Plasma, so there's nothing extra to install. `kscreen-doctor -o` lists every monitor, its name (like `DP-1` or `HDMI-A-1`), and the modes it supports. Pick `STREAM_MODE` from that list, because not every monitor supports every resolution and refresh rate.
- **`priority.1`** is how Plasma sets the primary monitor. Newer versions of Plasma rank monitors by priority instead of using one "primary" flag. Priority 1 is the primary.
- **`WAYLAND_DISPLAY`** is set at the top of each script. Sunshine runs these scripts outside the desktop session, so `kscreen-doctor` doesn't know which display to talk to. Pointing it at the Wayland socket fixes that. The path uses user ID 1000. Check yours with `id -u`.
- **On X11 or GNOME** this won't work as written, but the idea is the same anywhere: change the resolution, set the primary monitor, and change both back. Swap the `kscreen-doctor` lines for your desktop's tool, like `xrandr` on X11. GNOME on Wayland needs its own tool.

## Getting it

Everything is in the repo: [chrisbrasington/sunshine-kde-monitor-swapper](https://github.com/chrisbrasington/sunshine-kde-monitor-swapper). Copy the folder, edit `sunshine.conf` to match your monitors, make the scripts executable, point Sunshine at `apps.json`, and restart Sunshine.

- [Sunshine](https://github.com/LizardByte/Sunshine), the streaming host
- [Moonlight](https://moonlight-stream.org/), the streaming client
