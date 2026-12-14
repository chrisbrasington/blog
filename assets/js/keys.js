/* Keyboard shortcuts.
   - Post lists: up/down move between posts (focuses the title link, so Enter opens it).
   - Any page: [ and ] follow the page's rel="prev" / rel="next" link (newer/older page of
     the list; older/newer post). Escape goes back to the home page, except when embedded
     in the portfolio, where embed.js hands Escape back to the portfolio instead.
   - Vim keys (the post sidebar's Controls shows these): j/k = down/up (select on lists, scroll elsewhere),
     h/l = [ and ].
   In a post the arrow keys are left alone and scroll as usual (relayed ones scroll like j/k). Ignored while typing,
   with modifier keys, or while a dialog (the lightbox) is open. */
(function () {
  "use strict";

  var VIM = { h: "[", l: "]", j: "ArrowDown", k: "ArrowUp" };
  var SCROLL = 60;   // px per j/k, about one arrow-key step

  function busy(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return true;
    if (document.querySelector("dialog[open]")) return true;
    var el = e.target;
    return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  }

  function relLink(rel) {
    return document.querySelector('a[rel~="' + rel + '"]');
  }

  function follow(rel) {
    var link = relLink(rel);
    if (link) window.location.href = link.href;
  }

  function move(links, step) {
    var i = links.indexOf(document.activeElement);
    var next = i < 0 ? (step > 0 ? 0 : links.length - 1) : Math.min(Math.max(i + step, 0), links.length - 1);
    links[next].focus({ preventScroll: true });
    links[next].closest(".post-item").scrollIntoView({ block: "nearest" });
  }

  // Whether a key has nowhere to go: h/l with no older/newer page, j/k already on the
  // last/first post of a list, or (in a post) already scrolled to the bottom/top.
  function blocked(key) {
    if (key === "[" || key === "]") return !relLink(key === "[" ? "prev" : "next");
    if (key !== "ArrowDown" && key !== "ArrowUp") return false;
    var down = key === "ArrowDown";
    var links = postLinks();
    if (links.length) {
      var i = links.indexOf(document.activeElement);
      return i >= 0 && i === (down ? links.length - 1 : 0);
    }
    var doc = document.documentElement;
    return down ? window.scrollY + window.innerHeight >= doc.scrollHeight - 1 : window.scrollY <= 0;
  }

  // Light up the matching key caps on the page (the Controls hints) for a moment:
  // red instead of the accent when the key has nowhere to go.
  var CAPS = { h: "h", j: "j", k: "k", l: "l", "[": "h", "]": "l", ArrowDown: "j", ArrowUp: "k",
               Escape: "esc", Enter: "enter" };
  function flash(key) {
    if (!CAPS[key]) return;
    var cls = blocked(VIM[key] || key) ? "is-blocked" : "is-pressed";
    document.querySelectorAll('kbd[data-key="' + CAPS[key] + '"]').forEach(function (cap) {
      cap.classList.remove("is-pressed", "is-blocked");
      cap.classList.add(cls);
      clearTimeout(cap._flash);
      cap._flash = setTimeout(function () { cap.classList.remove(cls); }, 150);
    });
  }

  function postLinks() {
    // visible ones only: the search page hides posts that don't match
    return Array.prototype.slice.call(document.querySelectorAll(".post-list .post-item__title a"))
      .filter(function (a) { return a.offsetParent !== null; });
  }

  // One press of a key (h/j/k/l mapped to what they stand for). Returns true if it did something.
  function press(name) {
    var key = VIM[name] || name;
    if (key === "[" || key === "]") {
      follow(key === "[" ? "prev" : "next");
      return true;
    }
    if (key !== "ArrowDown" && key !== "ArrowUp") return false;
    var step = key === "ArrowDown" ? 1 : -1;
    var links = postLinks();
    if (links.length) move(links, step);
    else window.scrollBy(0, step * SCROLL);
    return true;
  }

  // embed.js uses this for keys the portfolio relays when the browser won't focus the frame
  window.blogKeys = { press: function (key) { flash(key); return press(key); } };

  document.addEventListener("keydown", function (e) {
    if (busy(e)) return;
    flash(e.key);
    if (e.key === "Escape") {
      var home = document.querySelector(".wordmark");
      if (window.parent !== window || !home || home.pathname === location.pathname) return;
      e.preventDefault();
      window.location.href = home.href;
      return;
    }
    var key = VIM[e.key] || e.key;
    // a real arrow key in a post (no list) keeps the browser's own scrolling
    if (key === e.key && (key === "ArrowDown" || key === "ArrowUp") && !postLinks().length) return;
    if (press(e.key)) e.preventDefault();
  });
})();
