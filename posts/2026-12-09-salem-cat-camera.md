---
title: "Salem's cat camera"
date: 2026-12-09
tags: [selfhosting, docker, podman, python, cameras, homeassistant, cats, iot]
summary: "Local-only Tapo and Kasa cameras, a tiny cat tracker API, and a web app that says if Salem is home."
preview: 1
preview_image: /images/salem-cat-camera/salem-cat-camera-web-app.webp
thumbnail: /images/salem-cat-camera/salem-detector-debug-page-2.webp
---

For years we've left a water bowl on our front porch for cats and racoons to drink from. About 2 years ago a feral black cat started hanging around more often. It was clear this cat was not adoptable, but with winter approaching I started to get a little worried.

We made the decision to provide shelter: a cat house (and insulation), heating pad, heated water bowl, and food. We added a camera and named the cat `Salem`. 🐱

![Salem cat camera web app](/images/salem-cat-camera/salem-cat-camera-web-app.webp)

*Now for the nerd stuff...*

## Connecting the cameras

**Tapo** cameras speak RTSP (Real-Time Streaming Protocol), but only after you turn it on. In the Tapo app: camera → Advanced Settings → **Camera Account**, and on newer firmware also Me → Tapo Lab → **Third-Party Compatibility**. The camera account is separate from your TP-Link login and lives on the camera itself.

```text
rtsp://USER:PASS@192.168.XX.YY:554/stream1   # HD
rtsp://USER:PASS@192.168.XX.YY:554/stream2   # SD
```

