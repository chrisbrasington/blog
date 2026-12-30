/* Tag graph on /tags/: every tag is a dot, sized by its post count and brighter the more
   recently it was used. A line joins two tags that appear on the same post (thicker =
   more shared posts). Hover or focus a dot, or a tag in the list below, to light up its
   neighbours. Drag dots around to pin; drag background to rotate in 3D; scroll to zoom;
   click (or Enter) opens the tag page.
   Data comes from engine/pages.py:tag_graph_json. No library: a small 3D force layout.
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
      var node = {
        id: n.id, count: n.count, href: n.href, last: Date.parse(n.last),
        i: i, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
        rise: 0, links: [], near: {}, pinned: false
      };
      node.r = 2.8 + 2.8 * Math.sqrt(n.count);
      byId[n.id] = node;
      return node;
    });
    var links = data.links.map(function (l) {
      var link = { a: byId[l.source], b: byId[l.target], w: l.weight };
      link.a.links.push(link); link.b.links.push(link);
      link.a.near[link.b.id] = link.b.near[link.a.id] = true;
      return link;
    });

    var lasts = nodes.map(function (n) { return n.last; });
    var oldest = Math.min.apply(null, lasts), newest = Math.max.apply(null, lasts);
    nodes.forEach(function (n) {
      n.fresh = newest > oldest ? (n.last - oldest) / (newest - oldest) : 1;
    });

    // ---- build SVG ---------------------------------------------------------
    var gLinks = el("g", { "class": "tg-links" }, svg);
    var gNodes = el("g", { "class": "tg-nodes" }, svg);

    links.forEach(function (l) {
      l.line = el("line", { "class": "tg-link", "stroke-width": (0.75 + 0.85 * l.w).toFixed(2) }, gLinks);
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

    // ---- viewport ----------------------------------------------------------
    var W = 0, H = 0, Rx = 0, Ry = 0, R = 0;
    function size() {
      W = Math.max(280, figure.clientWidth);
      H = W < 520 ? Math.round(W * 1.45) : Math.round(Math.min(580, Math.max(400, W * 0.64)));
      // Leave margin for labels (~55px horizontal, ~36px vertical) so outer nodes never clip
      Rx = Math.max(90, (W - 110) * 0.44);
      Ry = Math.max(90, (H - 72) * 0.44);
      R = Math.min(Rx, Ry);
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.setAttribute("height", H);
    }
    size();

    // Seed on an ellipsoid matched to the viewport aspect ratio
    var maxC = Math.max.apply(null, nodes.map(function (m) { return m.count; })) || 1;
    function seed3D() {
      var sorted = nodes.slice().sort(function (p, q) { return q.count - p.count || (p.id < q.id ? -1 : 1); });
      var N = sorted.length;
      sorted.forEach(function (n, k) {
        var shell = (0.22 + 0.72 * Math.sqrt((k + 0.5) / N)) * (0.85 + Math.random() * 0.25);
        var phi = Math.acos(1 - 2 * ((k + 0.5) / N));
        var theta = Math.PI * (1 + Math.sqrt(5)) * k + (Math.random() - 0.5) * 0.4;
        n.x = Rx * shell * Math.sin(phi) * Math.cos(theta);
        n.y = Ry * shell * Math.sin(phi) * Math.sin(theta);
        n.z = R * shell * Math.cos(phi);
        n.vx = n.vy = n.vz = 0;
        n.riseDelay = (1 - Math.sqrt(n.count / maxC)) * 0.35 + Math.random() * 0.25;
      });
    }
    seed3D();

    // ---- 3D physics & camera state -----------------------------------------
    var alpha = 1, dragged = null, hovered = null;
    var rotY = 0.35, rotX = -0.22, zoom = 0.86;
    var velRotY = still ? 0 : 0.0022, velRotX = 0;
    var orbiting = false, orbitStart = null, orbitRotStart = null;

    function tick() {
      var i, j, p, q, dx, dy, dz, d2, d, f;
      var spread = (Rx * Ry * R) / nodes.length * 0.34;

      for (i = 0; i < nodes.length; i++) {
        p = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          q = nodes[j];
          dx = q.x - p.x; dy = q.y - p.y; dz = q.z - p.z;
          d2 = Math.max(420, dx * dx + dy * dy + dz * dz);
          d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.01;
          f = Math.min(14, spread * alpha / d2);
          var fx = dx / d * f, fy = dy / d * f, fz = dz / d * f;
          p.vx -= fx; p.vy -= fy; p.vz -= fz;
          q.vx += fx; q.vy += fy; q.vz += fz;

          // 3D elastic bubble-on-bubble bounce during active motion
          var minDist = (p.r + q.r) * 1.9 + 14;
          if (d < minDist && alpha > 0.03) {
            var overlap = (minDist - d) / minDist;
            var bounce = overlap * 1.9 * Math.min(1, alpha * 2.2);
            var nx = dx / d, ny = dy / d, nz = dz / d;
            p.vx -= nx * bounce; p.vy -= ny * bounce; p.vz -= nz * bounce;
            q.vx += nx * bounce; q.vy += ny * bounce; q.vz += nz * bounce;
          }
        }
        // Ellipsoidal centering gravity matched to viewport width/height
        p.vx += -p.x * (0.009 * (R / Rx)) * alpha;
        p.vy += -p.y * (0.012 * (R / Ry)) * alpha;
        p.vz += -p.z * 0.009 * alpha;
      }

      links.forEach(function (l) {
        dx = l.b.x - l.a.x; dy = l.b.y - l.a.y; dz = l.b.z - l.a.z;
        d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.01;
        var rest = 36 + (l.a.r + l.b.r) * 1.4 + Math.min(26, (l.a.links.length + l.b.links.length) * 1.2);
        f = (d - rest) / d * 0.45 * alpha * Math.min(l.w, 3) / Math.min(l.a.links.length, l.b.links.length);
        dx *= f; dy *= f; dz *= f;
        l.a.vx += dx; l.a.vy += dy; l.a.vz += dz;
        l.b.vx -= dx; l.b.vy -= dy; l.b.vz -= dz;
      });

      var damp = alpha > 0.12 ? 0.58 : 0.44;
      nodes.forEach(function (n) {
        if (n === dragged || n.pinned) { n.vx = n.vy = n.vz = 0; return; }
        n.vx = Math.max(-8, Math.min(8, n.vx * damp));
        n.vy = Math.max(-8, Math.min(8, n.vy * damp));
        n.vz = Math.max(-8, Math.min(8, n.vz * damp));
        n.x += n.vx; n.y += n.vy; n.z += n.vz;

        // Soft ellipsoidal boundary containment so nodes stay inside the visible frame
        var norm = Math.sqrt(
          (n.x * n.x) / (Rx * Rx) +
          (n.y * n.y) / (Ry * Ry) +
          (n.z * n.z) / (R * R)
        );
        if (norm > 1.02) {
          var pull = 1.02 / norm;
          n.x *= pull; n.y *= pull; n.z *= pull;
        }
      });

      alpha *= 0.99;
    }

    // Rotate 3D point by rotY then rotX, then project through perspective camera
    function projectPoint(x, y, z, rise) {
      var cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      var x1 = x * cosY - z * sinY;
      var z1 = z * cosY + x * sinY;

      var cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      var y2 = y * cosX - z1 * sinX;
      var z2 = z1 * cosX + y * sinX;

      var depthOffset = (1 - rise) * (R * 1.3);
      var zCam = z2 + depthOffset;
      var focal = Math.max(460, R * 2.8);
      var scale = (focal / Math.max(180, focal + zCam)) * zoom;
      return {
        sx: W / 2 + x1 * scale,
        sy: H / 2 + y2 * scale,
        z: zCam,
        scale: scale
      };
    }

    function screenDeltaToWorld(dx, dy, scale) {
      var wx = dx / scale, wy = dy / scale, wz = 0;
      var cosX = Math.cos(-rotX), sinX = Math.sin(-rotX);
      var y1 = wy * cosX - wz * sinX;
      var z1 = wz * cosX + wy * sinX;

      var cosY = Math.cos(-rotY), sinY = Math.sin(-rotY);
      var x2 = wx * cosY - z1 * sinY;
      var z2 = z1 * cosY + wx * sinY;
      return { x: x2, y: y1, z: z2 };
    }

    var rising = !still;
    function render() {
      var proj = {};
      nodes.forEach(function (n) {
        proj[n.id] = projectPoint(n.x, n.y, n.z, n.rise);
      });

      // Depth-sort nodes back-to-front so closer circles cleanly overlap distant ones
      var sortedByDepth = nodes.slice().sort(function (a, b) {
        return proj[b.id].z - proj[a.id].z;
      });
      sortedByDepth.forEach(function (n) {
        gNodes.appendChild(n.a);
        var p = proj[n.id];
        var depthNorm = Math.max(0.28, Math.min(1, 0.74 - (p.z / (R * 2.2)) * 0.44));
        var vis = rising ? Math.min(1, n.rise * 1.15) * depthNorm : depthNorm;
        n.a.setAttribute("transform", "translate(" + p.sx.toFixed(1) + " " + p.sy.toFixed(1) + ") scale(" + p.scale.toFixed(3) + ")");
        n.a.style.opacity = hovered ? "" : vis.toFixed(2);
      });

      links.forEach(function (l) {
        var pa = proj[l.a.id], pb = proj[l.b.id];
        l.line.setAttribute("x1", pa.sx.toFixed(1)); l.line.setAttribute("y1", pa.sy.toFixed(1));
        l.line.setAttribute("x2", pb.sx.toFixed(1)); l.line.setAttribute("y2", pb.sy.toFixed(1));
        var avgZ = (pa.z + pb.z) * 0.5;
        var depthFade = Math.max(0.14, Math.min(1, 0.75 - (avgZ / (R * 2.0)) * 0.48));
        var riseFade = rising ? Math.pow(Math.min(l.a.rise, l.b.rise), 1.5) : 1;
        l.line.style.opacity = hovered ? "" : (depthFade * riseFade).toFixed(2);
      });
    }

    // ---- continuous animation loop (physics + 3D orbit + rise) -------------
    var t0 = performance.now();
    if (still) {
      while (alpha > 0.02) tick();
      nodes.forEach(function (n) { n.rise = 1; });
      render();
    } else {
      while (alpha > 0.52) tick();
      nodes.forEach(function (n) {
        n.vx += (Math.random() - 0.5) * 5;
        n.vy += (Math.random() - 0.5) * 5;
        n.vz += (Math.random() - 0.5) * 5;
      });
    }

    function frameLoop(now) {
      if (rising) {
        var elapsed = (now - t0) / 1000;
        var allUp = true;
        nodes.forEach(function (n) {
          var p = Math.max(0, Math.min(1, (elapsed - n.riseDelay) / 1.0));
          n.rise = (1 - Math.pow(1 - p, 3)) + Math.sin(p * Math.PI) * 0.04;
          if (p < 1) allUp = false;
        });
        if (allUp) {
          rising = false;
          nodes.forEach(function (n) { n.rise = 1; });
        }
      }

      if (alpha > 0.02 || dragged) tick();

      if (!orbiting && !dragged) {
        rotY += velRotY;
        rotX += velRotX;
        var baseDrift = hovered ? 0 : 0.0022;
        velRotY = velRotY * 0.94 + baseDrift * 0.06;
        velRotX *= 0.92;
        rotX = Math.max(-1.25, Math.min(1.25, rotX));
      }

      render();
      if (!still) requestAnimationFrame(frameLoop);
    }
    if (!still) requestAnimationFrame(frameLoop);

    function heat(to) {
      alpha = Math.max(alpha, to);
      if (still && !dragged) {
        while (alpha > 0.02) tick();
        render();
      }
    }

    // ---- highlight ---------------------------------------------------------
    function light(n) {
      hovered = n;
      figure.classList.toggle("is-lit", !!n);
      nodes.forEach(function (m) {
        m.a.classList.toggle("is-on", !!n && (m === n || !!n.near[m.id]));
        m.a.classList.toggle("is-focus", m === n);
        if (n) m.a.style.opacity = "";
      });
      links.forEach(function (l) {
        var on = !!n && (l.a === n || l.b === n);
        l.line.classList.toggle("is-on", on);
        if (n) l.line.style.opacity = "";
        if (on && !dragged) {
          var other = l.a === n ? l.b : l.a;
          if (!other.pinned) {
            var dx = other.x - n.x, dy = other.y - n.y, dz = other.z - n.z;
            var dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
            other.vx += (dx / dist) * 1.2;
            other.vy += (dy / dist) * 1.2;
            other.vz += (dz / dist) * 1.2;
          }
        }
      });
      if (n && !dragged) heat(0.08);
      if (!n) { readout.textContent = idle; return; }
      var friends = n.links.slice().sort(function (p, q) { return q.w - p.w; })
        .map(function (l) { return "#" + (l.a === n ? l.b : l.a).id; });
      readout.textContent = "#" + n.id + " · " + n.count + (n.count === 1 ? " post" : " posts") +
        (friends.length ? " · with " + friends.slice(0, 5).join(" ") + (friends.length > 5 ? " +" + (friends.length - 5) : "")
                        : " · on its own");
    }

    nodes.forEach(function (n) {
      n.a.addEventListener("mouseenter", function () { if (!dragged && !orbiting) light(n); });
      n.a.addEventListener("mouseleave", function () { if (!dragged) light(null); });
      n.a.addEventListener("focus", function () { light(n); });
      n.a.addEventListener("blur", function () { light(null); });
      n.a.addEventListener("keydown", function (e) { if (e.key === "Escape") { n.a.blur(); light(null); } });
    });

    var hrefs = {};
    nodes.forEach(function (n) { hrefs[n.href] = n; });
    document.querySelectorAll(".tag-cloud a.tag").forEach(function (a) {
      var n = hrefs[a.getAttribute("href")];
      if (!n) return;
      var on = function () { light(n); }, off = function () { light(null); };
      a.addEventListener("mouseenter", on); a.addEventListener("mouseleave", off);
      a.addEventListener("focus", on); a.addEventListener("blur", off);
    });

    // ---- drag nodes (in 3D view plane) + drag empty canvas to orbit 3D -----
    var start = null, lastPt = null, moved = false, dragScale = 1;
    function point(e) {
      var box = svg.getBoundingClientRect();
      return { x: (e.clientX - box.left) * W / box.width, y: (e.clientY - box.top) * H / box.height };
    }

    nodes.forEach(function (n) {
      n.a.addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        start = lastPt = point(e); moved = false; dragged = n;
        dragScale = projectPoint(n.x, n.y, n.z, n.rise).scale;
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
        var delta = screenDeltaToWorld(p.x - lastPt.x, p.y - lastPt.y, dragScale);
        n.x += delta.x; n.y += delta.y; n.z += delta.z;
        lastPt = p;
        heat(0.25);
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

    // Background drag -> 3D orbital rotation with momentum
    svg.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || dragged) return;
      orbiting = true;
      orbitStart = point(e);
      orbitRotStart = { y: rotY, x: rotX };
      velRotY = velRotX = 0;
      svg.setPointerCapture(e.pointerId);
      figure.classList.add("is-dragging");
    });
    svg.addEventListener("pointermove", function (e) {
      if (!orbiting) return;
      var p = point(e);
      var nextY = orbitRotStart.y + (p.x - orbitStart.x) * 0.0065;
      var nextX = Math.max(-1.25, Math.min(1.25, orbitRotStart.x + (p.y - orbitStart.y) * 0.0065));
      velRotY = (nextY - rotY) * 0.5;
      velRotX = (nextX - rotX) * 0.5;
      rotY = nextY;
      rotX = nextX;
      if (still) render();
    });
    var endOrbit = function () {
      if (!orbiting) return;
      orbiting = false;
      figure.classList.remove("is-dragging");
    };
    svg.addEventListener("pointerup", endOrbit);
    svg.addEventListener("pointercancel", endOrbit);

    // Scroll wheel -> zoom in/out smoothly
    svg.addEventListener("wheel", function (e) {
      e.preventDefault();
      var factor = e.deltaY < 0 ? 1.08 : 0.92;
      zoom = Math.max(0.5, Math.min(1.8, zoom * factor));
      if (still) render();
    }, { passive: false });

    // ---- caption controls ([replay] / [unpin] / [fit]) ---------------------
    var caption = figure.querySelector(".tag-graph__caption");
    if (caption && !caption.querySelector(".tag-graph__controls")) {
      var ctrls = document.createElement("span");
      ctrls.className = "tag-graph__controls";
      ctrls.innerHTML = '<button type="button" data-act="fit">[fit]</button> <button type="button" data-act="replay">[replay]</button> <button type="button" data-act="unpin">[unpin]</button>';
      caption.appendChild(ctrls);
      ctrls.addEventListener("click", function (e) {
        var act = e.target && e.target.getAttribute("data-act");
        if (act === "fit") {
          zoom = 0.86;
          rotY = 0.35;
          rotX = -0.22;
          if (still) render();
        } else if (act === "unpin") {
          nodes.forEach(function (n) { n.pinned = false; n.a.classList.remove("is-pinned"); });
          heat(0.45);
        } else if (act === "replay") {
          seed3D();
          zoom = 0.86;
          nodes.forEach(function (n) {
            n.pinned = false; n.rise = 0;
            n.a.classList.remove("is-pinned");
          });
          alpha = 1;
          while (alpha > 0.52) tick();
          nodes.forEach(function (n) {
            n.vx += (Math.random() - 0.5) * 5;
            n.vy += (Math.random() - 0.5) * 5;
            n.vz += (Math.random() - 0.5) * 5;
          });
          t0 = performance.now();
          rising = true;
        }
      });
    }

    // ---- resize ------------------------------------------------------------
    var lastW = W, timer = 0;
    window.addEventListener("resize", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (Math.abs(figure.clientWidth - lastW) < 8) return;
        size(); lastW = W;
        render();
      }, 120);
    });
  }
})();

