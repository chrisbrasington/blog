/* A small copy of the status TV's service diagram, from homepage-custom/proxy/tv (index.html, shared.js,
   shared.css). Simulated: the states come from the markup, nothing is fetched from Uptime Kuma.

   In a post:
     <div class="board">
     <div class="board-node" data-side="left" data-icon="kiosk" data-name="Kiosks" data-fleet="Lobby: o o o s s!; Inside: o o!"></div>
     <div class="board-hub" data-name="Production API"></div>
     <div class="board-node" data-side="right" data-icon="redis" data-name="Redis" data-kind="Cache" data-state="down" data-detail="Down since 10:14 AM (6 min)"></div>
     <div class="board-frame" data-side="left" data-name="Web app" data-host="P1v3, 2 instances">
       <div class="board-node" data-icon="ticket" data-name="etickets" data-kind="Website" data-uptime="99.9%"></div>
     </div>
     </div>
     <script src="/assets/board/board.js" defer></script>   (it loads board.css next to it)

   board-node
     data-side    left (calls the hub) or right (the hub calls it). Inside a frame, the frame's side.
     data-icon    kiosk ticket ball page school phone card redis lock seat api database sign server
     data-state   up (default), retrying (a check failed, Kuma is trying again), down, cert, idle
     data-uptime  shown after the kind while up, e.g. 99.9%
     data-detail  second line: "Down since ...", "Certificate expires in 9 days"
     data-fleet   one dot per machine, groups split by ";". o round, s square (digital), add ! for offline.
   board-hub      the server rack in the middle; data-name (default "Production API"), data-kind
                  (optional second line), data-state
   board-frame    services drawn together; data-name, data-host (plan tier and instances), data-host-problem
   board          a snippet of the board: only the columns used, no headline. data-head adds the headline
                  bar, worked out from the states; data-headline sets its text; data-clock adds a time. */
