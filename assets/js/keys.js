/* Keyboard shortcuts.
   - Post lists: up/down move between posts (focuses the title link, so Enter opens it).
   - Any page: [ and ] follow the page's rel="prev" / rel="next" link (newer/older page of
     the list; older/newer post). Escape goes back to the home page, except when embedded
     in the portfolio, where embed.js hands Escape back to the portfolio instead.
   - Vim keys (the post sidebar's Controls shows these): j/k = down/up (select on lists, scroll elsewhere),
     h/l = [ and ].
   In a post the arrow keys are left alone and scroll as usual. Ignored while typing,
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

  function follow(rel) {
    var link = document.querySelector('a[rel~="' + rel + '"]');
    if (link) window.location.href = link.href;
  }

  function move(links, step) {
    var i = links.indexOf(document.activeElement);
    var next = i < 0 ? (step > 0 ? 0 : links.length - 1) : Math.min(Math.max(i + step, 0), links.length - 1);
    links[next].focus({ preventScroll: true });
    links[next].closest(".post-item").scrollIntoView({ block: "nearest" });
  }

  // Light up the matching key caps on the page (the Controls hints) for a moment.
  var CAPS = { h: "h", j: "j", k: "k", l: "l", "[": "h", "]": "l", ArrowDown: "j", ArrowUp: "k",
               Escape: "esc", Enter: "enter" };
  function flash(key) {
    if (!CAPS[key]) return;
    document.querySelectorAll('kbd[data-key="' + CAPS[key] + '"]').forEach(function (cap) {
      cap.classList.add("is-pressed");
      clearTimeout(cap._flash);
      cap._flash = setTimeout(function () { cap.classList.remove("is-pressed"); }, 150);
    });
  }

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
    if (key === "[" || key === "]") {
      e.preventDefault();
      follow(key === "[" ? "prev" : "next");
      return;
    }
    if (key !== "ArrowDown" && key !== "ArrowUp") return;
    var step = key === "ArrowDown" ? 1 : -1;
    var links = Array.prototype.slice.call(document.querySelectorAll(".post-list .post-item__title a"));
    if (links.length) {
      e.preventDefault();
      move(links, step);
    } else if (key !== e.key) {   // j/k scroll like the arrow keys do
      e.preventDefault();
      window.scrollBy(0, step * SCROLL);
    }
  });
})();
