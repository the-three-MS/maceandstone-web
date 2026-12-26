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
// "Thermostat": a dial you can turn (drag it); the room behind it goes from cold to warm. The numbers in the research and
// scorecard boxes get a ring of marks that shows the same number, never another one.
(window.MSLooks = window.MSLooks || {}).thermostat = function () {
  "use strict";
  var hero = document.querySelector("main>.wrap:first-child:has(.h1+.lede)"), stage = null, LOW = 58, HIGH = 80, temp = LOW, want = 74, held = false;
  var FROM = Math.PI * .75, SWEEP = Math.PI * 1.5, geo = { x: 0, y: 0, r: 1 };
  function mix(k) { // cold blue, then lamp yellow, then orange: no grey in between
    var a = k < .45 ? [70, 150, 255] : [255, 196, 92], b = k < .45 ? [255, 196, 92] : [255, 100, 24], q = k < .45 ? Math.pow(k / .45, 2.2) : (k - .45) / .55;
    return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * q); }).join(",") + ")";
  }
  function turn(e) {
    var b = stage.canvas.getBoundingClientRect(), a = Math.atan2(e.clientY - b.top - geo.y, e.clientX - b.left - geo.x) - FROM;
    while (a < 0) a += Math.PI * 2;
    if (a > SWEEP) a = a > SWEEP + (Math.PI * 2 - SWEEP) / 2 ? 0 : SWEEP;
    want = LOW + (HIGH - LOW) * a / SWEEP;
    if (stage.calm) { temp = want; stage.repaint(); }
  }
  function down(e) { held = true; stage.canvas.setPointerCapture(e.pointerId); turn(e); }
  function drag(e) { if (held) turn(e); }
  function up() { held = false; }
  if (hero) {
    stage = window.MSStage(hero, "th-dial", function (g, w, h, t, mouse, dt) {
      if (stage && stage.calm && temp === LOW) temp = want;
      temp += (want - temp) * Math.min(1, dt * (held ? 14 : 2.2));
      var k = (temp - LOW) / (HIGH - LOW), hot = mix(k), R = Math.min(h * .4, w * .36), cx = w / 2, cy = h * .53, i, a;
      geo.x = cx; geo.y = cy; geo.r = R;
      var glow = g.createRadialGradient(cx, cy, R * .2, cx, cy, Math.max(w, h) * .62);
      glow.addColorStop(0, hot); glow.addColorStop(1, "rgba(0,0,0,0)");
      g.globalAlpha = .42; g.fillStyle = glow; g.fillRect(0, 0, w, h);
      for (i = 0; i < w / 34; i++) { // the lamps along the wall
        var x = i * 34 + 17, off = Math.abs(x - cx) / (w / 2);
        g.globalAlpha = (.1 + .5 * k) * (.35 + .65 * off) * (.86 + .14 * Math.sin(t * 1.3 + i * .8));
        g.fillStyle = hot; g.fillRect(x - 2, h * (.6 - .16 * off), 4, h * (.22 + .2 * off));
      }
      g.globalAlpha = 1;
      g.beginPath(); g.arc(cx, cy, R * 1.2, 0, 7); g.fillStyle = "#1B1B1D"; g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 40; g.shadowOffsetY = 18; g.fill();
      g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0;
      for (i = 0; i <= 60; i++) {
        a = FROM + SWEEP * i / 60; var on = i / 60 <= k;
        g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .86, cy + Math.sin(a) * R * .86); g.lineTo(cx + Math.cos(a) * R * (on ? 1.05 : 1), cy + Math.sin(a) * R * (on ? 1.05 : 1));
        g.strokeStyle = on ? mix(i / 60) : "#5B5B60"; g.lineWidth = Math.max(2, R * .018); g.lineCap = "round"; g.stroke();
      }
      a = FROM + SWEEP * k;
      g.beginPath(); g.arc(cx + Math.cos(a) * R * .95, cy + Math.sin(a) * R * .95, R * .085, 0, 7); g.fillStyle = "#1B1B1D"; g.fill(); g.strokeStyle = hot; g.lineWidth = R * .035; g.stroke();
      g.beginPath(); g.arc(cx, cy, R * .64, 0, 7); g.fillStyle = "#0B0B0C"; g.fill();
      g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "600 " + Math.round(R * .46) + "px Inter,system-ui,sans-serif";
      g.fillText(Math.round(temp) + "°", cx + R * .06, cy + R * .02);
    });
    stage.canvas.addEventListener("pointerdown", down); stage.canvas.addEventListener("pointermove", drag);
    stage.canvas.addEventListener("pointerup", up); stage.canvas.addEventListener("pointercancel", up);
  }
  var rings = [];
  document.querySelectorAll(".stat>.num,.scores .num").forEach(function (el) {
    var n = parseFloat(el.textContent); if (!(n >= 0 && n <= 100)) return;
    var s = "", i;
    for (i = 0; i < 50; i++) s += '<path d="M60 8V' + (i < n / 2 ? 20 : 16) + '" transform="rotate(' + i * 7.2 + ' 60 60)" stroke="' + (i < n / 2 ? "#FF6A1F" : "#8A8A90") + '" stroke-width="2.4" stroke-linecap="round"/>';
    var d = document.createElement("span"); d.className = "th-ring"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = '<svg viewBox="0 0 120 120">' + s + "</svg>"; el.append(d); rings.push(d);
  });
  return { stop: function () { if (stage) stage.stop(); rings.forEach(function (d) { d.remove(); }); } };
};
