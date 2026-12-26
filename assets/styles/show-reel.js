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
// "Show Reel": five small posters of this site's own parts ride around a drum. It turns by itself, faster while you scroll, and
// leans to the pointer. The posters are drawn here: no clients, no invented work.
(window.MSLooks = window.MSLooks || {})["show-reel"] = function () {
  "use strict";
  var hero = document.querySelector("main>.wrap:first-child:has(.h1+.lede)");
  if (!hero) return { stop: function () {} };
  var PX = Math.min(window.devicePixelRatio || 1, 2), TW = 460, TH = 290, turn = .35, push = 0, lean = 0, lastY = scrollY;
  function poster(bg, ink, name, art) {
    var c = document.createElement("canvas"); c.width = TW; c.height = TH;
    var g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, TW, TH);
    g.fillStyle = g.strokeStyle = ink; g.lineWidth = 10; g.lineJoin = g.lineCap = "round";
    g.fillRect(22, 20, 54, 9); [0, 1, 2].forEach(function (i) { g.fillRect(330 + i * 38, 21, 26, 6); });
    g.save(); art(g, ink, bg); g.restore();
    g.font = "800 52px Inter,Arial,sans-serif"; g.textBaseline = "alphabetic"; g.fillStyle = ink; g.fillText(name, 20, 264, 420);
    return c;
  }
  var cards = [
    poster("#FF7A2F", "#241003", "Home services", function (g) { g.beginPath(); g.moveTo(150, 130); g.lineTo(230, 62); g.lineTo(310, 130); g.moveTo(174, 118); g.lineTo(174, 196); g.lineTo(286, 196); g.lineTo(286, 118); g.stroke(); g.beginPath(); g.moveTo(230, 118); g.quadraticCurveTo(262, 152, 230, 182); g.quadraticCurveTo(198, 152, 230, 118); g.fill(); }),
    poster("#EDE6D6", "#14213D", "Law", function (g) { g.beginPath(); g.moveTo(130, 96); g.lineTo(230, 54); g.lineTo(330, 96); g.closePath(); g.fill(); [150, 196, 242, 288].forEach(function (x) { g.fillRect(x, 106, 22, 78); }); g.fillRect(130, 190, 200, 14); }),
    poster("#C9C3F2", "#2B1B4D", "Aesthetics", function (g) { for (var i = 0; i < 8; i++) { g.save(); g.translate(230, 128); g.rotate(i * Math.PI / 4); g.beginPath(); g.ellipse(0, -42, 17, 34, 0, 0, 7); g.globalAlpha = .82; g.fill(); g.restore(); } g.fillStyle = "#FF9CB8"; g.beginPath(); g.arc(230, 128, 18, 0, 7); g.fill(); }),
    poster("#0E7C66", "#F4FFF9", "Pricing", function (g, ink, bg) { [[118, 96, 74], [200, 60, 110], [282, 80, 90]].forEach(function (b, i) { g.globalAlpha = i === 1 ? 1 : .55; g.fillRect(b[0], b[1], 66, b[2] + 36); g.globalAlpha = 1; g.fillStyle = bg; g.fillRect(b[0] + 12, b[1] + 16, 42, 10); g.fillRect(b[0] + 12, b[1] + 34, 26, 6); g.fillStyle = ink; }); }),
    poster("#F7D038", "#1A1500", "Free mockup", function (g) { g.lineWidth = 8; g.strokeRect(122, 54, 216, 146); g.beginPath(); g.moveTo(122, 84); g.lineTo(338, 84); g.stroke(); g.fillRect(144, 104, 90, 14); g.fillRect(144, 128, 64, 10); g.fillRect(144, 156, 52, 22); g.setLineDash([12, 12]); g.strokeRect(252, 104, 66, 74); })
  ];
  var stage = window.MSStage(hero, "sr-reel", function (g, w, h, t, mouse, dt) {
    push *= Math.pow(.12, dt); turn += dt * (.24 + push);
    lean += ((mouse.on ? (mouse.x / w - .5) * .5 : 0) - lean) * Math.min(1, dt * 4);
    var R = Math.min(w * .37, h * .98), F = R * 3, ch = Math.min(h * .62, R * .66), half = ch * TW / TH / R / 2, N = 34;
    var cx = w / 2, cy = h / 2;
    cards.map(function (c, i) { return { c: c, a: turn + lean + i * Math.PI * 2 / cards.length }; })
      .sort(function (p, q) { return Math.cos(p.a) - Math.cos(q.a); })
      .forEach(function (p) {
        var y = cy - Math.sin(p.a) * h * .17;
        for (var s = 0; s < N; s++) {
          var a0 = p.a - half + 2 * half * s / N, a1 = p.a - half + 2 * half * (s + 1) / N, z0 = F / (F + R - R * Math.cos(a0)), z1 = F / (F + R - R * Math.cos(a1));
          var x0 = cx + Math.sin(a0) * R * z0, x1 = cx + Math.sin(a1) * R * z1, tall = ch * (z0 + z1) / 2, front = x1 >= x0, dim = Math.max(.12, (Math.cos((a0 + a1) / 2) + 1.15) / 2.15);
          x0 = Math.round(x0 * PX) / PX; x1 = Math.round(x1 * PX) / PX; // slices meet on whole screen dots: no stripes
          var X = Math.min(x0, x1), wide = Math.abs(x1 - x0); if (!wide) continue;
          g.globalAlpha = 1; g.drawImage(p.c, TW * s / N, 0, TW / N, TH, X, y - tall / 2, wide, tall);
          g.globalAlpha = 1 - (front ? dim : dim * .5); g.fillStyle = "#050505"; g.fillRect(X, y - tall / 2 - 1, wide, tall + 2);
        }
      });
    g.globalAlpha = 1;
  });
  function scrolled() { push = Math.max(-3, Math.min(3, push + (scrollY - lastY) * .006)); lastY = scrollY; }
  addEventListener("scroll", scrolled, { passive: true });
  return { stop: function () { removeEventListener("scroll", scrolled); stage.stop(); } };
};
