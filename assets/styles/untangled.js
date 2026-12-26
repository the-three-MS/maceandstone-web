// Shared by the living styles: one canvas that draws only while it can be seen. tools/styles.py puts this in front of a style's script.
// draw(g, w, h, t, mouse, dt): mouse is {x, y, on} inside the canvas. Reduced motion: one still picture, drawn again only when the size changes.
window.MSStage = window.MSStage || function (host, cls, draw, opt) {
  "use strict";
  opt = opt || {};
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches, ratio = Math.min(window.devicePixelRatio || 1, 2);
  var c = document.createElement("canvas"), g = c.getContext("2d"), raf = 0, w = 0, h = 0, t = 0, last = 0, seen = true, over = false;
  var mouse = { x: 0, y: 0, on: false }, step = 1000 / (opt.fps || 60) - 4;
  c.className = cls; c.setAttribute("aria-hidden", "true"); host.append(c);
  function frame(now) {
    raf = 0;
    if (now - last >= step) {
      var dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      paint(dt);
    }
    wake();
  }
  function paint(dt) { g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h, calm ? (opt.still || 3) : t, mouse, dt); }
  function wake() { if (!raf && !over && !calm && seen && !document.hidden) raf = requestAnimationFrame(frame); }
  function size() {
    if (over) return;
    w = c.clientWidth; h = c.clientHeight; c.width = Math.round(w * ratio); c.height = Math.round(h * ratio);
    if (opt.size) opt.size(w, h);
    if (w && h) paint(0);
    wake();
  }
  function move(e) { var b = c.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; mouse.on = mouse.x > -60 && mouse.y > -60 && mouse.x < w + 60 && mouse.y < h + 60; }
  var eye = new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wake(); }), box = new ResizeObserver(size);
  eye.observe(c); box.observe(c);
  if (!calm) addEventListener("pointermove", move, { passive: true });
  document.addEventListener("visibilitychange", wake);
  return { canvas: c, calm: calm, repaint: function () { if (w && h) paint(0); }, stop: function () {
    over = true; cancelAnimationFrame(raf); eye.disconnect(); box.disconnect();
    removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", wake); c.remove();
  } };
};
// "Untangled": loose wires at the left become straight lines at the right. The lamps run along the yellow one; the pointer tangles them a little.
(window.MSLooks = window.MSLooks || {}).untangled = function () {
  "use strict";
  var h1 = document.querySelector("main>.wrap:first-child:has(.h1+.lede) .h1"), stage = null, N = 19;
  if (h1) stage = window.MSStage(h1, "ut-wires", function (g, w, h, t, mouse) {
    var mid = Math.round(N * .6), knot = Math.min(w * .5, 640), i, x;
    function y(i, x) {
      var line = h * (.08 + .84 * i / (N - 1)), k = Math.max(0, 1 - x / knot); k = k * k * (3 - 2 * k);
      var loose = Math.sin(x * .013 + i * 2.1 + t * .35) * .22 + Math.sin(x * .031 + i * 4.7 - t * .27) * .12 + Math.sin(i * 9.1) * .13;
      var v = line + (h * (.5 + loose) - line) * k;
      if (mouse.on) { var d = Math.abs(x - mouse.x); if (d < 130) v += Math.sin(x * .09 + i * 1.7 + t * 5) * 11 * (1 - d / 130) * (1 - d / 130); }
      return Math.max(3, Math.min(h - 12, v));
    }
    g.lineJoin = "round";
    for (i = 0; i < N; i++) {
      if (i === mid) continue;
      g.beginPath(); for (x = -10; x <= w + 10; x += 6) g.lineTo(x, y(i, x));
      g.strokeStyle = "#fff"; g.globalAlpha = .3 + .25 * ((i * 7) % 5) / 4; g.lineWidth = 1.2; g.stroke();
    }
    g.globalAlpha = 1; g.beginPath(); for (x = -10; x <= w + 10; x += 6) g.lineTo(x, y(mid, x));
    g.strokeStyle = "#FFC247"; g.lineWidth = 2.4; g.stroke();
    for (i = -1; i < w / 78 + 1; i++) {
      x = i * 78 + (t * 26) % 78; var top = y(mid, x);
      g.fillStyle = "rgba(255,194,71,.2)"; g.beginPath(); g.arc(x, top + 7, 13, 0, 7); g.fill();
      g.fillStyle = "#FFD98A"; g.beginPath(); g.ellipse(x, top + 7, 4, 6, 0, 0, 7); g.fill();
    }
  });
  return { stop: function () { if (stage) stage.stop(); } };
};
