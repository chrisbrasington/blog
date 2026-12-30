/* Tag graph on /tags/: every tag is a dot, sized by its post count and brighter the more
   recently it was used. A line joins two tags that appear on the same post (thicker =
   more shared posts). Hover or focus a dot, or a tag in the list below, to light up its
   neighbours. Drag dots around; click (or Enter) opens the tag page.
   Data comes from engine/pages.py:tag_graph_json. No library: a small force layout.
   Without JS the figure stays hidden and the plain list is the page. */
(function () {
  "use strict";

  var SVG = "http://www.w3.org/2000/svg";

  document.addEventListener("DOMContentLoaded", function () {
    var figure = document.querySelector(".tag-graph");
    var dataEl = document.getElementById("tag-graph-data");
    if (!figure || !dataEl) return;
    var data;
    try { data = JSON.parse(dataEl.textContent); } catch (e) { return; }
    if (!data.nodes || data.nodes.length < 2) return;
    figure.hidden = false;
    draw(figure, data);
  });

  function el(name, attrs, parent) {
    var node = document.createElementNS(SVG, name);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  function draw(figure, data) {
    var svg = figure.querySelector(".tag-graph__svg");
    var readout = figure.querySelector(".tag-graph__readout");
    var idle = readout.textContent;
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var byId = {};
    var nodes = data.nodes.map(function (n, i) {
      var node = { id: n.id, count: n.count, href: n.href, last: Date.parse(n.last),
                   i: i, x: 0, y: 0, vx: 0, vy: 0, links: [], near: {} };
      node.r = 3 + 3.2 * Math.sqrt(n.count);
      node.z = 0;
      byId[n.id] = node;
      return node;
    });
    var links = data.links.map(function (l) {
      var link = { a: byId[l.source], b: byId[l.target], w: l.weight };
      link.a.links.push(link); link.b.links.push(link);
      link.a.near[link.b.id] = link.b.near[link.a.id] = true;
      return link;
    });

    // Freshness 0..1 between the oldest and newest "last used" date.
    var lasts = nodes.map(function (n) { return n.last; });
    var oldest = Math.min.apply(null, lasts), newest = Math.max.apply(null, lasts);
    nodes.forEach(function (n) {
      n.fresh = newest > oldest ? (n.last - oldest) / (newest - oldest) : 1;
    });

    // ---- build the SVG -----------------------------------------------------
    var gLinks = el("g", { "class": "tg-links" }, svg);
    var gNodes = el("g", { "class": "tg-nodes" }, svg);

    links.forEach(function (l) {
      l.line = el("line", { "class": "tg-link", "stroke-width": (0.75 + 0.9 * l.w).toFixed(2) }, gLinks);
    });

    nodes.forEach(function (n) {
      var a = el("a", { "class": "tg-node", href: n.href }, gNodes);
      a.setAttribute("aria-label", "#" + n.id + ", " + n.count + (n.count === 1 ? " post" : " posts"));
      el("circle", { "class": "tg-halo", r: (n.r + 5).toFixed(1) }, a);
      n.dot = el("circle", { "class": "tg-dot", r: n.r.toFixed(1) }, a);
      n.dot.style.setProperty("--fresh", (0.25 + 0.75 * n.fresh).toFixed(2));
      n.label = el("text", { "class": "tg-label", "text-anchor": "middle", dy: (n.r + 13).toFixed(1) }, a);
      n.label.textContent = "#" + n.id;
      if (n.count > 1) {
        var c = el("tspan", { "class": "tg-count" }, n.label);
        c.textContent = " " + n.count;
      }
      n.a = a;
    });

    // Label width decides how much room a node needs (labels sit under the dot).
    nodes.forEach(function (n) {
      var w = 0;
      try { w = n.label.getComputedTextLength(); } catch (e) { /* not rendered */ }
      n.hw = Math.max(n.r, (w || n.id.length * 7.5) / 2) + 4;  // half width of node + label box
      n.top = n.r + 2;                                          // above centre
      n.bottom = n.r + 18;                                      // below centre, label included
    });

    // ---- layout ------------------------------------------------------------
    var W = 0, H = 0;
    function size() {
      W = Math.max(280, figure.clientWidth);
      H = W < 520 ? Math.round(W * 1.45) : Math.round(Math.min(560, Math.max(380, W * 0.62)));
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.setAttribute("height", H);
    }
    size();

    // Golden-angle spiral, biggest tags in the middle: the same layout on every load.
    nodes.slice().sort(function (p, q) { return q.count - p.count || (p.id < q.id ? -1 : 1); })
      .forEach(function (n, k) {
        var ang = k * 2.39996, rad = 14 * Math.sqrt(k + 0.5);
        var jitterA = (Math.random() - 0.5) * 0.45;
        var jitterR = 0.85 + Math.random() * 0.3;
        n.x = W / 2 + rad * jitterR * Math.cos(ang + jitterA) * 1.6;
        n.y = H / 2 + rad * jitterR * Math.sin(ang + jitterA);
      });

    var alpha = 1, dragged = null;

    function tick() {
      var i, j, p, q, dx, dy, d2, d, f;
      var cx = W / 2, cy = H / 2;
      var spread = W * H / nodes.length * 3;     // repulsion scales with room per node

      for (i = 0; i < nodes.length; i++) {
        p = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          q = nodes[j];
          dx = q.x - p.x; dy = q.y - p.y;
          d2 = Math.max(400, dx * dx + dy * dy);
          f = Math.min(25, spread * alpha / d2);
          d = Math.sqrt(dx * dx + dy * dy) || 0.01;
          dx = dx / d * f; dy = dy / d * f;
          p.vx -= dx; p.vy -= dy; q.vx += dx; q.vy += dy;

          // Soft bubble-to-bubble elastic bounce when circles brush past each other
          var minBubbleDist = (p.r + q.r) * 1.45 + 10;
          if (d < minBubbleDist && alpha > 0.04) {
            var overlap = (minBubbleDist - d) / minBubbleDist;
            var bounce = overlap * 1.85 * Math.min(1, alpha * 2.2);
            var nx = (q.x - p.x) / d, ny = (q.y - p.y) / d;
            p.vx -= nx * bounce; p.vy -= ny * bounce;
            q.vx += nx * bounce; q.vy += ny * bounce;
          }
        }
        // gravity: wider than tall, so pull harder vertically
        p.vx += (cx - p.x) * 0.004 * alpha * (W > H ? 1 : 1.5);
        p.vy += (cy - p.y) * 0.004 * alpha * (W > H ? 1.5 : 1);
      }

      links.forEach(function (l) {
        dx = l.b.x - l.a.x; dy = l.b.y - l.a.y;
        d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        var rest = 34 + l.a.hw + l.b.hw + Math.min(28, (l.a.links.length + l.b.links.length) * 1.4);
        // weaker for tags with many links, so one many-tag post doesn't crush its cluster
        f = (d - rest) / d * 0.5 * alpha * Math.min(l.w, 3) / Math.min(l.a.links.length, l.b.links.length);
        dx *= f; dy *= f;
        l.a.vx += dx; l.a.vy += dy; l.b.vx -= dx; l.b.vy -= dy;
      });

      nodes.forEach(function (n) {
        if (n === dragged || n.pinned) { n.vx = n.vy = 0; return; }
        var damp = alpha > 0.12 ? 0.58 : 0.42;
        n.vx = Math.max(-9, Math.min(9, n.vx * damp));
        n.vy = Math.max(-9, Math.min(9, n.vy * damp));
        n.x += n.vx; n.y += n.vy;
      });

      // Keep node+label boxes from overlapping: push apart along the shallower axis.
      for (i = 0; i < nodes.length; i++) {
        p = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          q = nodes[j];
          var ox = p.hw + q.hw - Math.abs(q.x - p.x);
          if (ox <= 0) continue;
          var py = p.y + (p.bottom - p.top) / 2, qy = q.y + (q.bottom - q.top) / 2;
          var oy = (p.top + p.bottom) / 2 + (q.top + q.bottom) / 2 - Math.abs(qy - py);
          if (oy <= 0) continue;
          var fixP = (p === dragged || p.pinned), fixQ = (q === dragged || q.pinned);
          if (fixP && fixQ) continue;
          var mp = fixP ? 0 : fixQ ? 1 : 0.5, mq = 1 - mp;
          var ease = 0.35 * Math.max(0.15, alpha);
          if (ox < oy) {
            var sx = (q.x >= p.x ? 1 : -1) * ox * ease;
            p.x -= sx * mp; q.x += sx * mq;
          } else {
            var sy = (qy >= py ? 1 : -1) * oy * ease;
            p.y -= sy * mp; q.y += sy * mq;
          }
        }
      }

      nodes.forEach(function (n) {
        n.x = Math.max(n.hw + 6, Math.min(W - n.hw - 6, n.x));
        n.y = Math.max(n.top + 10, Math.min(H - n.bottom - 6, n.y));
      });

      alpha *= 0.99;
    }

    function render() {
      links.forEach(function (l) {
        l.line.setAttribute("x1", l.a.x.toFixed(1)); l.line.setAttribute("y1", l.a.y.toFixed(1));
        l.line.setAttribute("x2", l.b.x.toFixed(1)); l.line.setAttribute("y2", l.b.y.toFixed(1));
        var lz = Math.min(l.a.z, l.b.z);
        l.line.style.opacity = (lz * lz).toFixed(2);
      });
      nodes.forEach(function (n) {
        var s = (0.35 + 0.65 * n.z).toFixed(3);
        n.a.setAttribute("transform", "translate(" + n.x.toFixed(1) + " " + n.y.toFixed(1) + ") scale(" + s + ")");
        n.a.style.opacity = n.z.toFixed(2);
      });
    }

    var running = false;
    function loop() {
      tick(); render();
      if (alpha > 0.02 || dragged) requestAnimationFrame(loop);
      else running = false;
    }
    function heat(to) {
      alpha = Math.max(alpha, to);
      if (still && !dragged) { settle(); return; }
      if (!running) { running = true; requestAnimationFrame(loop); }
    }
    function settle() {
      while (alpha > 0.02) tick();
      render();
    }

    if (still) {
      settle();
      nodes.forEach(function (n) { n.z = 1; });
      render();
    } else {
      // Silently absorb the harsh initial burst, leaving gentle live interplay as nodes surface
      while (alpha > 0.48) tick();
      nodes.forEach(function (n) {
        n.vx += (Math.random() - 0.5) * 5.5;
        n.vy += (Math.random() - 0.5) * 5.5;
        n.zDelay = (1 - Math.sqrt(n.count / (Math.max.apply(null, nodes.map(function (m) { return m.count; })) || 1))) * 0.4 + Math.random() * 0.22;
      });
      var t0 = performance.now();
      function rise(now) {
        var elapsed = (now - t0) / 1000;
        var done = true;
        if (alpha > 0.02 || dragged) tick();
        nodes.forEach(function (n) {
          var p = Math.max(0, Math.min(1, (elapsed - n.zDelay) / 0.95));
          // Smooth ease-out with subtle surface-tension swell before settling at 1.0
          var ease = 1 - Math.pow(1 - p, 3);
          var swell = Math.sin(p * Math.PI) * 0.05;
          n.z = ease + swell;
          if (p < 1) done = false;
        });
        render();
        if (!done || alpha > 0.02) requestAnimationFrame(rise);
        else {
          nodes.forEach(function (n) { n.z = 1; n.a.style.opacity = ""; });
          links.forEach(function (l) { l.line.style.opacity = ""; });
          render();
        }
      }
      requestAnimationFrame(rise);
    }

    // ---- highlight ---------------------------------------------------------
    function light(n) {
      figure.classList.toggle("is-lit", !!n);
      nodes.forEach(function (m) {
        m.a.classList.toggle("is-on", !!n && (m === n || !!n.near[m.id]));
        m.a.classList.toggle("is-focus", m === n);
      });
      links.forEach(function (l) {
        l.line.classList.toggle("is-on", !!n && (l.a === n || l.b === n));
      });
      if (!n) { readout.textContent = idle; return; }
      var friends = n.links.slice().sort(function (p, q) { return q.w - p.w; })
        .map(function (l) { return "#" + (l.a === n ? l.b : l.a).id; });
      readout.textContent = "#" + n.id + " · " + n.count + (n.count === 1 ? " post" : " posts") +
        (friends.length ? " · with " + friends.slice(0, 5).join(" ") + (friends.length > 5 ? " +" + (friends.length - 5) : "")
                        : " · on its own");
    }

    nodes.forEach(function (n) {
      n.a.addEventListener("mouseenter", function () { if (!dragged) light(n); });
      n.a.addEventListener("mouseleave", function () { if (!dragged) light(null); });
      n.a.addEventListener("focus", function () { light(n); });
      n.a.addEventListener("blur", function () { light(null); });
      n.a.addEventListener("keydown", function (e) { if (e.key === "Escape") { n.a.blur(); light(null); } });
    });

    // The plain list below lights up the graph too.
    var hrefs = {};
    nodes.forEach(function (n) { hrefs[n.href] = n; });
    document.querySelectorAll(".tag-cloud a.tag").forEach(function (a) {
      var n = hrefs[a.getAttribute("href")];
      if (!n) return;
      var on = function () { light(n); }, off = function () { light(null); };
      a.addEventListener("mouseenter", on); a.addEventListener("mouseleave", off);
      a.addEventListener("focus", on); a.addEventListener("blur", off);
    });

    // ---- drag --------------------------------------------------------------
    var start = null, moved = false;
    function point(e) {
      var box = svg.getBoundingClientRect();
      return { x: (e.clientX - box.left) * W / box.width, y: (e.clientY - box.top) * H / box.height };
    }
    nodes.forEach(function (n) {
      n.a.addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return;
        start = point(e); moved = false; dragged = n;
        n.a.setPointerCapture(e.pointerId);
        figure.classList.add("is-dragging");
        light(n);
      });
      n.a.addEventListener("pointermove", function (e) {
        if (dragged !== n) return;
        var p = point(e);
        if (!moved && Math.abs(p.x - start.x) + Math.abs(p.y - start.y) < 4) return;
        moved = true;
        n.pinned = true;
        n.a.classList.add("is-pinned");
        n.x = p.x; n.y = p.y;
        heat(0.3);
        if (still) { tick(); render(); }
      });
      var end = function () {
        if (dragged !== n) return;
        dragged = null;
        figure.classList.remove("is-dragging");
        heat(0.1);
      };
      n.a.addEventListener("pointerup", end);
      n.a.addEventListener("pointercancel", end);
      n.a.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } });
      n.a.addEventListener("dblclick", function (e) {
        if (!n.pinned) return;
        e.preventDefault();
        n.pinned = false;
        n.a.classList.remove("is-pinned");
        heat(0.35);
      });
      n.a.addEventListener("dragstart", function (e) { e.preventDefault(); });
    });

    // ---- resize ------------------------------------------------------------
    var lastW = W, timer = 0;
    window.addEventListener("resize", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (Math.abs(figure.clientWidth - lastW) < 8) return;
        var oldW = W, oldH = H;
        size(); lastW = W;
        nodes.forEach(function (n) { n.x *= W / oldW; n.y *= H / oldH; });
        heat(0.5);
      }, 120);
    });
  }
})();
