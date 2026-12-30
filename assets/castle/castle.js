/* The castle gate and its guard, ported from the status TV (homepage-custom/proxy/tv/gates.js
   and spear.js) so a post can show it in any state.

   In a post:
     <div class="castle" data-mood="patrol"></div>
     <script src="/assets/castle/castle.js" defer></script>   (it loads castle.css next to it)

   data-mood     patrol     all quiet: walks the wall
                 lounge     only staging or test down: lounge chair, sunglasses
                 sleep      night, nothing in production down: in bed (night is implied)
                 left/right one production service down: runs to that side, red ! overhead
                 panic      several down: runs back and forth
                 surrender  the gate itself is down: torches out, white flag
   data-night    "true" for 9 PM to 7 AM. With left/right/panic/surrender he's woken up and
                 stands on his bed, mad about it.
   data-status   stone color: up, warn, down, idle. Default: down for surrender, else up.
   data-height   picture height in a 200-wide space, default 320
   data-wide     extra cells of wall between the towers (a castle is 64), e.g. 96 for a wide one
   data-gate     how much bigger the arched gate is, e.g. 3 on a wide castle

   Each castle has its own guard. Clicking the guard throws his spear at the screen.
   prefers-reduced-motion: everything is drawn once and stays still. */
(function () {
  "use strict";
  if (window.castleLoaded) return;       // post lists can include this once per castle thumbnail
  window.castleLoaded = true;

  const me = document.currentScript;
  if (me && me.src) {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = me.src.replace(/\.js(\?.*)?$/, ".css");
    document.head.appendChild(css);
  }

  const COLORS = { up: "#3fa35b", warn: "#f2b91d", down: "#cf3526", idle: "#6d7a86" };
  const STILL = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── Pixel art (from gates.js) ──
  // cell(x, y) gives a color or null for each cell; h0-h3 are shades of the status color.
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const rnd = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  function pixelArt(W, R, H, cell) {
    const layers = {}, SHADE = { h0: 0.35, h1: 0.6, h2: 0.8, h3: 1 };
    const put = (fill, x, y, n) => { layers[fill] = (layers[fill] || "") + "M" + x + " " + y + "h" + n + "v1h-" + n + "z"; };
    for (let y = 0; y < R; y++) {
      let from = -8, was = null;
      for (let x = -8; x <= W + 8; x++) {
        const now = x === W + 8 ? null : cell(x, y);
        if (now === was) continue;
        if (was) put(was, from, y, x - from);
        was = now; from = x;
      }
    }
    return '<g shape-rendering="crispEdges" transform="scale(' + 200 / W + " " + H / R + ')">' + Object.keys(layers).map(k =>
      "<path " + (SHADE[k] ? 'class="s" fill-opacity="' + SHADE[k] + '"' : 'fill="' + k + '"') + ' d="' + layers[k] + '"/>').join("") + "</g>";
  }

  function flame(x, y, cx, base, size, frame) {
    const up = (base - y) / size, wide = size * 0.42 * Math.sqrt(Math.max(0, 1 - up)) * (0.75 + 0.5 * rnd(Math.floor(y / 2) + cx + (frame || 0) * 37));
    if (up < 0 || up > 1 || Math.abs(x - cx) > wide) return null;
    const heat = up + Math.abs(x - cx) / (wide + 0.5) * 0.55;
    return heat < 0.45 ? "#fff0a8" : heat < 0.8 ? "#ffb52e" : "#f2701d";
  }

  // The stone is a still picture (SVG); everything that moves is on a small canvas over it.
  // extra: more wall between the towers, in cells (even). gate: how much bigger the arched gate is (1 = as on the TV).
  function castle(H, extra, gate) {
    const W = 64 + (extra || 0), S = (W - 64) / 2, R = Math.round(H * W / 200), upper = R / 2 - 10, low = R / 2 + 10;
    const DARK = "#0c0a09", TOP = 12, WALL = 22;
    const archTop = WALL + 5 + Math.round(Math.max(0, upper - 43) * 0.2), G = Math.max(1, gate || 1);
    const IN = 12.5 * G, OUT = IN + 3, STONES = Math.round(11 * Math.max(1, G * 0.8)), archY = archTop + Math.ceil(IN);
    const torchY = Math.round(upper * 0.8);
    const slits = [Math.round((TOP + 12 + torchY - 9) / 2) - 1, Math.round(low + (R - low) * 0.25), Math.round(low + (R - low) * 0.62)];

    // Beveled bricks: lit along the top and left, shadowed along the bottom
    function brick(x, y, wide, tall, dim) {
      const row = Math.floor(y / tall), at = (((x + (row % 2) * (wide >> 1)) % wide) + wide) % wide, up = ((y % tall) + tall) % tall;
      if (up === tall - 1 || at === wide - 1) return "h0";
      const worn = rnd(row * 17 + Math.floor((x + (row % 2) * (wide >> 1)) / wide) * 5) > 0.8;
      if (dim) return up === 0 ? "h2" : "h1";
      return up === 0 || at === 0 ? "h3" : up === tall - 2 || worn ? "h1" : "h2";
    }

    function tower(x, y, lit) {
      const d = x < W / 2 ? x : W - 1 - x;                       // from the outside edge
      if (y >= TOP && y < TOP + 12 && d >= -2 && d <= 17) {
        if (y < TOP + 4) return (d + 2) % 8 < 4 ? (y === TOP || (d + 2) % 8 === 0 ? "h3" : "h2") : null;
        if (y === TOP + 4) return "h3";
        if (y > TOP + 9) return (d + 2) % 4 < 2 ? "h1" : d >= 0 && d < 16 ? "h0" : null;
        return brick(d, y - TOP - 5, 8, 5);
      }
      const foot = y > R - 7 ? 2 : 0;
      if (y < TOP + 12 || d < -foot || d > 15 + foot) return null;
      for (const top of slits) {
        if (y < top - 1 || y > top + 6 || d < 5 || d > 10) continue;
        if (y === top - 1 ? d > 5 && d < 10 : d === 5 || d === 10 || y === top + 6) return "h0";
        if (y >= top) return !lit ? DARK : d === 7 || d === 8 ? "#ffe9a0" : "#f2a93b";
      }
      return d === 15 && !foot ? "h0" : brick(d, y, 8, 5);
    }

    // Cloth ripples away from the pole; four frames make a loop
    function flag(x, y, frame) {
      for (const cx of [8, W - 9]) {
        if (x === cx && y < TOP + 4) return "#c8d0d4";
        const out = x - cx, turn = (out * 0.8) - frame * Math.PI / 2, row = y - 2 - Math.round(Math.sin(turn) * Math.min(1.4, out * 0.3));
        if (out < 1 || out > 9 || row < 0 || row > 5 || (out > 7 && row > 1 && row < 4)) continue;
        return row === 0 ? "#8fb4ff" : Math.cos(turn) < -0.3 || row === 5 ? "#345fb8" : "#5b8def";
      }
      return null;
    }

    function wall(x, y) {
      if (x < 16 || x > W - 17 || y < WALL - 4) return null;
      if (y < WALL) return (x - 14) % 7 < 4 ? (y === WALL - 4 || (x - 14) % 7 === 0 ? "h3" : "h2") : null;
      if (y === WALL) return "h3";
      const dx = x - (W - 1) / 2, r = y < archY ? Math.hypot(dx, y - archY) : Math.abs(dx);
      if (r > OUT) return brick(x, y, 8, 5, true);
      if (r > IN) {                                         // the arch, stone by stone
        const stone = y < archY ? Math.floor((Math.atan2(archY - y, dx) / Math.PI) * STONES) : Math.floor((y - archY) / 5);
        const seam = y < archY ? Math.floor((Math.atan2(archY - y, dx - 1) / Math.PI) * STONES) !== stone : (y - archY) % 5 === 4;
        return seam ? "h0" : r > OUT - 1 ? "h3" : r < IN + 1 ? "h1" : "h2";
      }
      const bar = (((x - 20 - S) % 6) + 6) % 6, foot = R - 9;               // portcullis, spikes just off the ground
      if (y > foot + 4) return DARK;
      if (y > foot) return Math.abs(bar - 0.5) < 2.5 - (y - foot) / 2 && bar < 3 ? "h3" : DARK;
      if (y > archTop + 6 && (y - archTop) % 9 < 2) return bar < 2 ? "#f3e8c8" : (y - archTop) % 9 ? "h1" : "h3";
      return bar === 0 ? "h3" : bar === 1 ? "h1" : DARK;
    }

    const grass = (x, y) => y > R - 2 - Math.floor(rnd(x + 700) * 3) && (x < 19 || x > W - 20) ? (rnd(x * 5 + y) > 0.5 ? "#1f4a2c" : "#143420") : null;
    const draw = lit => (x, y) => {
      if (y >= torchY && y < torchY + 5 && Math.min(Math.abs(x - 8), Math.abs(x - (W - 9))) < 3 - (y - torchY) / 2) return "#2a1b10";
      return grass(x, y) || tower(x, y, lit) || wall(x, y);
    };

    // Light falling on the stone, in rings that break up at the edges
    const stone = (x, y) => /^h/.test(tower(x, y, true) || wall(x, y) || "");
    const light = (cx, cy, reach, tint) => (x, y) => {
      const far = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 0.9) / reach + dither(x, y) * 0.22;
      return far < 1 && stone(x, y) ? "rgba(" + tint + "," + (far < 0.4 ? 0.5 : far < 0.7 ? 0.3 : 0.15) + ")" : null;
    };
    return { W, S, R, WALL, torchY, slits, draw, flag, light, solid: (x, y) => !!(tower(x, y, true) || wall(x, y)) };
  }

  // ── Moving parts ──
  const TICK_MS = 140, EDGE = 8;          // EDGE: spare columns on each side of the canvas

  // A picture that gets drawn once and kept
  function frame(W, R, cell) {
    const canvas = document.createElement("canvas");
    canvas.width = W + 2 * EDGE; canvas.height = R;
    const ctx = canvas.getContext("2d");
    for (let y = 0; y < R; y++) for (let x = -EDGE; x < W + EDGE; x++) {
      const color = cell(x, y);
      if (color) { ctx.fillStyle = color; ctx.fillRect(x + EDGE, y, 1, 1); }
    }
    return canvas;
  }

  const BODY = ["..s....", "..gg..w", ".gggg.w", ".gkkg.w", ".gggg.w", "bbggbbw", "bbggb.w"];
  const LEGS = [[".gggg.w", ".g..g.w"], [".gggg.w", "..gg..w"]];
  const PAINT = { s: "#5b8def", g: "#c8d0d4", k: "#1b1d1f", b: "#5b8def", w: "#a9825a", r: "#ff5a48", y: "#f2b91d", f: "#f4f4f2", d: "#b9c0c4", c: "#e8863a", p: "#ff8fb0", h: "#7a4f2e", l: "#8fb4ff", q: "#345fb8", z: "#dfe7ea" };
  // Woken up: visor glowing red, fists up in the air, then down as he lands
  const MAD = [["..s....", "..gg..w", "bggggbw", "bgrrgbw", ".gggg.w", ".bggb.w", ".bggb.w"],
               ["..s....", "..gg..w", ".gggg.w", ".grrg.w", ".gggg.w", "bbggbbw", "b.gg.bw"]];
  const ALARM = ["rr", "rr", "rr", "..", "rr"];
  // Sunglasses on, feet up, drink in hand; one foot taps
  const LOUNGE = ["..ss............", ".gggg..yyy......", ".gkkkk..p.......", "cgggg..ppp......", ".cbbbbbgpg......", "..cbbbbb........",
                  "...cbbgggggg....", "....ccggggggggg.", "......ccccccccgg", "......w......w..", "......w......w.."];
  const TAP = LOUNGE.map((line, i) => i === 7 ? "....ccgggggggggg" : i === 8 ? "......cccccccc.." : line);
  // In bed with a nightcap on, his spear leaning at the foot. The blanket rises and falls.
  const BED = ["...................w", "hh.................w", "hh..ss.............w", "hhfsssgg...........w", "hhffggkkg.llllll...w", "hhffgggglllbbbbbllhw",
               "hhfffggbbbbbbbbbbqhw", "hhhhhhhhhhhhhhhhhhhw", "hh...............hhw", "hh...............hhw", "hh...............hhw", "hh...............hhw"];
  const BREATH = BED.map((line, i) => i === 3 ? "hhfsssgg...llll....w" : i === 4 ? "hhffggkkg.lbbbbll..w" : line);
  const EMPTY = BED.map((line, i) => i < 4 ? (i ? "hh" : "") : i === 4 ? "hhfff" : i === 5 ? "hhffffllllllllllllh" : i === 6 ? "hhffffbbbbbbbbbbbqh" : line.replace("w", "."));
  const HOP = [-1, 2, 3, 2];              // -1: his feet sink into the mattress
  const Z = [["zzz", "..z", "z..", "zzz"], ["zzzz", "..z.", ".z..", "zzzz"], ["zzzzz", "...z.", "..z..", ".z...", "zzzzz"]];
  const FLAG_UP = ["ffffff.w", "fffffffw", "ddffffdw", "..dddd.w", ".......w", ".......w", ".......w", ".......w", ".......w", ".......w", ".......w"];
  const FLAG_DOWN = ["w.ffffff", "wfffffff", "wdffffdd", "w.dddd..", "w.......", "w.......", "w.......", "w.......", "w.......", "w.......", "w......."];
  const unarmed = rows => rows.map(line => line.replace(/w/g, "."));

  // rows of letters from PAINT; hidden(x, y): cells with something in front
  function drawRows(ctx, rows, left, top, flip, hidden) {
    rows.forEach((line, y) => {
      for (let i = 0; i < line.length; i++) {
        const color = PAINT[line[flip ? line.length - 1 - i : i]];
        if (!color || (hidden && hidden(left + i, top + y))) continue;
        ctx.fillStyle = color;
        ctx.fillRect(left + i + EDGE, top + y, 1, 1);
      }
    });
  }

  // Spots on the wall, from its left end; s shifts the middle ones on a wider castle
  const spots = s => ({ bedFrom: 6 + s, bedTo: 14 + s, end: 21 + 2 * s, hide: 13 + s, chair: 10 + s });

  function moveGuard(g, tick) {
    const k = g.spots, from = g.onBed ? k.bedFrom : 0, to = g.onBed ? k.bedTo : k.end;
    if (g.onBed) g.at = Math.max(from, Math.min(to, g.at));
    const goal = { left: from, right: to, surrender: g.onBed ? k.chair : k.hide, lounge: k.chair, sleep: k.chair }[g.mood];
    if (goal !== undefined) {
      if ((g.mood === "lounge" || g.mood === "sleep") && tick % 3) return;      // no hurry
      if (g.at !== goal) { g.way = goal > g.at ? 1 : -1; g.at += g.way; g.stride++; }
      else if (g.mood === "left" || g.mood === "right") g.way = g.mood === "left" ? -1 : 1;
      return;
    }
    const slow = g.mood !== "panic";
    if (tick % (slow ? 4 : g.onBed ? 2 : 1)) return;
    if (g.rest > 0) { g.rest--; return; }
    if ((g.way > 0 && g.at >= to) || (g.way < 0 && g.at <= from)) { g.way = -g.way; g.rest = slow ? 1 : 0; return; }
    g.at += g.way; g.stride++;
  }

  function live(H, g, extra, gate) {
    const c = castle(H, extra, gate), WIDE = c.W + 2 * EDGE, S = c.S, CHAIR = g.spots.chair, HIDEOUT = g.spots.hide;
    const still = cell => frame(c.W, c.R, cell);
    const four  = cell => [0, 1, 2, 3].map(k => still((x, y) => cell(x, y, k)));
    const flags = four(c.flag);
    const fire  = four((x, y, k) => flame(x, y, 8, c.torchY, 9 + k % 2, k) || flame(x, y, c.W - 9, c.torchY, 10 - k % 2, k + 5));
    const embers = four((x, y, k) => flame(x, y, 8, c.torchY, 5 + k % 2, k) || flame(x, y, c.W - 9, c.torchY, 6 - k % 2, k + 5));
    const glow  = [9, c.W - 8].map(cx => still(c.light(cx, c.torchY - 3, 15, "255,170,60")));
    const rooms = [];
    c.slits.forEach(top => [8, c.W - 8].forEach(cx => rooms.push(still((x, y) =>
      Math.abs(x + 0.5 - cx) < 2 && y >= top && y < top + 6 ? "#fff3c4" : c.light(cx, top + 3, 8, "255,200,90")(x, y)))));

    const sprite = (ctx, rows, left, top, flip, behind) => drawRows(ctx, rows, left, top, flip, behind ? c.solid : null);

    function paint(ctx, tick) {
      const dark = g.mood === "surrender", night = g.night, lit = night ? 0.35 : 1, bare = tick < g.unarmed;
      ctx.clearRect(0, 0, WIDE, c.R);
      ctx.drawImage(flags[(tick >> 1) % 4], 0, 0);
      if (night) {                                     // the stone is dimmed in castle.css
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillStyle = "rgba(14,18,34,0.5)";
        ctx.fillRect(0, 0, WIDE, c.R);
        ctx.globalCompositeOperation = "source-over";
      }
      if (!dark) {
        glow.forEach((img, i) => { ctx.globalAlpha = lit * (0.6 + 0.4 * rnd((tick >> 1) + i * 50)); ctx.drawImage(img, 0, 0); });
        rooms.forEach((img, i) => { ctx.globalAlpha = lit * (0.25 + 0.5 * rnd(Math.floor((tick + i * 9) / 12) + i * 31)); ctx.drawImage(img, 0, 0); });
        ctx.globalAlpha = 1;
        ctx.drawImage((night ? embers : fire)[tick % 4], 0, 0);
      }
      if (g.onBed) sprite(ctx, EMPTY, 22 + S, c.WALL - EMPTY.length, false, true);
      const hiding = dark && g.at === (g.onBed ? CHAIR : HIDEOUT), flip = g.way < 0;
      const x = 18 + g.at, y = c.WALL - (g.onBed ? 16 : hiding ? 7 : 9);
      if (hiding) {
        const up = (tick >> 2) % 2;                    // the white flag, side to side
        sprite(ctx, up ? FLAG_UP : FLAG_DOWN, up ? x - 2 : x + 5, y - (g.onBed ? 6 : 7), false, true);
        sprite(ctx, unarmed(g.onBed ? BODY.concat(LEGS[0]) : BODY), x, y, false, true);
        return;
      }
      if (g.mood === "lounge" && g.at === CHAIR) {
        sprite(ctx, tick % 24 > 11 && tick % 6 < 3 ? TAP : LOUNGE, 24 + S, c.WALL - 4 - LOUNGE.length, false, false);
        return;
      }
      if (g.mood === "sleep" && g.at === CHAIR) {
        const bed = tick % 28 < 14 ? BED : BREATH, top = c.WALL - BED.length;   // stands on the wall, behind the blocks
        sprite(ctx, bare ? unarmed(bed) : bed, 22 + S, top, false, true);
        for (let i = 0; i < 3; i++) {                  // Zs drift up and away, growing, then fade
          const life = (tick + 8 + i * 16) % 48 / 48;
          ctx.globalAlpha = Math.min(1, life * 8, (1 - life) * 3);
          sprite(ctx, Z[Math.floor(life * 3)], 31 + S + Math.round(life * 16), 8 - Math.round(life * 6), false, false);
        }
        ctx.globalAlpha = 1;
        return;
      }
      if (g.onBed) {
        const up = STILL ? 0 : HOP[tick % 4], air = up > 0;
        const mad = MAD[air ? 0 : 1].concat(LEGS[air ? 1 : 0]);
        sprite(ctx, bare ? unarmed(mad) : mad, x, y - up, flip, false);
        if (g.mood !== "panic" || tick % 6 < 4) sprite(ctx, ALARM, flip ? x + 9 : x - 4, 3, false, false);
        return;
      }
      const rows = BODY.concat(LEGS[g.stride % 2]);
      sprite(ctx, bare ? unarmed(rows) : rows, x, y, flip, true);
      const sign = g.mood === "left" || g.mood === "right" || (g.mood === "panic" && tick % 6 < 4) ? ALARM : null;
      if (sign) sprite(ctx, sign, x + (flip ? 3 : 2), y - 6, false, false);
    }
    // Where to click him, in canvas cells. Not while he's surrendering.
    const target = () => g.mood === "surrender" ? null
      : g.mood === "lounge" && g.at === CHAIR ? { x: 24 + S + EDGE, y: c.WALL - 15, w: 16, h: 11 }
      : g.mood === "sleep" && g.at === CHAIR ? { x: 22 + S + EDGE, y: c.WALL - 12, w: 20, h: 10 }
      : { x: 18 + g.at + EDGE, y: c.WALL - (g.onBed ? 19 : 9), w: 7, h: g.onBed ? 12 : 9 };
    return { width: WIDE, height: c.R, share: WIDE / c.W, paint, target, castle: c };
  }

  // ── The spear (from spear.js): it cracks the "glass" somewhere new each time ──
  const CRACK_SECS = 30, FADE_SECS = 3, MOST_CRACKS = 8;
  const cracks = [];
  let glass = null;

  function crackedGlass() {
    const N = 90, mid = N / 2, canvas = document.createElement("canvas");
    canvas.width = canvas.height = N;
    const ctx = canvas.getContext("2d"), any = (a, b) => a + Math.random() * (b - a);
    const line = (a, b, color, shift) => {
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      ctx.fillStyle = color;
      for (let i = 0; i <= steps; i++) {
        ctx.fillRect(Math.round(a[0] + (b[0] - a[0]) * i / steps) + shift, Math.round(a[1] + (b[1] - a[1]) * i / steps) + shift, 1, 1);
      }
    };
    const rays = [], lines = [], count = 11;
    for (let i = 0; i < count; i++) {
      let turn = (i + any(-0.3, 0.3)) / count * 2 * Math.PI, at = [mid, mid];
      const ray = [at], reach = any(16, 42);
      for (let r = 0; r < reach;) {
        const step = any(4, 8);
        r += step; turn += any(-0.22, 0.22);
        const next = [at[0] + step * Math.cos(turn), at[1] + step * Math.sin(turn)];
        lines.push([at, next, r > reach * 0.6 ? 0.5 : 0.9]);
        if (r > 10 && Math.random() < 0.25) {
          const fork = turn + (Math.random() < 0.5 ? -0.7 : 0.7), far = any(4, 10);
          lines.push([next, [next[0] + far * Math.cos(fork), next[1] + far * Math.sin(fork)], 0.45]);
        }
        ray.push(next); at = next;
      }
      rays.push(ray);
    }
    rays.forEach((ray, i) => {
      const beside = rays[(i + 1) % count];
      for (let k = 1; k < 4; k++) if (ray[k] && beside[k] && Math.random() < 0.7) lines.push([ray[k], beside[k], 0.55]);
    });
    lines.forEach(l => line(l[0], l[1], "rgba(0,0,0,0.55)", 1));
    lines.forEach(l => line(l[0], l[1], "rgba(235,244,250," + l[2] + ")", 0));
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {          // the hole
      const d = Math.hypot(x, y) + Math.random();
      if (d < 3.4) { ctx.fillStyle = d < 2.2 ? "#050505" : "#f4f9fc"; ctx.fillRect(mid + x, mid + y, 1, 1); }
    }
    return canvas;
  }

  // Points right; the tip is at the right edge, halfway down
  function spearPicture() {
    const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
    canvas.width = 34; canvas.height = 7;
    const box = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
    box("#a9825a", 0, 3, 25, 1); box("#6f5236", 0, 4, 25, 1);
    box("#5b8def", 22, 2, 3, 4);
    [[25, 1, 5], [26, 0, 7], [27, 1, 5], [28, 1, 5], [29, 2, 3], [30, 2, 3], [31, 3, 1], [32, 3, 1], [33, 3, 1]]
      .forEach(p => { box("#c8d0d4", p[0], p[1], 1, p[2]); box("#8d979c", p[0], 4, 1, Math.max(0, p[1] + p[2] - 4)); });
    return canvas;
  }

  // Somewhere in the window, away from the guard and from cracks already there
  function pickSpot(from) {
    let best = null;
    for (let i = 0; i < 12; i++) {
      const x = innerWidth * (0.1 + 0.8 * Math.random()), y = innerHeight * (0.16 + 0.68 * Math.random());
      const room = Math.min.apply(null, [from].concat(cracks).map(c => Math.hypot(c.x - x, c.y - y)));
      if (!best || room > best.room) best = { x, y, room };
    }
    return best;
  }

  function smash(x, y, cell) {
    const node = crackedGlass();
    node.style.width = node.style.height = node.width * cell + "px";
    node.style.left = x - node.width * cell / 2 + "px";
    node.style.top  = y - node.width * cell / 2 + "px";
    glass.appendChild(node);
    const crack = { x, y, node };
    crack.gone = () => {
      if (node.parentNode) glass.removeChild(node);
      if (cracks.indexOf(crack) >= 0) cracks.splice(cracks.indexOf(crack), 1);
    };
    cracks.push(crack);
    if (cracks.length > MOST_CRACKS) cracks[0].gone();
    setTimeout(() => {
      node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_SECS * 1000, fill: "forwards" }).onfinish = crack.gone;
    }, CRACK_SECS * 1000);
    if (STILL) return;
    for (let i = 0; i < 9; i++) {                        // splinters
      const bit = document.createElement("i"), size = cell * (1 + i % 2), out = (Math.random() - 0.5) * 60 * cell;
      bit.style.width = bit.style.height = size + "px";
      glass.appendChild(bit);
      bit.animate([
        { transform: "translate(" + x + "px," + y + "px)", opacity: 1 },
        { transform: "translate(" + (x + out * 0.6) + "px," + (y - 14 * cell * Math.random()) + "px)", opacity: 1, offset: 0.3, easing: "ease-in" },
        { transform: "translate(" + (x + out) + "px," + (y + 60 * cell) + "px)", opacity: 0 }
      ], { duration: 700 + 300 * Math.random() }).onfinish = () => glass.removeChild(bit);
    }
  }

  function throwSpear(g, from, cell) {
    if (!glass) { glass = document.createElement("div"); glass.className = "castle-glass"; document.body.appendChild(glass); }
    const to = pickSpot(from);
    if (STILL) { smash(to.x, to.y, cell); return; }
    g.unarmed = ticks + 12;                              // about 1.7 s until he has another
    const spear = spearPicture(), wide = spear.width * cell, tall = spear.height * cell;
    spear.style.width = wide + "px"; spear.style.height = tall + "px";
    spear.style.left = -wide + "px"; spear.style.top = -tall / 2 + "px";
    spear.style.transformOrigin = "100% 50%";
    glass.appendChild(spear);
    const pose = (x, y, turn, size) => ({ transform: "translate(" + x + "px," + y + "px) rotate(" + turn + "rad) scale(" + size + ")" });
    // Up and over, growing as it comes at you
    const topX = (from.x + to.x) / 2, topY = Math.min(from.y, to.y) - innerHeight * 0.05;
    const path = [], point = t => [from, { x: topX, y: topY }, to].reduce((sum, p, i) => {
      const w = [(1 - t) * (1 - t), 2 * t * (1 - t), t * t][i];
      return { x: sum.x + p.x * w, y: sum.y + p.y * w };
    }, { x: 0, y: 0 });
    let turn = 0, last = null;
    for (let i = 0; i <= 10; i++) {
      const a = point(Math.min(0.95, i / 10)), b = point(Math.min(0.95, i / 10) + 0.05), p = point(i / 10);
      turn = Math.atan2(b.y - a.y, b.x - a.x);
      if (last !== null && turn - last > Math.PI) turn -= 2 * Math.PI; else if (last !== null && turn - last < -Math.PI) turn += 2 * Math.PI;
      last = turn;
      path.push(pose(p.x, p.y, turn, 0.25 + 1.35 * Math.pow(i / 10, 2)));
    }
    spear.animate(path, { duration: 520, fill: "forwards" }).onfinish = () => {
      smash(to.x, to.y, cell);
      glass.appendChild(spear);                          // on top of the crack it made
      // It sticks and quivers, then drops
      const stuck = [0, 0.09, -0.07, 0.05, -0.03, 0.02, 0, 0, 0].map(q => pose(to.x, to.y, turn + q, 1.6));
      spear.animate(stuck, { duration: 900, fill: "forwards" }).onfinish = () => {
        spear.animate([pose(to.x, to.y, turn, 1.6), pose(to.x, innerHeight + wide * 2, turn + 0.9, 1.6)],
          { duration: 650, easing: "ease-in", fill: "forwards" }).onfinish = () => glass.removeChild(spear);
      };
    };
  }

  // ── Mounting ──
  const MOODS = ["patrol", "lounge", "sleep", "left", "right", "panic", "surrender"];
  const scenes = [];
  let ticks = 0;

  function mount(box) {
    const mood = MOODS.indexOf(box.dataset.mood) >= 0 ? box.dataset.mood : "patrol";
    const night = box.dataset.night ? box.dataset.night !== "false" : mood === "sleep";
    const status = COLORS[box.dataset.status] ? box.dataset.status : mood === "surrender" ? "down" : "up";
    // data-wide="64": that many more cells of wall. The height keeps about 100 rows, so it stays wide.
    const extra = Math.max(0, Math.min(256, 2 * Math.round((Number(box.dataset.wide) || 0) / 2)));
    const H = extra ? Math.round(100 * 200 / (64 + extra)) : Math.max(240, Number(box.dataset.height) || 320);
    const k = spots(extra / 2);
    const g = { spots: k, at: Math.floor(Math.random() * (k.end + 1)), way: Math.random() < 0.5 ? -1 : 1, rest: 0, stride: 0, unarmed: 0,
                mood, night, onBed: night && /left|right|panic|surrender/.test(mood) };

    box.classList.add("castle-" + status);
    if (night) box.classList.add("castle-night");
    box.style.setProperty("--c", COLORS[status]);

    // data-gate="3": the arched gate three times as big; it can't outgrow the wall between the towers
    const gate = Math.max(1, Math.min(Number(box.dataset.gate) || 1, (64 + extra - 38) / 2 / 15.5));
    const scene = live(H, g, extra, gate);
    const room = document.createElement("div");      // the picture; box is the panel around it
    room.className = "castle-scene";
    room.style.aspectRatio = "200 / " + H;
    // Torches and windows go dark when the gate itself is down
    room.innerHTML = '<svg class="castle-stone" viewBox="0 0 200 ' + H + '" aria-hidden="true">' +
      pixelArt(scene.castle.W, scene.castle.R, H, scene.castle.draw(mood !== "surrender")) + "</svg>";
    const canvas = document.createElement("canvas");
    canvas.className = "castle-live";
    canvas.width = scene.width; canvas.height = scene.height;
    canvas.style.width = scene.share * 100 + "%";
    canvas.style.left = (1 - scene.share) * 50 + "%";
    room.appendChild(canvas);

    box.replaceChildren(room);
    if (!box.getAttribute("aria-label")) {
      box.setAttribute("role", "img");
      box.setAttribute("aria-label", "Castle gate, guard: " + mood + (night ? " at night" : ""));
    }

    // He walks to where he belongs before anyone looks; patrol and panic keep moving
    if (!/patrol|panic/.test(mood)) for (let i = 0; i < 90; i++) moveGuard(g, i);

    const it = { box, canvas, ctx: canvas.getContext("2d"), scene, g, seen: true };
    scenes.push(it);
    scene.paint(it.ctx, ticks);

    box.addEventListener("click", e => {
      if (box.closest("a")) return;                  // a thumbnail: the click opens the post
      const at = scene.target();
      if (!at) return;
      const r = canvas.getBoundingClientRect(), cell = r.width / scene.width, slack = 3;
      const x = (e.clientX - r.left) / cell, y = (e.clientY - r.top) / (r.height / scene.height);
      if (x < at.x - slack || x > at.x + at.w + slack || y < at.y - slack || y > at.y + at.h + slack) return;
      throwSpear(g, { x: e.clientX, y: e.clientY }, cell);
    });
    return it;
  }

  function start() {
    document.querySelectorAll(".castle").forEach(mount);
    if (!scenes.length || STILL) return;
    if ("IntersectionObserver" in window) {
      const watch = new IntersectionObserver(entries => entries.forEach(e => {
        const it = scenes.find(s => s.box === e.target);
        if (it) it.seen = e.isIntersecting;
      }));
      scenes.forEach(s => watch.observe(s.box));
    }
    setInterval(() => {
      if (document.hidden) return;
      ticks++;
      scenes.forEach(s => { if (!s.seen) return; moveGuard(s.g, ticks); s.scene.paint(s.ctx, ticks); });
    }, TICK_MS);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
