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
// "High Water": the water behind the page rises with how far you have read; on a computer a ruler at the right shows the level in percent.
// The three water colours are in the style's "tints", so the build checks that every text can be read on them.
(window.MSLooks = window.MSLooks || {})["high-water"] = function () {
  "use strict";
  var level = -1;
  var stage = window.MSStage(document.body, "hw-water", function (g, w, h, t, mouse, dt) {
    var all = document.documentElement.scrollHeight - innerHeight, read = all > 0 ? Math.min(1, Math.max(0, scrollY / all)) : 0;
    level = level < 0 || (stage && stage.calm) ? read : level + (read - level) * Math.min(1, dt * 4);
    var top = h * (.78 - .72 * level);
    ["#B8D3CB", "#E9C79E", "#A9C6D2"].forEach(function (c, i) {
      var y0 = top + i * h * .075;
      g.beginPath(); g.moveTo(0, h);
      for (var x = 0; x <= w + 12; x += 12) g.lineTo(x, y0 + Math.sin(x * (.0042 + i * .0011) + t * (.5 + i * .16) + i * 2) * (15 - i * 2) + Math.sin(x * .011 - t * .7 + i) * 4);
      g.lineTo(w, h); g.closePath(); g.fillStyle = c; g.fill();
    });
    if (w < 1000) return;
    g.fillStyle = g.strokeStyle = "#101722"; g.font = "600 12px Inter,system-ui,sans-serif"; g.textAlign = "right"; g.textBaseline = "middle"; g.lineWidth = 1.2;
    for (var p = 0; p <= 100; p += 2) {
      var y = h * (.78 - .72 * p / 100), big = p % 10 === 0;
      g.beginPath(); g.moveTo(w, y); g.lineTo(w - (big ? 22 : 10), y); g.stroke();
      if (big && Math.abs(p - level * 100) > 4) g.fillText(p, w - 30, y);
    }
    g.fillRect(w - 72, top - 13, 50, 26); g.fillRect(w - 22, top - 1, 22, 2);
    g.fillStyle = "#fff"; g.fillText(Math.round(level * 100) + "%", w - 30, top + 1);
  }, { fps: 40, still: 1 });
  function calm() { stage.repaint(); }
  if (stage.calm) addEventListener("scroll", calm, { passive: true });
  return { stop: function () { removeEventListener("scroll", calm); stage.stop(); } };
};
