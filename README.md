# chrisincode // blog

Homelab, self-hosting and programming notes. Markdown in, static HTML out, hosted on GitHub Pages at <https://blog.chrisincode.com>.

## Setup

```console
$ python3 -m venv .venv
$ .venv/bin/pip install -r requirements.txt
$ source .venv/bin/activate
```

## Write

```console
$ python blog.py new "WireGuard on a Raspberry Pi" --tags homelab,networking
$ python blog.py edit wireguard      # part of the slug or title; no argument = pick from a list
$ python blog.py list
$ python blog.py serve               # preview at http://127.0.0.1:8000, drafts included
$ python blog.py build               # writes _site/, drafts left out
```

`new` creates `posts/YYYY-MM-DD-slug.md` as a draft and opens `$EDITOR`. Set `draft: false` to publish.

### Preview in Docker

To check drafts from another device (phone, laptop) before pushing, on whichever machine has the repo:

```console
$ docker compose up -d --build    # then open http://<hostname>:8000
$ docker compose logs -f          # see rebuilds
$ docker compose down
```

It serves the site with drafts and rebuilds when posts, pages, templates, assets or images change (`blog.py serve --watch`). Restart it after changing `engine/`. `PREVIEW_PORT=8080 docker compose up -d` picks another port. It doesn't start at boot.

### Post format

```markdown
---
title: "WireGuard on a Raspberry Pi"
date: 2026-12-02
tags: [homelab, networking]
summary: "One line shown in the post list and in link previews."
draft: false
scratch_note: "wait, no"   # optional: margin note on struck text, instead of "nope, scratch that"
links: false               # optional: hide the "Links in this post" list at the end
thumbnail: /images/my-post/shot.webp   # optional: home page thumbnail, see below
---

Markdown body. Fenced code blocks get syntax highlighting:

    ```bash
    sudo apt install wireguard
    ```
```

- URL is `/posts/<slug>/`. The slug comes from the file name, so renaming the file changes the URL.
- Images: see below. Don't drop files into `images/` by hand.
- Strikethrough: `~~text~~` inline, or a line holding only `~~` before and after a whole section. Wide screens show a handwritten margin note beside it; hover un-strikes the text. Override the note for one section with `~~ your text` on the opening line, or for the whole post with `scratch_note` in front matter.
- The home page shows an entry above the first post older than `blog_start` in `engine/config.py` (the day this blog started; older posts came from the old Blogger site). It is laid out like a post; the text is `blog_start_title` and `blog_start_note`. While fewer than `per_page` posts are newer than `blog_start`, page 1 holds only those and the entry starts page 2.
- Standalone pages (like About) live in `pages/`. `pages/about.md` becomes `/about/`.

### Images

Images are converted to responsive WebP (several widths, metadata stripped, screenshots kept lossless so text stays sharp) and stored per post in `images/<post-slug>/`. The untouched source goes to `originals/<post-slug>/`.

Write a placeholder in the post. It is processed when you close the editor after `new` or `edit`:

```markdown
![Caddy admin page](clipboard)
![Caddy admin page](~/Pictures/caddy.png)
```

becomes `![Caddy admin page](/images/caddy-reverse-proxy-in-docker/caddy-admin-page.webp)`. The file name comes from the alt text.

Or from the command line:

```console
$ python blog.py image add caddy                       # clipboard -> appended to the post
$ python blog.py image add caddy shot.png --alt "..."   # a file
$ python blog.py image add caddy --print                # print the markdown instead of appending
$ python blog.py image sync                             # process placeholders in every post
$ python blog.py image status                           # unused images, broken links
$ python blog.py image prune [--dry-run]                # delete images no post uses
$ python blog.py image rebuild                          # re-encode after changing settings in engine/images.py
```

At build time each processed image gets `srcset`, `sizes`, `width`/`height` and lazy loading. The build warns about placeholders and missing files. Clipboard needs `wl-clipboard` or `xclip`.

### Callouts

```markdown
> [!DISCLAIMER] Text on the same line.

> [!NOTE]
> Text on the next line, more paragraphs allowed.
```

Kinds: `note`, `info`, `tip`, `important`, `warning`, `caution`, `disclaimer`. Each gets a thin coloured edge and a small label (`assets/css/callouts.css`). An unknown kind stays plain text, so typos show.

### Terminal output

For showing what a program printed, with colour:

````markdown
```term
[[bold:Updating 2 stacks]][[dim:   (press q to stop)]]
      adguard   [[green:running]]
     [[green,bold:[ Run ]]]
```
````

Styles: `green`, `yellow`, `red`, `blue`, `dim`, `bold`, `reverse`; combine with commas. Same box and copy button as other code blocks, and copied text has no markers (`engine/terminal.py`, colours in `assets/css/tokens.css`). An unknown style stays plain text, so typos show.

### Timeline

For "how this changed over the years" posts. Works in any post, with normal markdown before and after it:

```markdown
::: timeline

### 1999 | A beige tower under the desk
![Beige tower](~/Pictures/tower.jpg)
![Desktop](~/Pictures/desktop.jpg)

Body is normal markdown: paragraphs, links, lists, code.

### 2025-03 | Adding an old GPU
### 2025-09-14 | A second DNS server

:::
```

