// The bold page rings (tools/bold.py). Without this file the page stands still and still works.
(function () {
  var calm = matchMedia("(prefers-reduced-motion:reduce)"), hush = document.querySelector(".hush");
  var bar = document.querySelector(".contact-bar"), near = [];
  // On a computer the small "Book a call" stays away from the big ones and from the form.
  var watch = new IntersectionObserver(function (es) {
    es.forEach(function (e) { near = near.filter(function (el) { return el !== e.target; }); if (e.isIntersecting) near.push(e.target); });
    bar.classList.toggle("on", !near.length);
  }, { threshold: 0 });
  document.querySelectorAll(".cta,.price,.card,.end").forEach(function (el) { watch.observe(el); });

  // A letter is drawn at its own width (d) and 100 wider (data-b); every width in between is a mix of the two.
  var NUM = /-?\d+(?:\.\d+)?/g;
  function letter(p) {
    var a = p.getAttribute("d"), w = +p.dataset.w, m = +p.dataset.m;
    if (!p.dataset.b) return { p: p, w: w, m: m, fixed: true };
    return { p: p, w: w, m: m, parts: a.split(NUM), a: a.match(NUM).map(Number), b: p.dataset.b.match(NUM).map(Number) };
  }
  function draw(l, w, x) {
    l.p.setAttribute("transform", "translate(" + x.toFixed(1) + ")");
    if (l.fixed) return;
    var q = (w - l.w) / 100, d = l.parts[0];
    for (var i = 0; i < l.a.length; i++) d += (l.a[i] + (l.b[i] - l.a[i]) * q).toFixed(1) + l.parts[i + 1];
    l.p.setAttribute("d", d);
  }

  var words = [], waves = [], stones = [];
  document.querySelectorAll("[data-ring]").forEach(function (svg) {
    var ls = Array.prototype.map.call(svg.children, letter);
    words.push({ el: svg, gap: +svg.dataset.ring, ls: ls, seen: false, host: svg.closest("a"),
                 spare: ls.reduce(function (s, l) { return s + l.w - l.m; }, 0),
                 loud: svg.closest(".ring,.hello") ? 1 : svg.closest(".slow") ? .45 : .7 });
  });
  document.querySelectorAll(".wave").forEach(function (el, n) {
    waves.push({ el: el, bars: Array.prototype.slice.call(el.children), loud: .12 + n * .07, seen: false });
  });
  document.querySelectorAll("main>section:not(.hero) .stone,.price").forEach(function (el, n) {
    stones.push({ el: el, side: n % 2 ? 1 : -1, seen: false });
  });
  var all = words.concat(waves, stones), io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { all.forEach(function (o) { if (o.el === e.target) o.seen = e.isIntersecting; }); });
  }, { rootMargin: "20% 0px" });
  all.forEach(function (o) { io.observe(o.el); });

  // Two short rings, then a pause, like a phone.
  function ring(t) { var s = t % 3.2; return s < .8 ? Math.sin(s / .8 * Math.PI) : s > 1 && s < 1.8 ? Math.sin((s - 1) / .8 * Math.PI) : 0; }

  function frame(t, still) {
    var power = still ? 0 : ring(t), high = innerHeight;
    words.forEach(function (w) {
      if (!w.seen && !still) return;
      var force = (w.host && w.host.matches(":hover,:focus-visible") ? 1 : power) * w.loud, sum = 0;
      var f = w.ls.map(function (l, i) {
        if (l.fixed) return 0;
        var v = (l.w - l.m) * (1 + force * 1.5 * Math.sin(t * 13 - i * 1.35)); // the ring runs through the word
        v = Math.max(v, 0); sum += v; return v;
      });
      var x = 0;
      w.ls.forEach(function (l, i) { var wide = l.fixed ? l.w : l.m + (sum ? f[i] / sum * w.spare : 0); x += +l.p.dataset.s || 0; draw(l, wide, x); x += wide + w.gap; });
    });
    document.body.style.setProperty("--shake", (power * 16 * Math.sin(t * 55)).toFixed(1));
    waves.forEach(function (w, n) {
      if (!w.seen && !still) return;
      w.bars.forEach(function (b, i) { b.style.setProperty("--s", still ? 1 : (1 + (w.loud + power * w.loud) * Math.sin(t * (2.2 + i * .19) + i * 1.9 + n)).toFixed(3)); });
    });
    stones.forEach(function (s) { // each block slides in with the scroll and stops when it reaches the middle
      if (!s.seen && !still) return;
      s.el.style.setProperty("--x", "0px");
      if (still) return;
      var r = s.el.getBoundingClientRect(), far = Math.min(1, Math.max(0, (r.top - high * .6) / (high * .5)));
      s.el.style.setProperty("--x", (s.side * far * far * 16).toFixed(2) + "vw");
    });
  }

  var on = false, begin = 0;
  function loop(now) { if (!on) return; if (!begin) begin = now; frame((now - begin) / 1000 + 2.1, false); requestAnimationFrame(loop); }
  function set(play) {
    hush.setAttribute("aria-pressed", play ? "false" : "true");
    if (play && !on) { on = true; requestAnimationFrame(loop); }
    if (!play) { on = false; frame(0, true); }
  }
  hush.hidden = false;
  hush.addEventListener("click", function () { set(!on); });
  calm.addEventListener("change", function () { set(!calm.matches); });
  set(!calm.matches);
})();
