/* Click a post image on desktop to view it full size. Esc, click or the close button to dismiss.
   Images in the same .pair (or timeline entry) are a group: left/right arrow keys or the prev/next buttons step
   through them. Images inside links are left alone so the link still works. */
(function () {
  "use strict";
  var desktop = window.matchMedia("(min-width: 48rem) and (pointer: fine)");
  var images = document.querySelectorAll(".prose img");
  if (!images.length || typeof HTMLDialogElement !== "function") return;

  function button(cls, text, label) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "lightbox__btn " + cls;
    b.textContent = text;
    b.setAttribute("aria-label", label);
    return b;
  }

  var dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Image preview");
  var full = document.createElement("img");
  full.className = "lightbox__img";
  var close = button("lightbox__close", "close", "Close image preview");
  var prev = button("lightbox__prev", "<", "Previous image");
  var next = button("lightbox__next", ">", "Next image");
  dialog.append(close, prev, full, next);
  document.body.appendChild(dialog);

  var group = [];
  var index = 0;

  // SVGs carry a small intrinsic size; scale them up to fill the screen. Photos stay at most 1:1.
  function fit() {
    var vector = /\.svg(\?|$)/i.test(full.getAttribute("src") || "");
    full.style.width = full.style.height = "";
    if (!vector || !dialog.open || !full.naturalWidth) return;
    var cs = getComputedStyle(dialog);
    var w = dialog.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var h = dialog.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var ratio = full.naturalWidth / full.naturalHeight;
    var width = Math.min(w, h * ratio);
    full.style.width = width + "px";
    full.style.height = width / ratio + "px";
  }

  function show(i) {
    index = (i + group.length) % group.length;
    var img = group[index];
    full.src = img.getAttribute("src");  // src is the largest processed width
    full.alt = img.alt;
    if (full.complete) fit();
  }

  full.addEventListener("load", fit);
  window.addEventListener("resize", fit);

  function step(d) {
    if (group.length > 1) show(index + d);
  }

  prev.addEventListener("click", function (e) { e.stopPropagation(); step(-1); });
  next.addEventListener("click", function (e) { e.stopPropagation(); step(1); });
  dialog.addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("close", function () { full.removeAttribute("src"); });
  dialog.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  });

  images.forEach(function (img) {
    if (img.closest("a")) return;
    img.classList.add("zoomable");
    img.addEventListener("click", function () {
      if (!desktop.matches) return;
      var pair = img.closest(".pair, .tl-media");
      group = pair
        ? Array.prototype.filter.call(pair.querySelectorAll("img"), function (el) { return !el.closest("a"); })
        : [img];
      var multi = group.length > 1;
      prev.hidden = next.hidden = !multi;
      dialog.showModal();
      show(group.indexOf(img));
    });
  });
})();
