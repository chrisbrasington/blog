---
title: "How Salem's cat detection works"
date: 2026-12-12
tags: [selfhosting, python, cameras, cats, yolo, onnx, iot]
summary: "Keyframes, a cheap motion test, a tiny YOLO model and a few extra checks: how the Salem cat camera works."
preview: 1
preview_image: /images/how-salems-cat-detection-works/salem-nms.webp
---

Salem is the feral black cat who lives on our front porch. In my first post, [Salem's cat camera](/posts/salem-cat-camera/), I set up the cameras and a tracker for her. Every few seconds the tracker looks at the camera pictures and decides whether she's in her house, on the porch or away. In this post, I wanted to learn more about how the model I was using works. Also a hay bale next to her house started getting logged as Salem: as a horse, a sheep, even an elephant. I wanted to know why.

Here's the whole path..

## 1. Pictures come in

A camera sends about 12 pictures a second. To save bandwidth, only some of them are whole pictures, called **keyframes**. My doorbell sends one every 4 seconds, and the cat house camera about every 2.3 seconds. Every picture in between holds only what changed since the one before, so it can't be used on its own.

The tracker uses only the keyframes: one picture every 2–4 seconds per camera. That's often enough to catch a cat, and it skips most of the decoding work. ffmpeg does the decoding and shrinks each keyframe to 640×360 (`camera.py`).

## 2. Did anything move?

This is the `MotionGate` in `camera.py`. The model is costly: about 100 ms of CPU each time. So each picture first gets a much cheaper test:

1. Shrink the picture to 160×90, make it gray and blur it slightly (blur hides camera grain).
2. Compare it with the previous picture, pixel by pixel. A pixel that got lighter or darker by more than 18 (on a 0–255 scale) counts as changed.
3. If more than 0.4% of the pixels changed, something moved.

![Before and after pictures of Salem arriving at the porch bowls, and a 160x90 gray copy with the changed pixels in red: 9% changed](/images/how-salems-cat-detection-works/salem-motion-test.webp)

*Salem arrives at the bowls. Red marks the changed pixels, 9% of the picture: her body, her shadow, and some light on the far edge. These two snapshots are 22 minutes apart. In real use the two pictures compared are only 4 seconds apart, so light hardly changes between them.*

The timestamp in the corner is left out of this test. It changes every second and would always look like motion.

## 3. When the model runs

`tracker.py` decides. The model runs on a picture when any of these is true:

- **Something moved:** the motion test said so.
- **Heartbeat:** 60 seconds went by without a check. A sleeping cat doesn't move, so the system has to look anyway now and then.
- **Second look:** after one possible sighting in her house, it looks again within 10 seconds. It doesn't wait a full minute.

## 4. The model: YOLO11n

This part lives in `detector.py`.

**YOLO** ("You Only Look Once") is an object detector. You give it a picture, and it gives back **boxes**. Each box has a score for each of the 80 everyday things it learned, a set of labeled photos called **COCO** (person, cat, dog, horse, bird, chair…). It finds them all in one pass, hence the name. **11n** means version 11, size *nano*: the smallest and fastest one, made to run on an ordinary CPU.

I didn't train it. It's the stock model, so it has never seen Salem. It knows no raccoons which could be a false positive in the future. When it sees something odd, it picks the closest thing it knows. At night a black cat can come out as "bear" or "cow", and in daylight a hay bale can come out as "horse".

**ONNX and onnxruntime.** The model comes from a Python library called Ultralytics. I exported it once to a file, `yolo11n.onnx`:

```bash
docker run --rm -v $PWD/models:/out -w /out python:3.12-slim bash -c "pip install ultralytics onnx onnxslim && yolo export model=yolo11n.pt format=onnx imgsz=320 simplify=True"
```

ONNX is a standard file format for trained models. **onnxruntime** is a small engine that runs that file. The container doesn't need Ultralytics or PyTorch, so it stays small and starts fast.

### One check, step by step

1. **Make a square.** The model only takes 320×320 pictures. The camera picture is shrunk so its long side is 320, and the rest is filled with gray.

    ![The 640x360 camera picture next to the 320x320 square the model gets, with gray filling the bottom](/images/how-salems-cat-detection-works/salem-model-input.webp)

2. **Run it.** The model always returns 2,100 candidate boxes, everywhere in the picture. Each has a position, a size and 80 scores.

3. **Keep what matters.** Only the scores for the animals I care about are kept (for example cat and dog). A box's score is its best one, and its label is that animal. Boxes under the cutoff are dropped.

4. **One box per animal (NMS).** Several candidates usually land on the same animal. *Non-maximum suppression* keeps the best one and drops the others that overlap it a lot.

    ![Close-up of Salem: 12 raw boxes scoring 0.10 or more on the left, one cat 0.83 box after NMS on the right](/images/how-salems-cat-detection-works/salem-nms.webp)

**What a score means.** A score (confidence) is not the chance that it's Salem. It's how strongly the model thinks a box holds that animal. Salem on the porch has scored anywhere from 0.20 to 0.92, and the hay bale 0.20–0.32. Because those ranges overlap, a score cutoff alone can't tell them apart.

## 5. Digging deeper

The model alone isn't quite enough, so each camera adds its own checks.

### Doorbell

**Close-up tiles.** In the whole porch picture Salem is small, especially at night. So the model also runs on three overlapping close-ups of the porch floor. In a close-up she fills far more of the model's 320 pixels. In a close-up any animal counts, at a score of 0.20 or more, because at night she comes out as bear, cow or dog. In the whole picture only "cat" counts, at 0.35 or more, because real dogs walk by.

![Night view of the porch with three overlapping close-up tiles, and the first tile finding Salem as cow 0.59](/images/how-salems-cat-detection-works/salem-tiles-night.webp)

*The three close-ups at night. The whole picture finds nothing, while the first close-up finds her as "cow" at 0.59.*

**Black or not?** If at least half of a box is darker than 60 (on 0–255), it's Salem. Otherwise it's "a friend" (another animal - I have caught a brown squirrel): it goes into the history, but it doesn't change where Salem is.

![Salem's box 64% dark and the hay bale's box 71% dark, with dark pixels tinted blue](/images/how-salems-cat-detection-works/salem-black-test.webp)

*Blue marks pixels dark enough to count. Salem is 64% dark, and the hay bale 71%. The bale passes this test too, which is why it got logged as Salem.*

**Ignore areas.** This is the hay bale fix. I marked two areas on the doorbell picture: the bale and the front leg of the wicker chair, which kept coming out as a "giraffe". A box that's at least 75% inside an ignore area is dropped. Salem walking past makes a bigger box that sticks out of the area, so she still counts.

![The doorbell debug view with the hay bale and chair leg ignore areas in see-through red](/images/how-salems-cat-detection-works/salem-debug-ignore.webp)

*The debug page: the red areas are ignored.*

I tested it against every past doorbell event. It removed all the bale and chair-leg false alarms that reproduced, plus 17 more bale hits I had never tagged, and it didn't drop a single real Salem sighting.

### Cat house

**Easy to stay, hard to come in.** To decide she *came in* takes a score of 0.35 in 2 of the last 3 checks. To *stay in*, even 0.12 is enough. Starting a visit is strict, and keeping one going is easy.

**Cat or dog.** Curled up at night she often scores as "dog", and no real dog gets in there, so both count.

**Dark bed backup.** If the model sees nothing at night, the tracker measures how much of the white bed is covered by something black. Above 55% keeps a visit going, but it never starts one.

![Cat house bed at night: empty, 38% dark, and with Salem in it, 82% dark](/images/how-salems-cat-detection-works/salem-dark-bed.webp)

*The bed at night: 38% dark when empty, and 82% dark with Salem in it.*

**Leaving.** She has left when something moved and then she wasn't seen for 3 minutes, or when the doorbell sees her.

### Tuning

![](/images/how-salems-cat-detection-works/paste-20261212-133329.webp)

Before the red zone exclusions, I was letting the SQLite db record these events and snapshots on disk and manually marking them as incorrect. This gave me a few days of event data and false-positives to understand a trend of incorrect detection. While the solution was simple, it wouldn't have been understood without keeping a record of events in history to analyze myself.

This has also helped me adjust the thresholds values and ranges of acceptance critiera to be more accurate.