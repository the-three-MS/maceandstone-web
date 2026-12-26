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
// "Stage Lights": soft lamps drift behind the opening; one follows the pointer. The colours are dark enough for white text (the build checks
// them as "pairs"), and they are painted over each other, never added up, so no spot gets brighter than the brightest lamp.
(window.MSLooks = window.MSLooks || {})["stage-lights"] = function () {
  "use strict";
  var hero = document.querySelector("main>.wrap:first-child:has(.h1+.lede)"), stage = null, px = .5, py = .5;
  var LAMPS = [["168,0,143", .1, .75, .5, .21, 0], ["28,28,240", .55, .12, .56, .17, 2], ["190,10,46", .94, .6, .46, .24, 4], ["28,28,240", .3, 1, .36, .3, 1]];
  if (hero) stage = window.MSStage(hero, "sl-lamps", function (g, w, h, t, mouse, dt) {
    var R = Math.max(w, h);
    function lamp(rgb, x, y, r) {
      var s = g.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, "rgba(" + rgb + ",1)"); s.addColorStop(.35, "rgba(" + rgb + ",.8)"); s.addColorStop(.7, "rgba(" + rgb + ",.25)"); s.addColorStop(1, "rgba(" + rgb + ",0)");
      g.fillStyle = s; g.fillRect(0, 0, w, h);
    }
    LAMPS.forEach(function (l) {
      lamp(l[0], w * (l[1] + .09 * Math.sin(t * l[4] + l[5])), h * (l[2] + .14 * Math.cos(t * l[4] * 1.3 + l[5])), R * l[3] * (1 + .08 * Math.sin(t * .4 + l[5])));
    });
    if (mouse.on) { px += (mouse.x / w - px) * Math.min(1, dt * 3); py += (mouse.y / h - py) * Math.min(1, dt * 3); lamp("168,0,143", px * w, py * h, R * .2); }
  }, { fps: 30 });
  return { stop: function () { if (stage) stage.stop(); } };
};