(function () {
  "use strict";

  const me = document.currentScript;
  if (me && me.src) {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = me.src.replace(/\.js(\?.*)?$/, ".css");
    document.head.appendChild(css);
  }
  const MOTION = !(typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ── Pictures (64x64). b = body in status color, d/l = cut-outs, k = stroke in status color
  const browser = inside =>
    '<rect class="b" x="2" y="8" width="60" height="48" rx="3"/><rect class="d" x="6" y="19" width="52" height="33"/>' +
    '<circle class="d" cx="9" cy="13.500" r="2"/><circle class="d" cx="16" cy="13.500" r="2"/><circle class="d" cx="23" cy="13.500" r="2"/>' + inside;
  const ART = {
    kiosk:    '<rect class="b" x="15" y="3" width="34" height="42" rx="3"/><rect class="d" x="19" y="7" width="26" height="28"/><rect class="d" x="26" y="38.500" width="12" height="3"/><path class="b" d="M28 45h8v10h12v6H16v-6h12z"/>',
    ticket:   browser('<path class="b" d="M17 27h30v5a4 4 0 0 0 0 8v5H17v-5a4 4 0 0 0 0-8z"/><path class="l" d="M37 30v1M37 35.500v1M37 41v1"/>'),
    ball:     browser('<circle class="b" cx="32" cy="35.500" r="12.500"/><path class="l" d="M18 35.500h28"/><circle class="d" cx="32" cy="35.500" r="5"/><circle class="b" cx="32" cy="35.500" r="2.300"/>'),
    page:     browser('<path class="k" d="M14 28h36M14 36h36M14 44h20"/>'),
    school:   browser('<path class="b" d="M32 24L14 32l18 8 18-8z"/><path class="b" d="M22 38v6c5 4 15 4 20 0v-6l-10 4.500z"/>'),
    phone:    '<rect class="b" x="17" y="2" width="30" height="60" rx="5"/><rect class="d" x="21" y="9" width="22" height="43"/><rect class="b" x="24" y="14" width="16" height="11" rx="1.500"/><path class="k" d="M25 32h14M25 39h9"/><circle class="d" cx="32" cy="57" r="2"/>',
    card:     '<rect class="b" x="3" y="12" width="58" height="40" rx="4"/><rect class="d" x="3" y="21" width="58" height="8"/><path class="l" d="M10 42h14M46 42h7"/>',
    redis:    '<path class="b" d="M32 4l29 11-29 11L3 15z"/><path class="b" d="M3 21l29 11 29-11v9L32 41 3 30z"/><path class="b" d="M3 36l29 11 29-11v9L32 56 3 45z"/>',
    lock:     '<path class="k" style="stroke-width:6" d="M20 30V19a12 12 0 0 1 24 0v11"/><rect class="b" x="11" y="28" width="42" height="33" rx="4"/><circle class="d" cx="32" cy="41" r="4.500"/><path class="d" d="M30 43h4l1.500 10h-7z"/>',
    seat:     '<path class="b" d="M18 6a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v26H18z"/><path class="b" d="M7 24h8v12h34V24h8v26H7z"/><path class="b" d="M12 53h7v9h-7zM45 53h7v9h-7z"/>',
    api:      '<path class="b" d="M17 5h30l15 27-15 27H17L2 32z"/><path class="l" d="M28 20c-5 0-4 3-4 6s-1 6-4 6c3 0 4 3 4 6s-1 6 4 6M36 20c5 0 4 3 4 6s1 6 4 6c-3 0-4 3-4 6s1 6-4 6"/>',
    database: '<path class="b" d="M6 12v40c0 5.500 11.600 10 26 10s26-4.500 26-10V12z"/><ellipse class="b" cx="32" cy="12" rx="26" ry="10"/><path class="l" d="M6 13c0 5.500 11.600 10 26 10s26-4.500 26-10M6 27c0 5.500 11.600 10 26 10s26-4.500 26-10M6 41c0 5.500 11.600 10 26 10s26-4.500 26-10"/>',
    sign:     '<rect class="b" x="2" y="8" width="60" height="38" rx="3"/><rect class="d" x="6" y="12" width="52" height="30"/><path class="b" d="M28 46h8v7h10v5H18v-5h10z"/><path class="k" d="M14 21h22M14 28h34M14 35h16"/>',
    server:   '<rect class="b" x="5" y="7" width="54" height="22" rx="3"/><rect class="b" x="5" y="35" width="54" height="22" rx="3"/><path class="l" d="M13 18h.1M20 18h.1M32 18h18M13 46h.1M20 46h.1M32 46h18"/>'
  };
  const CLASS = { up: "up", retrying: "warn", down: "down", cert: "warn", idle: "idle" };
  const SVG = "http://www.w3.org/2000/svg";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const svgEl = (tag, attrs) => {
    const node = document.createElementNS(SVG, tag);
    Object.keys(attrs).forEach(k => node.setAttribute(k, attrs[k]));
    return node;
  };

  // "Lobby: o o s s!; Inside: o o!" -> [{ name, dots: ["round up", ...] }]
  const parseFleet = text => (text || "").split(";").map(part => part.trim()).filter(Boolean).map(part => {
    const at = part.indexOf(":");
    const name = at < 0 ? "" : part.slice(0, at).trim();
    const dots = (at < 0 ? part : part.slice(at + 1)).trim().split(/\s+/).filter(Boolean)
      .map(t => (t[0] === "s" ? "digital " : "round ") + (t.indexOf("!") > 0 ? "warn" : "up"));
    return { name, dots };
  });

  function readNode(spot, side) {
    const d = spot.dataset, state = CLASS[d.state] ? d.state : "up";
    return { side: d.side || side || "right", icon: ART[d.icon] ? d.icon : "server", name: d.name || "", kind: d.kind || "",
             state, cls: CLASS[state], out: state === "down", uptime: d.uptime || "", detail: d.detail || "", fleet: parseFleet(d.fleet) };
  }

  // Up: "Website 99.9%". Retrying: "Website Retrying". Down: the red label says since when.
  function drawNode(n) {
    const box = el("div", "node " + n.side + " " + n.cls + (n.out ? " out" : ""));
    const art = el("div", "art");
    art.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true">' + ART[n.icon] + "</svg>";
    const label = el("div", "label");
    label.appendChild(el("div", "title", n.name));
    if (n.fleet.length && !n.out) {
      n.fleet.forEach(group => {
        const row = el("div", "sub dots", group.name);
        group.dots.forEach(cls => row.appendChild(el("i", cls)));
        label.appendChild(row);
      });
    } else if (n.out) {
      label.appendChild(el("div", "sub", n.detail || "Down"));
    } else {
      const note = n.state === "retrying" ? "Retrying" : n.state === "idle" ? "No data" : n.uptime;
      const line = el("div", "sub", n.kind);
      if (note) line.appendChild(line.textContent ? el("b", "", note) : document.createTextNode(note));
      if (line.textContent) label.appendChild(line);
      if (n.detail) label.appendChild(el("div", "sub alert", n.detail));
    }
    box.appendChild(art);
    box.appendChild(label);
    n.art = art;
    return box;
  }

  // The server rack in the middle: units with lights, the name plate halfway down
  function drawHub(hub, units) {
    const rack = el("div", "hub " + hub.cls);
    const unit = () => {
      const u = el("div", "unit");
      u.appendChild(el("div", "led"));
      u.appendChild(el("div", "led"));
      u.appendChild(el("div", "vent"));
      return u;
    };
    const plate = el("div", "plate");
    plate.appendChild(el("div", "title", hub.name));
    const sub = hub.out ? hub.detail || "Down" : hub.kind;
    if (sub) plate.appendChild(el("div", "sub", sub));
    for (let i = 0; i < units; i++) {
      if (i === units >> 1) rack.appendChild(plate);
      rack.appendChild(unit());
    }
    return rack;
  }

  // From headlineFor() in shared.js, for production services only
  function headline(nodes) {
    const out = nodes.filter(n => n.out), retrying = nodes.filter(n => n.state === "retrying");
    const box = el("div", "headline");
    if (out.length === 1) box.textContent = out[0].name + " is down";
    else if (out.length) box.textContent = out.length + " production services down";
    else box.textContent = "All services up";
    if (!out.length && retrying.length) {
      box.textContent += ", ";
      box.appendChild(el("span", "retrying", (retrying.length > 2 ? retrying.length + " services" : retrying.map(n => n.name).join(", ")) + " retrying"));
    }
    return box;
  }

  function build(board) {
    const nodes = [], sides = { left: el("div", "col left"), right: el("div", "col right") };
    let hub = null;
    Array.from(board.children).forEach(child => {
      if (child.classList.contains("board-hub")) {
        hub = readNode(child, "middle");
        hub.name = child.dataset.name || "Production API";
        return;
      }
      if (child.classList.contains("board-frame")) {
        const side = child.dataset.side === "left" ? "left" : "right";
        const frame = el("div", "frame " + side);
        frame.appendChild(el("div", "frame-name", child.dataset.name || ""));
        Array.from(child.querySelectorAll(".board-node")).forEach(spot => {
          const n = readNode(spot, side);
          n.side = side; n.frame = frame;
          frame.appendChild(drawNode(n));
          nodes.push(n);
        });
        if (child.dataset.hostProblem) frame.appendChild(el("div", "frame-note alert", child.dataset.hostProblem));
        if (child.dataset.host) frame.appendChild(el("div", "frame-note", child.dataset.host));
        sides[side].appendChild(frame);
        return;
      }
      if (child.classList.contains("board-node")) {
        const n = readNode(child);
        if (n.side !== "left") n.side = "right";
        sides[n.side].appendChild(drawNode(n));
        nodes.push(n);
      }
    });
    hub = hub || readNode(el("div"), "middle");
    hub.name = hub.name || "Production API";

    // A snippet by default; data-head adds the TV's headline bar
    const inner = el("div", "board-in");
    const said = board.dataset.headline ? el("div", "headline", board.dataset.headline) : headline([hub].concat(nodes));
    if ("head" in board.dataset || board.dataset.headline || board.dataset.clock) {
      const head = el("div", "head");
      head.appendChild(said);
      if (board.dataset.clock) head.appendChild(el("div", "clock", board.dataset.clock));
      inner.appendChild(head);
      board.classList.toggle("is-down", nodes.concat(hub).some(n => n.out));
    }

    // Only the columns that have something in them
    const diagram = el("div", "diagram");
    const lines = svgEl("svg", { class: "lines", "aria-hidden": "true" });
    const rows = Math.max(sides.left.childElementCount, sides.right.childElementCount, 1);
    const rack = drawHub(hub, rows + 1);
    const used = [sides.left, rack, sides.right].filter(c => c === rack || c.childElementCount);
    diagram.style.gridTemplateColumns = used.map(c => c === rack ? "var(--hub)" : "minmax(0, 1fr)").join(" ");
    diagram.append(lines, ...used);
    board.classList.toggle("one-side", used.length < 3);
    inner.appendChild(diagram);
    board.replaceChildren(inner);
    if (!board.getAttribute("aria-label")) {
      board.setAttribute("role", "img");
      board.setAttribute("aria-label", "Simulated status: " + said.textContent);
    }

    // Lines from each service to the rack. Down: dashed, red, crossed out. Up: a dot runs along it.
    function drawLines() {
      lines.replaceChildren();
      const o = diagram.getBoundingClientRect(), r = rack.getBoundingClientRect();
      const em = parseFloat(getComputedStyle(diagram).fontSize);
      nodes.forEach((n, i) => {
        const a = n.art.getBoundingClientRect(), edge = (n.frame || n.art).getBoundingClientRect();
        const y = Math.max(r.top + em, Math.min(r.bottom - em, (a.top + a.bottom) / 2)) - o.top;
        const fromArt = n.side === "left" ? edge.right - o.left : edge.left - o.left;
        const atHub = n.side === "left" ? r.left - o.left : r.right - o.left;
        const artY = (a.top + a.bottom) / 2 - o.top;
        const g = svgEl("g", { class: n.state === "cert" ? "up" : n.cls + (n.out ? " cut" : "") });
        const mid = (fromArt + atHub) / 2;
        g.appendChild(svgEl("path", { d: "M" + fromArt + " " + artY + "C" + mid + " " + artY + " " + mid + " " + y + " " + atHub + " " + y }));
        if (n.out) {
          const s = 0.3 * em, my = (artY + y) / 2;
          g.appendChild(svgEl("circle", { class: "gap", cx: mid, cy: my, r: s * 1.6 }));
          g.appendChild(svgEl("path", { class: "cross", d: "M" + (mid - s) + " " + (my - s) + "l" + 2 * s + " " + 2 * s + "M" + (mid + s) + " " + (my - s) + "l" + -2 * s + " " + 2 * s }));
        } else if (MOTION) {
          // Outward from the rack, about three text heights a second
          const dot = svgEl("circle", { class: "dot", r: 0.14 * em, cx: atHub, cy: y });
          const secs = Math.max(1.2, Math.abs(fromArt - atHub) / (3 * em));
          dot.appendChild(svgEl("animateMotion", { dur: secs + "s", repeatCount: "indefinite", begin: -(i * 0.7) + "s",
            path: "M0 0C" + (mid - atHub) + " 0 " + (mid - atHub) + " " + (artY - y) + " " + (fromArt - atHub) + " " + (artY - y) }));
          g.appendChild(dot);
        }
        lines.appendChild(g);
      });
    }
    drawLines();
    if ("ResizeObserver" in window) new ResizeObserver(drawLines).observe(diagram);
    if (document.fonts) document.fonts.ready.then(drawLines);
  }

  // A plain status page, the usual way: each monitor with its uptime and a row of recent checks.
  //   <div class="checks" data-names="Production API, Redis, Stripe" data-beats="32"></div>
  // A name ending in ! had an upgrade with downtime: a retry, then a few failed checks, then back up.
  function buildChecks(box) {
    const count = Math.max(8, Math.min(60, Number(box.dataset.beats) || 32));
    const list = el("div", "checks-in");
    (box.dataset.names || "").split(",").map(n => n.trim()).filter(Boolean).forEach((name, row) => {
      const blip = name.endsWith("!"), line = el("div", "check");
      line.appendChild(el("span", "uptime", blip ? "98.7%" : "100%"));
      line.appendChild(el("span", "name", blip ? name.slice(0, -1).trim() : name));
      const beats = el("span", "beats");
      const gap = i => blip && i >= count - 11 && i <= count - 7 ? (i === count - 11 ? "warn" : "down") : "";
      for (let i = 0; i < count; i++) beats.appendChild(el("i", gap(i)));
      line.appendChild(beats);
      list.appendChild(line);
    });
    box.replaceChildren(list);
    if (!box.getAttribute("aria-label")) {
      box.setAttribute("role", "img");
      box.setAttribute("aria-label", "A status page: each service with a row of green checks");
    }
  }

  function start() {
    document.querySelectorAll(".board").forEach(build);
    document.querySelectorAll(".checks").forEach(buildChecks);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
