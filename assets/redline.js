// The red pen moves with the reader (tools/redline.py). Without this file everything is already struck out and the page still works.
(function () {
  var calm = matchMedia("(prefers-reduced-motion:reduce)"), root = document.documentElement, hush = document.querySelector(".hush");
  var typed = document.querySelector(".typed"), words = Array.prototype.slice.call(typed.children), playing = false, asked = false;

  // A struck word, a drawing or a line gets its pen stroke when it is well in view, once.
  var watch = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); watch.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -22% 0px" });

  // The paragraph is struck word by word while it goes up the screen; it never comes back, so the text doesn't jump twice.
  var done = 0;
  function draw() {
    asked = false;
    if (!playing || done === words.length) return;
    var r = typed.getBoundingClientRect(), high = innerHeight;
    var upto = Math.round(words.length * Math.max(0, Math.min(1, (high * .72 - r.top) / Math.max(r.height * .9, high * .45))));
    for (; done < upto; done++) words[done].classList.add("done");
  }
  function ask() { if (!asked) { asked = true; requestAnimationFrame(draw); } }
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);

  function set(play) {
    playing = play;
    hush.setAttribute("aria-pressed", play ? "false" : "true");
    root.classList.toggle("play", play);
    ask();
  }
  hush.hidden = false;
  hush.addEventListener("click", function () { set(!playing); });
  calm.addEventListener("change", function () { set(!calm.matches); });
  set(!calm.matches);
  // One frame with the clean text first, so the first stroke is seen.
  requestAnimationFrame(function () {
    setTimeout(function () { document.querySelectorAll(".mark").forEach(function (el) { watch.observe(el); }); }, 350);
  });
})();
