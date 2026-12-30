/* Tag graph on /tags/: every tag is a dot, sized by its post count and brighter the more
   recently it was used. A line joins two tags that appear on the same post (thicker =
   more shared posts). Drag anywhere to rotate the 3D cloud; scroll to zoom; hover or
   click a dot to highlight its neighbours; click a selected dot again (or [open]) to
   open the tag page.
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
        rise: 0, links: [], near: {}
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
    var alpha = 1, hovered = null, selected = null;
    var rotY = 0.35, rotX = -0.22, zoom = 0.88;
    var velRotY = still ? 0 : 0.0022, velRotX = 0;
    var orbiting = false, orbitStart = null, orbitLast = null, orbitRotStart = null, orbitMoved = false;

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

          var minDist = (p.r + q.r) * 1.9 + 14;
          if (d < minDist && alpha > 0.03) {
            var overlap = (minDist - d) / minDist;
            var bounce = overlap * 1.9 * Math.min(1, alpha * 2.2);
            var nx = dx / d, ny = dy / d, nz = dz / d;
            p.vx -= nx * bounce; p.vy -= ny * bounce; p.vz -= nz * bounce;
            q.vx += nx * bounce; q.vy += ny * bounce; q.vz += nz * bounce;
          }
        }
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
        n.vx = Math.max(-8, Math.min(8, n.vx * damp));
        n.vy = Math.max(-8, Math.min(8, n.vy * damp));
        n.vz = Math.max(-8, Math.min(8, n.vz * damp));
        n.x += n.vx; n.y += n.vy; n.z += n.vz;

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

    var rising = !still;
    function render() {
      var proj = {};
      nodes.forEach(function (n) {
        proj[n.id] = projectPoint(n.x, n.y, n.z, n.rise);
      });

      var active = hovered || selected;
      var sortedByDepth = nodes.slice().sort(function (a, b) {
        return proj[b.id].z - proj[a.id].z;
      });
      sortedByDepth.forEach(function (n) {
        gNodes.appendChild(n.a);
        var p = proj[n.id];
        // Keep back nodes readable (minimum ~0.58 opacity instead of fading out)
        var depthNorm = Math.max(0.58, Math.min(1, 0.84 - (p.z / (R * 2.4)) * 0.28));
        var vis = rising ? Math.min(1, n.rise * 1.15) * depthNorm : depthNorm;
        n.a.setAttribute("transform", "translate(" + p.sx.toFixed(1) + " " + p.sy.toFixed(1) + ") scale(" + p.scale.toFixed(3) + ")");
        n.a.style.opacity = active ? "" : vis.toFixed(2);
      });

      links.forEach(function (l) {
        var pa = proj[l.a.id], pb = proj[l.b.id];
        l.line.setAttribute("x1", pa.sx.toFixed(1)); l.line.setAttribute("y1", pa.sy.toFixed(1));
        l.line.setAttribute("x2", pb.sx.toFixed(1)); l.line.setAttribute("y2", pb.sy.toFixed(1));
        var avgZ = (pa.z + pb.z) * 0.5;
        var depthFade = Math.max(0.32, Math.min(1, 0.82 - (avgZ / (R * 2.2)) * 0.35));
        var riseFade = rising ? Math.pow(Math.min(l.a.rise, l.b.rise), 1.5) : 1;
        l.line.style.opacity = active ? "" : (depthFade * riseFade).toFixed(2);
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

      if (alpha > 0.02) tick();

      if (!orbiting) {
        rotY += velRotY;
        rotX += velRotX;
        var baseDrift = (hovered || selected) ? 0 : 0.0022;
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
      if (still) {
        while (alpha > 0.02) tick();
        render();
      }
    }

    // ---- caption controls ([open] / [fit] / [replay]) ----------------------
    var openBtn = null;
    var caption = figure.querySelector(".tag-graph__caption");
    if (caption && !caption.querySelector(".tag-graph__controls")) {
      var ctrls = document.createElement("span");
      ctrls.className = "tag-graph__controls";
      ctrls.innerHTML = '<a class="tag-graph__open" hidden>[open]</a> <button type="button" data-act="fit">[fit]</button> <button type="button" data-act="replay">[replay]</button>';
      caption.appendChild(ctrls);
      openBtn = ctrls.querySelector(".tag-graph__open");
      ctrls.addEventListener("click", function (e) {
        var act = e.target && e.target.getAttribute("data-act");
        if (act === "fit") {
          zoom = 0.88;
          rotY = 0.35;
          rotX = -0.22;
          velRotY = still ? 0 : 0.0022;
          velRotX = 0;
          if (still) render();
        } else if (act === "replay") {
          selected = null;
          light(null);
          seed3D();
          zoom = 0.88;
          nodes.forEach(function (n) { n.rise = 0; });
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

    function updateOpenButton(n) {
      if (!openBtn) return;
      if (n) {
        openBtn.href = n.href;
        openBtn.textContent = "[open #" + n.id + "]";
        openBtn.hidden = false;
      } else {
        openBtn.hidden = true;
        openBtn.removeAttribute("href");
      }
    }

    // ---- highlight (hover previews, click locks, second click opens) -------
    function light(n) {
      hovered = n;
      var active = n || selected;
      figure.classList.toggle("is-lit", !!active);
      nodes.forEach(function (m) {
        m.a.classList.toggle("is-on", !!active && (m === active || !!active.near[m.id]));
        m.a.classList.toggle("is-focus", m === active);
        if (active) m.a.style.opacity = "";
      });
      links.forEach(function (l) {
        var on = !!active && (l.a === active || l.b === active);
        l.line.classList.toggle("is-on", on);
        if (active) l.line.style.opacity = "";
        if (on && n && !orbiting) {
          var other = l.a === n ? l.b : l.a;
          var dx = other.x - n.x, dy = other.y - n.y, dz = other.z - n.z;
          var dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
          other.vx += (dx / dist) * 1.1;
          other.vy += (dy / dist) * 1.1;
          other.vz += (dz / dist) * 1.1;
        }
      });
      if (n && !orbiting) heat(0.08);
      updateOpenButton(selected || n);
      if (!active) { readout.textContent = idle; return; }
      var friends = active.links.slice().sort(function (p, q) { return q.w - p.w; })
        .map(function (l) { return "#" + (l.a === active ? l.b : l.a).id; });
      readout.textContent = "#" + active.id + " · " + active.count + (active.count === 1 ? " post" : " posts") +
        (friends.length ? " · with " + friends.slice(0, 5).join(" ") + (friends.length > 5 ? " +" + (friends.length - 5) : "")
                        : " · on its own") +
        (selected === active ? " · click again to open" : "");
    }

    function selectNode(n) {
      selected = n;
      light(null);
      if (still) render();
    }

    nodes.forEach(function (n) {
      n.a.addEventListener("mouseenter", function () { if (!orbiting) light(n); });
      n.a.addEventListener("mouseleave", function () { if (!orbiting) light(null); });
      n.a.addEventListener("focus", function () { light(n); });
      n.a.addEventListener("blur", function () { light(null); });
      n.a.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          selected = null;
          n.a.blur();
          light(null);
        }
      });
      n.a.addEventListener("click", function (e) {
        if (orbitMoved) {
          e.preventDefault();
          return;
        }
        // First click locks highlight; second click on the already-selected tag follows href
        if (selected !== n) {
          e.preventDefault();
          selectNode(n);
        }
      });
      n.a.addEventListener("dragstart", function (e) { e.preventDefault(); });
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

    // ---- drag anywhere (even starting on a node) to orbit 3D smoothly -----
    function point(e) {
      var box = svg.getBoundingClientRect();
      return { x: (e.clientX - box.left) * W / box.width, y: (e.clientY - box.top) * H / box.height };
    }

    svg.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      orbiting = true;
      orbitMoved = false;
      orbitStart = orbitLast = point(e);
      orbitRotStart = { y: rotY, x: rotX };
      velRotY = velRotX = 0;
    });
    window.addEventListener("pointermove", function (e) {
      if (!orbiting) return;
      var p = point(e);
      if (!orbitMoved && Math.abs(p.x - orbitStart.x) + Math.abs(p.y - orbitStart.y) >= 4) {
        orbitMoved = true;
        figure.classList.add("is-dragging");
      }
      if (!orbitMoved) return;
      var nextY = orbitRotStart.y + (p.x - orbitStart.x) * 0.0085;
      var nextX = Math.max(-1.25, Math.min(1.25, orbitRotStart.x + (p.y - orbitStart.y) * 0.0085));
      velRotY = (p.x - orbitLast.x) * 0.0085;
      velRotX = (p.y - orbitLast.y) * 0.0085;
      rotY = nextY;
      rotX = nextX;
      orbitLast = p;
      if (still) render();
    });
    var endOrbit = function (e) {
      if (!orbiting) return;
      var wasDrag = orbitMoved;
      orbiting = false;
      figure.classList.remove("is-dragging");
      // Tap/click on empty SVG background clears locked selection
      if (!wasDrag && selected && e.target === svg) {
        selectNode(null);
      }
      // Reset orbitMoved after click event fires so node click knows whether it was a drag
      setTimeout(function () { orbitMoved = false; }, 0);
    };
    window.addEventListener("pointerup", endOrbit);
    window.addEventListener("pointercancel", endOrbit);

    // Scroll wheel -> zoom in/out smoothly
    svg.addEventListener("wheel", function (e) {
      e.preventDefault();
      var factor = e.deltaY < 0 ? 1.08 : 0.92;
      zoom = Math.max(0.5, Math.min(1.8, zoom * factor));
      if (still) render();
    }, { passive: false });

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

