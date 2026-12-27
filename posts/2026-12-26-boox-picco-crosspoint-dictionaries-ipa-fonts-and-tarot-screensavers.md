---
title: "Boox Picco - CrossPoint Dictionaries, IPA Fonts, and Tarot Screensavers"
date: 2026-12-26
tags: [ereader, picco, crosspoint, fonts, dictionaries]
summary: "Setting up offline StarDict dictionaries, fixing IPA phonetic symbols, and adding 480x800 tarot sleep screensavers on CrossPoint"
preview: 1
thumbnail: /images/boox-picco-crosspoint-dictionaries-ipa-fonts-and-tarot-screensavers/paste-20261226-142454.webp
thumbnail_keep_aspect: true
preview_image: /images/boox-picco-crosspoint-dictionaries-ipa-fonts-and-tarot-screensavers/paste-20261226-142454.webp
---
## Offline StarDict Dictionaries

[Download English StarDict Dictionary](https://www.reader-dict.com/download/en)

CrossPoint uses standard **StarDict** files (`.ifo`, `.idx`, and `.dict` or `.dict.dz`) for offline lookups.

1. **Create the dictionary directory:** Create a `dictionaries` (or `.dictionaries`) folder in the root of your microSD card.
2. **Add one subfolder per dictionary:** Unzip each dictionary into its own subfolder (folders with multiple `.idx` files are skipped):

```text
/dictionaries/
└── webster/
    ├── webster.ifo
    ├── webster.idx
    └── webster.dict.dz
```

3. **Enable on the device:** Insert the microSD card and select your dictionary under **Settings → Reader → Dictionary**.
4. **Look up words:** Press **Confirm → Look Up** while reading, or map **Menu long press** to **Dictionary** under **Settings → Controls → Front buttons** to trigger lookups by holding **Confirm** (~0.4s).

## Fixing IPA Phonetic Symbols (`NotoSansExtended` & `GentiumBookPlus`)

Default e-ink fonts strip out **IPA Extensions** (`U+0250–U+02AF`), turning phonetic pronunciations into diamond question marks (``).

* **Recommended fonts:**
    * **NotoSansExtended:** Matches CrossPoint's default sans-serif UI with added IPA and diacritic coverage.
    * **GentiumBookPlus:** A bookish serif typeface with full IPA support.
* **Installation:**
    1. Download `.cpfont` bundles via **Settings → Reader → Manage Fonts** (or build custom ones with **IPA characters** checked in the [CrossPoint Font Builder](https://crosspointreader.com/fonts)).
    2. Place `.cpfont` files in a matching subfolder on your SD card (e.g., `/.fonts/GentiumBookPlus/GentiumBookPlus_14.cpfont`).
    3. Select the font under **Settings → Reader → Font Family**.

## Tarot Card Sleep Screensavers

CrossPoint randomly rotates custom sleep images from your microSD card if they are **480 × 800** uncompressed **`.bmp`** or **`.png`** files (`.jpg` and `.webp` are ignored).

* **Download:** [480x800 Tarot Screensavers (ZIP)](/images/boox-picco-crosspoint-dictionaries-ipa-fonts-and-tarot-screensavers/picco-tarot.zip)
* **Install:**
    1. Extract the `.bmp` files into `/sleep/` or `/.sleep/` in the root of your microSD card (`.sleep` takes priority; remove any standalone root `sleep.bmp`).
    2. Go to **Settings → Display → Sleep Screen** and choose **Custom** or **Cover + Custom**.
* **Batch-convert to 480 × 800 BMP:**

```bash
#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="\${1%/}"
BACKUP_DIR="\$SRC_DIR/_backup"
mkdir -p "\$BACKUP_DIR"

CMD="magick"
command -v magick >/dev/null 2>&1 || CMD="convert"

shopt -s nullglob nocaseglob
for img in "\$SRC_DIR"/*.{jpg,jpeg,png,webp}; do
  filename="(basename "img")"
  base="\${filename%.*}"
  cp -p "\$img" "\(BACKUP_DIR/\)filename"
  "CMD" "img" -resize "480x800^" -gravity center -extent "480x800" \
    -colorspace Gray -type TrueColor "BMP3:\(SRC_DIR/\){base}.bmp"
  rm "\$img"
done
```
