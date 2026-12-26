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
// "Rainy Window": drops gather on the glass and run down when they get heavy; the ones near the pointer let go sooner.
(window.MSLooks = window.MSLooks || {})["rainy-window"] = function () {
  "use strict";
  var hero = document.querySelector("main>.wrap:first-child:has(.h1+.lede)"), drops = [], W = 0, H = 0;
  if (!hero) return { stop: function () {} };
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function add(y) { drops.push({ x: rnd(0, W), y: y === undefined ? rnd(0, H) : y, r: 1.4 + Math.pow(Math.random(), 2.2) * 7, v: 0, heavy: rnd(8, 13) }); }
  function drop(g, d) {
    var r = d.r, long = 1 + Math.min(1.1, d.v / 160);
    g.beginPath(); g.ellipse(d.x, d.y, r, r * long, 0, 0, 7); g.fillStyle = "rgba(20,38,24,.42)"; g.fill();
    g.beginPath(); g.ellipse(d.x, d.y + r * .22, r * .78, r * .7 * long, 0, 0, 7); g.fillStyle = "rgba(226,240,214,.62)"; g.fill();
    g.beginPath(); g.arc(d.x - r * .3, d.y - r * .42 * long, r * .24, 0, 7); g.fillStyle = "#fff"; g.fill();
  }
  var stage = window.MSStage(hero, "rw-glass", function (g, w, h, t, mouse, dt) {
    var most = Math.min(520, w * h / 1500), i, d;
    while (drops.length < most) add();
    for (i = drops.length - 1; i >= 0; i--) {
      d = drops[i];
      if (dt) {
        d.r += dt * rnd(0, .32);
        if (mouse.on && Math.hypot(d.x - mouse.x, d.y - mouse.y) < 70) d.r += dt * 9;
        if (d.r > d.heavy) d.v = Math.min(330, d.v + dt * 420);
        if (d.v) {
          d.y += d.v * dt; d.x += Math.sin(d.y * .05 + i) * dt * 14; d.r -= dt * 1.5;
          if (Math.random() < dt * 16) drops.push({ x: d.x + rnd(-1, 1), y: d.y - d.r * 2, r: rnd(.8, 1.9), v: 0, heavy: rnd(6, 10) }); // the trail
          if (d.r < 3.4) d.v = 0;
          for (var j = drops.length - 1; j >= 0; j--) { var o = drops[j]; if (o !== d && !o.v && o.y > d.y && Math.abs(o.x - d.x) < d.r + o.r && o.y - d.y < d.r + o.r + 4) { d.r = Math.min(14, d.r + o.r * .16); o.y = H + 99; } }
        }
      }
      if (d.y > h + 20) { drops.splice(i, 1); if (drops.length < most) add(rnd(0, H * .9)); continue; }
      drop(g, d);
    }
    if (drops.length > 760) drops.splice(0, drops.length - 760);
  }, { fps: 40, size: function (w, h) { W = w; H = h; drops = drops.filter(function (d) { return d.x < w && d.y < h; }); } });
  return { stop: stage.stop };
};
