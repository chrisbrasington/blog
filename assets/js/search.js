/* Header search: "/" focuses the box, typing lists matching posts in a dropdown
   (up/down + Enter, or click), Enter with nothing picked goes to /search/?q=.
   On /search/ it hides the listed posts that don't match ?q=. Matching: every word
   of the query appears as a whole word in the title, tags, summary or text; title hits first. */
(function () {
  "use strict";

  var form = document.querySelector(".search");
  if (!form) return;
  var input = form.querySelector(".search__input");
  var list = form.querySelector(".search__results");
  var index = null;

  function load() {
    if (!index) index = fetch(form.dataset.index).then(function (r) { return r.json(); });
    return index;
  }

  // whole words, like grep -w: "matt" finds "Matt" and "Matt's", not "matters"
  function wordRe(w) {
    return new RegExp("(?<![\\p{L}\\p{N}_])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{N}_])", "iu");
  }

  function find(posts, query) {
    var words = query.split(/\s+/).filter(Boolean).map(wordRe);
    if (!words.length) return [];
    return posts.map(function (p) {
      var all = [p.t, p.g.join(" "), p.s, p.x].join(" ");
      if (!words.every(function (re) { return re.test(all); })) return null;
      var score = words.filter(function (re) { return re.test(p.t); }).length;
      return { post: p, score: score };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; })
      .map(function (r) { return r.post; });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function links() { return Array.prototype.slice.call(list.querySelectorAll("a[data-post]")); }

  function show(query) {
    if (!query.trim()) { list.hidden = true; return; }
    load().then(function (posts) {
      if (input.value !== query) return;  // typed on since
      var found = find(posts, query);
      list.textContent = "";
      found.forEach(function (p) {
        var a = el("a", "", p.t);
        a.href = p.u;
        a.dataset.post = "";
        a.appendChild(el("span", "search__date", p.d + (p.g.length ? "  #" + p.g.join(" #") : "")));
        var li = el("li");
        li.appendChild(a);
        list.appendChild(li);
      });
      if (!found.length) list.appendChild(el("li", "search__none", "no posts match"));
      list.hidden = false;
    });
  }

  function step(dir) {
    var all = links();
    if (!all.length) return;
    var i = all.findIndex(function (a) { return a.classList.contains("is-active"); });
    if (i >= 0) all[i].classList.remove("is-active");
    i = i < 0 ? (dir > 0 ? 0 : all.length - 1) : (i + dir + all.length) % all.length;
    all[i].classList.add("is-active");
    all[i].scrollIntoView({ block: "nearest" });
  }

  input.addEventListener("input", function () { show(input.value); });
  input.addEventListener("focus", function () { load(); if (input.value) show(input.value); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      step(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      list.hidden = true;
      input.blur();
    }
  });
  form.addEventListener("submit", function (e) {
    var active = list.querySelector("a.is-active");
    if (active) { e.preventDefault(); window.location.href = active.href; }
    else if (!input.value.trim()) e.preventDefault();
  });
  document.addEventListener("click", function (e) {
    if (!form.contains(e.target)) list.hidden = true;
  });

  // "/" anywhere (not while typing) jumps to the box
  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault();
    input.focus();
    input.select();
  });

  // the /search/ page: filter its full list by ?q=
  var page = document.querySelector(".search-page");
  if (!page) return;
  var query = new URLSearchParams(location.search).get("q") || "";
  input.value = query;
  var count = document.querySelector(".search-head__count");
  if (!query.trim()) return;
  document.querySelector(".search-head__q").textContent = query;
  load().then(function (posts) {
    var hits = find(posts, query);
    var order = hits.map(function (p) { return p.u; });
    var items = Array.prototype.slice.call(page.querySelectorAll(".post-item"));
    items.forEach(function (li) {
      var href = li.querySelector(".post-item__title a").getAttribute("href");
      var at = order.indexOf(href);
      li.hidden = at < 0;
    });
    // put them in match order
    order.forEach(function (u) {
      var li = items.find(function (x) { return x.querySelector(".post-item__title a").getAttribute("href") === u; });
      if (li) page.appendChild(li);
    });
    count.textContent = hits.length ? hits.length + (hits.length === 1 ? " match" : " matches") : "no matches";
  });
})();
