/* Table of contents: keep it open on wide screens and mark the section being read. */
(function () {
  "use strict";
  var toc = document.querySelector(".toc");
  if (!toc) return;

  var wide = window.matchMedia("(min-width: 78rem)");
  function sync() { toc.open = wide.matches; }
  sync();
  wide.addEventListener("change", sync);

  var links = Array.prototype.slice.call(toc.querySelectorAll(".toc__link"));
  var headings = links
    .map(function (a) { return document.getElementById(decodeURIComponent(a.hash.slice(1))); })
    .filter(Boolean);
  if (!headings.length || !("IntersectionObserver" in window)) return;

  function mark(id) {
    links.forEach(function (a) {
      if (a.hash.slice(1) === id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  // The current section is the last heading that has scrolled past the top third.
  function update() {
    var current = headings[0];
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top <= window.innerHeight / 3) current = headings[i];
    }
    mark(current.id);
  }

  var observer = new IntersectionObserver(update, { rootMargin: "0px 0px -66% 0px" });
  headings.forEach(function (h) { observer.observe(h); });
  update();

  // Narrow screens: close the box after picking a section.
  toc.addEventListener("click", function (e) {
    if (e.target.closest(".toc__link") && !wide.matches) toc.open = false;
  });
})();
