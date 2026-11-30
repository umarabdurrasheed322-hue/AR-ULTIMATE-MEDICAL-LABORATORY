/* AR Ultimate: catalogue search + category filter. The page is complete HTML without this script; this only adds filtering. */
(function () {
  var W = window;
  function init(root) {
    var r = (root || document).querySelector("[data-cat-root]"); if (!r || r.__arcat) return; r.__arcat = 1;
    var q = r.querySelector("[data-search]"), sel = r.querySelector("[data-cat-select]"), count = r.querySelector("[data-count]"), empty = r.querySelector("[data-empty]");
    var items = [].slice.call(r.querySelectorAll("[data-test]")), secs = [].slice.call(r.querySelectorAll("[data-section]")), heads = [].slice.call(r.querySelectorAll("[data-group-head]"));
    function apply() {
      var term = q.value.trim().toLowerCase(), c = sel.value, shown = 0;
      items.forEach(function (li) { var ok = (!c || li.getAttribute("data-cat") === c) && (!term || li.getAttribute("data-name").indexOf(term) > -1); li.hidden = !ok; if (ok) shown++; });
      secs.forEach(function (s) {
        var n = s.querySelectorAll("[data-test]:not([hidden])").length, el = s.querySelector("[data-n]"); s.hidden = !n; if (el) el.textContent = n;
        if (n && (term || c)) s.open = true; else if (!term && !c) s.open = false;
      });
      heads.forEach(function (h) { h.hidden = !secs.some(function (s) { return s.getAttribute("data-group") === h.getAttribute("data-group-head") && !s.hidden; }); });
      count.textContent = shown + (shown === 1 ? " test" : " tests") + (term || c ? " found" : ""); empty.hidden = shown > 0;
    }
    q.addEventListener("input", apply); sel.addEventListener("change", apply);
    r.querySelector("[data-clear]").addEventListener("click", function () { q.value = ""; sel.value = ""; apply(); q.focus(); });
    if (r.getAttribute("data-initial")) sel.value = r.getAttribute("data-initial"); if (r.getAttribute("data-initial-q")) q.value = r.getAttribute("data-initial-q");
    apply();
  }
  W.AR_CAT = { init: init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { init(document); }); else init(document);
})();