- Each `### ` line inside the block starts an entry: date (`YYYY`, `YYYY-MM` or `YYYY-MM-DD`), then `|`, then the title. Shown as `1999`, `Mar 2025`, `14 Sep 2025`.
- Entries stay in the order you write them. Entries in the same year share one year marker (with "5 entries" under it, and it stays put while you scroll the year). A jump of more than a year draws a dashed "6 years" stretch on the line.
- Images on their own lines become the entry's thumbnails: the first is a 16:10 crop, the rest a small strip under it. Lightbox shows the full image; arrow keys step through the entry's images. Image placeholders (`clipboard`, file paths) work as usual. Entries without images span the full width. For a logo instead of a photo, add `{: .logo}` after the image: it is shown whole on a plain tile instead of cropped.
- A `tags: #python #html` line anywhere in an entry becomes a row of tags under it (not linked; site tags stay in front matter). Some tags are icons before the title instead: `#container` (a container), `#custom` (a pen, for things I wrote) and `#hardware` (a chip). Set them in `KINDS` in `engine/timeline.py`.
- The contents list shows each year (anchors `#y-1999`) with icon counts for `#container`, `#custom` and `#hardware` entries that year. Entry titles stay out of it.
- Code in `engine/timeline.py`, styles in `assets/css/timeline.css`. A missing closing `:::` leaves the block as plain text so it shows.

## Layout

| Path | What |
|---|---|
| `posts/` | One markdown file per post |
| `pages/` | Standalone pages |
| `templates/` | HTML and XML templates. `$name` placeholders, `$$` for a literal `$` |
| `assets/css/` | One small stylesheet per concern. Load order is set in `engine/config.py` |
| `assets/js/` | `theme.js` (dark/light), `copy-code.js` (copy button on code blocks), `toc.js`, `lightbox.js` (click a post image on desktop to view it full size; arrow keys step through a `.pair`; images inside links are skipped) |
| `engine/` | The build: `config`, `post` (loading), `markdown`, `templates`, `assets` (fingerprints), `pages` (one builder per page type), `build`, `editor`, `images` (WebP processing, clipboard, srcset) |
| `blog.py` | CLI |

Change colours, fonts and sizes in `assets/css/tokens.css`. Site title, URL and posts per page are in `engine/config.py`.

To add a page type, write a builder in `engine/pages.py` that yields `(path, text)` and add it to `BUILDERS`.

## Link previews

Sharing a link in Discord, Slack, iMessage and similar shows a card. Each build draws a 1200x630 PNG in `_site/cards/` (`engine/cards.py`): one for the home page, used by every non-post page, and one per post with its title, date and tags. The preview text is the post's `summary`, or its first paragraph when `summary` is empty. Card URLs carry `?v=<hash>` too, so an edited title shows up instead of the old cached card.

A post's card can show its images. Set it in front matter:

```yaml
preview: 1        # 0 = title card only, 1 = one image behind the title, 2 = two images side by side (more counts as 2)
preview_image: /images/my-post/screenshot.webp   # optional; a path or a list, used before the post's own images
```

Leave `preview` out and the card uses the post's first two images (one image gets the title on top), or the plain title card if the post has none. Only local raster images count: SVGs and remote URLs are skipped. Image cards are JPEG, title cards PNG.

## Thumbnails

The post list (home page and tag pages) shows a thumbnail under each post's date, linked to the post. By default it's the post's first `preview_image`; posts without one get no thumbnail. Override it in front matter, separately from the link preview card:

```yaml
thumbnail: /images/my-post/shot.webp   # this image instead; false = no thumbnail
thumbnail_fit: center        # crop: top (default), center, or contain (whole image on a panel, for logos)
thumbnail_keep_aspect: true  # show the image at its own aspect ratio, uncropped
thumbnail_zoom: false        # no larger copy on mouse hover (on by default)
```

Thumbnails are 16:10 unless `thumbnail_keep_aspect` is set. Hovering one with a mouse shows the image larger over the text; it's loaded only when first shown. Use a processed image under `/images/` so it gets a srcset; the browser picks a small width.

## Cache busting

Every CSS/JS file is linked as `file.css?v=<hash>`, where the hash comes from the file's contents. Edit a stylesheet, rebuild, and every page points to a new URL, so browsers fetch the new version. Nothing to bump by hand.

## Deploy

Push to `main`. `.github/workflows/pages.yml` builds the site and deploys it to GitHub Pages.

One-time setup:

1. Repo **Settings → Pages → Source: GitHub Actions**.
2. DNS: `CNAME` record `blog` → `<github-user>.github.io`.
3. Settings → Pages → Custom domain `blog.chrisincode.com`, then tick **Enforce HTTPS** once the certificate is ready.

## Fonts

DotGothic16 and Atkinson Hyperlegible, both under the SIL Open Font License (`assets/fonts/OFL-*.txt`).

## License

Code (engine, templates, CSS, JS) is MIT. Posts, pages and images are © Christopher Brasington, all rights reserved. Fonts are SIL OFL. Details in [LICENSE](LICENSE) and [CONTENT-LICENSE.md](CONTENT-LICENSE.md).