My garage camera has two lenses. The second lens is on `stream6` / `stream7`, which [TP-Link's RTSP FAQ](https://www.tp-link.com/us/support/faq/4465/) confirms for its dual-lens models.

Tapo cameras lock you out for a while after a few bad logins. I hit that while testing: everything returned `401 Unauthorized` until it cooled off.

**Kasa** (the older line) is different. My KD110 doorbell has no RTSP. It serves a stream over HTTPS on port 19443, with basic auth using the Kasa account email and the password **base64-encoded**:

```bash
pass_b64=$(printf '%s' "$KASA_PASS" | base64 -w0)
curl -sk -u "$KASA_USER:$pass_b64" \
  'https://192.168.XX.YY:19443/https/stream/mixed?video=h264&audio=g711&resolution=hd'
```

That returned `HTTP 200` with `multipart/x-mixed-replace` chunks of H.264. To make it look like a normal camera, I run [go2rtc](https://github.com/AlexxIT/go2rtc), which has a `kasa://` source, and re-serve it as RTSP on localhost:

```yaml
streams:
  doorbell: kasa://USER:BASE64PASS@192.168.XX.YY:19443/https/stream/mixed
```

Now [Home Assistant](https://www.home-assistant.io/)'s Generic Camera and everything else just uses `rtsp://127.0.0.1:8554/doorbell`.

## Viewing with mpv

A small script opens any camera in [mpv](https://mpv.io/): `./tapo-view.sh salem`, `./tapo-view.sh garage 2`, `./tapo-view.sh doorbell`. Logins live in a `chmod 600` file, and Python URL-encodes them for the URL:

```bash
urlenc() { python3 -c 'import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1],safe=""))' "$1"; }
```

Tapo's timestamps jump around, so mpv kept complaining about audio/video sync. Stamping packets with arrival time fixed most of it:

```bash
mpv --cache=yes --cache-secs=1 --hwdec=auto \
    --demuxer-lavf-o-add=use_wallclock_as_timestamps=1 \
    --rtsp-transport=tcp "rtsp://..."
```

Over 12 seconds of the garage stream, warnings went from 37 to 6.

## The tracker

`salem-watch` is a small Python container. It keeps the older CPU mostly idle:

- **ffmpeg decodes keyframes only** from the low-res stream, about one frame every 2 seconds:

  ```python
  cmd += ["-skip_frame", "nokey", "-i", self.url, "-an",
          "-fps_mode", "passthrough", "-vf", "scale=640:360",
          "-pix_fmt", "bgr24", "-f", "rawvideo", "pipe:1"]
  ```

- A cheap frame-difference check decides when to look harder.
- Then a [YOLO11n](https://docs.ultralytics.com/) model, exported to ONNX and run with [onnxruntime](https://onnxruntime.ai/) on the CPU, looks for a "cat". And for improved accuracy percentage of a white bed that is obscured by a black cat. About 50–100 ms per check.

In daylight it saw Salem at 0.87 confidence. At dusk, with only her dark back in frame, it gave 0.15 and thought "bed" was more likely. So it uses two cutoffs: 0.35 to count as entering, 0.12 to stay home. She also can't leave without movement, so a sleeping cat stays "home". Night vision turned out to be easier: she's a clear shape in black and white.

Measured: about 2% of one core, ~14 checks a minute, ~185 MB RAM.

## The API

FastAPI, SQLite in a named Docker volume, and every visit and sighting saved with a location (cat house, front porch, garage).

```bash
curl -s 127.0.0.1:8097/status
```

```json
{
  "in_house": true,
  "last_seen": "2026-12-09T17:06:51-07:00",
  "last_seen_camera": "salem",
  "tracking_since": "2026-12-09T17:02:57-07:00",
  ...
  "since": "2026-12-09T17:06:15-07:00",
  "duration_s": 65,
  "duration_text": "1 m"
}
```

Other endpoints: `/visits`, `/sightings`, `/stats?days=7`, `/weather`, `/health`, and `/latest/salem.jpg` for the last frame with the detection box drawn on it.

## The web app

It says whether Salem is home and since when, shows the outside temperature (from [Open-Meteo](https://open-meteo.com/) by ZIP code until I have a sensor), and has all the cameras. Swipe between them on my phone, or use the tabs on desktop. If she's out it opens on the doorbell, and when the doorbell sees her it says "Salem is on the front porch".

Browsers can't play RTSP, so a second go2rtc turns the cameras into a stream the browser can play over a websocket. nginx only exposes what the page needs (the page, the read-only API, the player scripts and the websocket), and Caddy puts it at `salem.home/`.

## Timeline

A timeline of her day: green is in her house, blue is the front porch, with a photo for each event.

![Timeline of Salem's day: in her house, out, and on the front porch, with a photo for each event](/images/salem-cat-camera/timeline-of-salem-s-day-in-her-house-out-and-on-the-front.webp)

## History and corrections

A `/history` page lists every visit: time in, time out, how long, how it ended, and the photos. Each visit now also saves the detector's confidence: the best score on the checks that started it, the last score before she left, and the peak. Older visits show "–" because that wasn't logged yet.

The first evening it already got one wrong. It logged her out at 6:45 PM (the exit rule is movement in the house, then 3 minutes without seeing a cat) and back in at 6:49. She never left.

So every visit has two buttons: **She never left** cancels the exit and folds the next visit into this one, and **She wasn't in** marks a false entry, which stays listed but doesn't count. Under a corrected visit there's a line saying what changed, an **Undo**, and the photos behind it, which open in a lightbox.

![Salem history page with a corrected visit](/images/salem-cat-camera/salem-history-page-with-a-corrected-visit.webp)

Corrections don't overwrite anything. The row gets `overridden = 1`, a reason (`never_left`, `not_in`, or `merged` for the visit that was folded in), and the tracker's original exit saved as JSON so Undo can put it back. These are the site's only writes, and nginx allows just those three URLs:

```nginx
location ~ ^/salem/visits/\d+/(never-left|not-in|undo)$ {
    limit_except POST { deny all; }
    rewrite ^/salem/(.*)$ /$1 break;
    proxy_pass http://127.0.0.1:8097;
}
```

I'm letting this data grow. Snapshots are deleted after 30 days, but the visit rows, confidence scores and corrections stay. Over time that's a labeled record of where the tracker was right and wrong, which I plan to use to tune the cutoffs and timeouts and make it more accurate.

### The Bear  Problem

Or... does that say `cow`?
![](/images/salem-cat-camera/paste-20261210-001210.webp)

Funny enough was when the detection on the doorbell camera wasn't happening at all. But I realized the model was simply miscategorizing a dark cat animal incorrect as a `bear`. When I loosed it up to any four legged animal in the model with a balance of black detection.. well then I also got `cow`. `dog`.. whatever, let's count it. One day I'll miscount a `racoon`..

But this was okay, it counted as `Salem` in tracking and I got my first porch to home movement between two cameras.

With the black detection, I'm thinking a `white cat` will log as `friend` but fail the matching criteria and not change `Salem`'s state. It remains to be seen.

![](/images/salem-cat-camera/paste-20261210-001528.webp)

### Debug mode

A `/debug` page shows the last frame each detector checked, with its boxes and scores, and the numbers it compared against the cutoffs. I'll use it to spot wrong events and tweak the detection to get them more accurate.

![Salem detector debug page](/images/salem-cat-camera/salem-detector-debug-page-2.webp)

## Temperature: not Tapo after all

I wanted Tapo's hub and T310 sensors for outside and inside her house. But Tapo hubs on firmware 1.7.10 and later switched to a new encryption scheme that python-kasa (and Home Assistant's built-in TP-Link integration) doesn't support yet. A new hub would likely ship with it, and the workarounds replace the library for all of Home Assistant. The T310 isn't rated for outdoors either.

So I'm going with an ESP Wi-Fi board I already have and a temperature sensor inside the heated house, running [ESPHome](https://esphome.io/). It's local, Home Assistant supports it directly, and the tracker can read it the same way it reads the weather.
