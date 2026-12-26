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
// "Night Radio": a phone made of typed characters sends out waves; the pointer sends its own. A bar at the bottom shows how far you are.
(window.MSLooks = window.MSLooks || {})["night-radio"] = function () {
  "use strict";
  var hero = document.querySelector("main>.wrap:first-child:has(.h1+.lede)"), stage = null;
  var PHONE = new Path2D("M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.3 0 .7-.2 1z");
  var CW = 10, CH = 15, INK = " .·:-=+*%#", LOUD = "#%@&$", cols = 0, rows = 0, mask = null;
  if (hero) stage = window.MSStage(hero, "nr-wave", function (g, w, h, t, mouse) {
    g.font = "700 13px ui-monospace,Menlo,Consolas,monospace"; g.textBaseline = "top"; g.fillStyle = "#F5D90A";
    var cx = w / 2, cy = h / 2, far = Math.max(w, h) * .62, tick = Math.floor(t * 9);
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var x = c * CW, y = r * CH;
      if (mask[(r * cols + c) * 4 + 3] > 110) {
        g.globalAlpha = 1; g.fillText(LOUD[(c * 7 + r * 13 + (((c * 31 + r * 17) % 11) < 2 ? tick : 0)) % LOUD.length], x, y); continue;
      }
      var d = Math.hypot(x - cx, y - cy), v = (.5 + .5 * Math.sin(d * .06 - t * 4.5)) * Math.max(0, 1 - d / far);
      if (mouse.on) { var m = Math.hypot(x - mouse.x, y - mouse.y); if (m < 190) v = Math.max(v, (.5 + .5 * Math.sin(m * .1 - t * 7)) * (1 - m / 190)); }
      if (v < .08) continue;
      g.globalAlpha = .08 + v * .42; g.fillText(INK[Math.min(INK.length - 1, Math.floor(v * INK.length))], x, y);
    }
    g.globalAlpha = 1;
  }, { fps: 20, size: function (w, h) {
    cols = Math.max(1, Math.ceil(w / CW)); rows = Math.max(1, Math.ceil(h / CH));
    var o = document.createElement("canvas"); o.width = cols; o.height = rows;
    var q = o.getContext("2d"), s = Math.min(w, h) * .78 / 24;
    q.scale(1 / CW, 1 / CH); q.translate(w / 2, h / 2); q.scale(s, s); q.translate(-12, -12); q.fill(PHONE);
    mask = q.getImageData(0, 0, cols, rows).data;
  } });

  var bar = document.createElement("div"), was = "";
  bar.className = "nr-bar"; bar.setAttribute("aria-hidden", "true"); document.body.append(bar);
  function scrolled() {
    var all = document.documentElement.scrollHeight - innerHeight, k = all > 0 ? Math.min(1, scrollY / all) : 0, n = Math.round(k * 20);
    var now = "[" + "|".repeat(n) + "-".repeat(20 - n) + "] " + Math.round(k * 100) + "%";
    if (now !== was) bar.textContent = was = now;
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();
  return { stop: function () { if (stage) stage.stop(); bar.remove(); removeEventListener("scroll", scrolled); removeEventListener("resize", scrolled); } };
};
