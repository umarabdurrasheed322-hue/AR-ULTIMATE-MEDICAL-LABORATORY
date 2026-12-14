/* AR Ultimate: tiny motion engine. Reveal on scroll, 3D tilt, pointer parallax, scroll parallax, header state, scroll progress. */
(function () {
  var W = window, D = document, R = D.documentElement;
  if (W.AR_FX) return;
  var reduce = W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = W.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var io = null;
  if (!reduce && "IntersectionObserver" in W) {
    R.classList.add("fx");
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  }
  function init(root) {
    root = root || D;
    root.querySelectorAll("[data-reveal]:not([data-fx])").forEach(function (el) {
      el.setAttribute("data-fx", "1"); if (io) io.observe(el); else el.classList.add("in");
    });
    if (reduce || !fine) return;
    root.querySelectorAll("[data-tilt]:not([data-fxt])").forEach(function (el) {
      el.setAttribute("data-fxt", "1");
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--ry", ((x - 0.5) * 12).toFixed(2) + "deg"); el.style.setProperty("--rx", ((0.5 - y) * 10).toFixed(2) + "deg");
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
      el.addEventListener("pointerleave", function () { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
    root.querySelectorAll("[data-scene]:not([data-fxs])").forEach(function (el) {
      el.setAttribute("data-fxs", "1");
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3)); el.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
      el.addEventListener("pointerleave", function () { el.style.setProperty("--px", "0"); el.style.setProperty("--py", "0"); });
    });
  }
  var tick = false;
  function onScroll() {
    if (tick) return; tick = true;
    requestAnimationFrame(function () {
      tick = false; var y = W.scrollY || R.scrollTop, h = R.scrollHeight - W.innerHeight;
      R.style.setProperty("--p", h > 0 ? Math.min(1, y / h).toFixed(4) : "0");
      var hd = D.querySelector("[data-header]"); if (hd) hd.classList.toggle("scrolled", y > 8);
      if (reduce) return;
      D.querySelectorAll("[data-parallax]").forEach(function (el) {
        var r = el.getBoundingClientRect(); if (r.bottom < -300 || r.top > W.innerHeight + 300) return;
        var v = (r.top + r.height / 2 - W.innerHeight / 2) * parseFloat(el.getAttribute("data-parallax"));
        if (el.classList.contains("par") && el.parentElement) { var lim = el.parentElement.getBoundingClientRect().height * 0.06; v = Math.max(-lim, Math.min(lim, v)); } /* photos never slide past their hidden margin */
        el.style.translate = "0 " + v.toFixed(1) + "px";
      });
    });
  }
  W.AR_FX = { init: init, update: onScroll };
  W.addEventListener("scroll", onScroll, { passive: true }); W.addEventListener("resize", onScroll);
  function go() { init(D); onScroll(); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", go); else go();
})();
