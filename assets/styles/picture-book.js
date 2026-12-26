// "Picture Book": a paper snail crosses the bottom of the screen; where it is shows how far you have read (computer only).
(window.MSLooks = window.MSLooks || {})["picture-book"] = function () {
  "use strict";
  var snail = document.createElement("div"), was = 0, side = 1;
  snail.className = "pb-snail"; snail.setAttribute("aria-hidden", "true");
  snail.innerHTML = '<svg viewBox="0 0 74 50" width="74" height="50"><path d="M4 47Q10 36 24 38L52 37Q56 24 62 18L70 22Q72 40 62 47z" fill="#FFB23E"/><path d="M61 20L56 6M67 20L70 6" stroke="#17324D" stroke-width="3"/><circle cx="56" cy="5" r="3.500" fill="#17324D"/><circle cx="70" cy="5" r="3.500" fill="#17324D"/><path d="M8 26L14 10L30 3L46 10L51 26L44 39L16 40z" fill="#A3202F"/><path d="M30 33Q17 32 18 21T31 12T42 23T31 27T27 21" fill="none" stroke="#FFD34E" stroke-width="4" stroke-linecap="round"/></svg>';
  function crawl() {
    var all = document.documentElement.scrollHeight - innerHeight, k = all > 0 ? Math.min(1, Math.max(0, scrollY / all)) : 0;
    if (scrollY !== was) side = scrollY > was ? 1 : -1;
    was = scrollY;
    snail.style.transform = "translateX(" + Math.round(k * (innerWidth - 200)) + "px) scaleX(" + side + ")";
  }
  document.body.append(snail); addEventListener("scroll", crawl, { passive: true }); addEventListener("resize", crawl); crawl();
  return { stop: function () { snail.remove(); removeEventListener("scroll", crawl); removeEventListener("resize", crawl); } };
};
