// "Living Map" style, the moving part. Loaded by assets/site.js only while this style is on; stop() removes every trace.
// 1. Field: marks behind the page that wake up around the pointer. 2. Map: calls travel along the lines to a phone in the middle.
// Reduced motion: both are drawn once and stand still. Nothing runs while the tab is hidden.
(window.MSLooks = window.MSLooks || {})["living-map"] = function () {
  "use strict";
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var GAP = 34, REACH = 150, HOT = "#C2310A", INK = "#0B0B0C", FAINT = "#DCDCD5";
  var raf = 0, W = 0, H = 0, dirty = true, visible = true, ratio = Math.min(window.devicePixelRatio || 1, 2);
  var mouse = { x: -999, y: -999 }, eye = { x: -999, y: -999 };

  function canvas(cls) {
    var c = document.createElement("canvas");
    c.className = cls; c.setAttribute("aria-hidden", "true");
    return c;
  }
  function fit(c, w, h) {
    c.width = Math.round(w * ratio); c.height = Math.round(h * ratio);
    var g = c.getContext("2d"); g.setTransform(ratio, 0, 0, ratio, 0, 0);
    return g;
  }

  // ---- the field behind the page
  var field = canvas("lm-field"), fg;
  document.body.prepend(field);
  function drawField() {
    fg.clearRect(0, 0, W, H);
    for (var x = GAP / 2; x < W; x += GAP) for (var y = GAP / 2; y < H; y += GAP) {
      var dx = x - eye.x, dy = y - eye.y, near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / REACH);
      if (!near) { fg.fillStyle = FAINT; fg.fillRect(x - 1, y - 1, 2, 2); continue; }
      var r = 1.5 + near * 5, turn = near * Math.PI / 4, cx = Math.cos(turn) * r, cy = Math.sin(turn) * r;
      fg.strokeStyle = HOT; fg.globalAlpha = .12 + near * .38; fg.lineWidth = 1.4;
      fg.beginPath(); fg.moveTo(x - cx, y - cy); fg.lineTo(x + cx, y + cy); fg.moveTo(x + cy, y - cx); fg.lineTo(x - cy, y + cx); fg.stroke();
      fg.globalAlpha = 1;
    }
  }

  // ---- the map in the first section (homepage)
  var hero = document.querySelector("main>.wrap:first-child"), map = null, mg, mw = 0, mh = 0, onScreen = true, watcher = null, ring = 0;
  var spots = [ // x and y in % of the map; "at" is the page or the part of the homepage
    { x: 5, y: 17, name: "Home services", at: "home-services/" }, { x: 72, y: 11, name: "Law", at: "law/" },
    { x: 76, y: 47, name: "Pricing", at: "#pricing" }, { x: 62, y: 87, name: "Aesthetics", at: "aesthetics/" },
    { x: 5, y: 77, name: "Free mockup", at: "#mockup" }];
  if (hero && hero.querySelector(":scope>.h1+.lede")) {
    var home = new URL(document.querySelector(".brand").getAttribute("href"), location.href);
    map = document.createElement("nav");
    map.className = "lm-map"; map.setAttribute("aria-label", "Map of this site");
    map.append(canvas("lm-lines"));
    spots.forEach(function (s, i) {
      var a = document.createElement("a");
      a.href = s.at.charAt(0) === "#" && home.pathname === location.pathname ? s.at : new URL(s.at, home.origin + home.pathname).href;
      a.textContent = s.name; a.style.left = s.x + "%"; a.style.top = s.y + "%";
      a.addEventListener("pointerenter", function () { s.hot = true; dirty = true; });
      a.addEventListener("pointerleave", function () { s.hot = false; dirty = true; });
      a.addEventListener("focus", function () { s.hot = true; dirty = true; });
      a.addEventListener("blur", function () { s.hot = false; dirty = true; });
      s.go = i * .21; s.el = a;
      map.append(a);
    });
    hero.append(map);
    if (window.IntersectionObserver) {
      watcher = new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; });
      watcher.observe(map);
    }
  }

  function drawMap(t) {
    var g = mg, cx = mw / 2, cy = mh / 2, box = map.getBoundingClientRect();
    var pull = { x: Math.max(-1, Math.min(1, (eye.x - box.left - cx) / mw)), y: Math.max(-1, Math.min(1, (eye.y - box.top - cy) / mh)) };
    if (eye.x < -900) pull.x = pull.y = 0;
    g.clearRect(0, 0, mw, mh);
    spots.forEach(function (s, i) {
      var x = s.x / 100 * mw, y = s.y / 100 * mh;
      var bx = (x + cx) / 2 + (cy - y) * .22 + pull.x * 46, by = (y + cy) / 2 + (x - cx) * .22 + pull.y * 46; // the line bends towards the pointer
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(bx, by, cx, cy);
      g.strokeStyle = s.hot ? HOT : INK; g.globalAlpha = s.hot ? 1 : .3; g.lineWidth = s.hot ? 2.5 : 1.2; g.stroke(); g.globalAlpha = 1;
      var k = calm ? .45 : (s.go + t * (s.hot ? .75 : .22)) % 1;
      if (!calm && s.last > k) ring = 1; // a call has arrived
      s.last = k;
      for (var n = 0; n < 7; n++) { // the call, with a short tail
        var q = k - n * .018; if (q < .12) break; // not on top of the label
        var px = (1 - q) * (1 - q) * x + 2 * (1 - q) * q * bx + q * q * cx, py = (1 - q) * (1 - q) * y + 2 * (1 - q) * q * by + q * q * cy;
        g.beginPath(); g.arc(px, py, 5 - n * .6, 0, 7); g.fillStyle = HOT; g.globalAlpha = 1 - n * .14; g.fill();
      }
      g.globalAlpha = 1;
    });
    var R = Math.min(mw, mh) * .13;
    [1.32, 1.62].forEach(function (m, i) {
      g.beginPath(); g.arc(cx, cy, R * m, 0, 7); g.strokeStyle = FAINT; g.lineWidth = 1; g.stroke();
      var a = t * (i ? -.5 : .8) + i * 2;
      g.beginPath(); g.arc(cx, cy, R * m, a, a + 1.3); g.strokeStyle = i ? HOT : INK; g.lineWidth = 2; g.stroke();
    });
    if (ring > 0) { g.beginPath(); g.arc(cx, cy, R * (1 + (1 - ring) * 1.5), 0, 7); g.strokeStyle = HOT; g.globalAlpha = ring; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1; }
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = INK; g.fill();
    g.save(); g.translate(cx, cy); g.rotate(ring > 0 ? Math.sin(ring * 38) * .3 * ring : 0); g.scale(R / 26, R / 26); g.translate(-12, -12);
    g.fillStyle = "#fff"; g.fill(PHONE); g.restore();
  }
  var PHONE = new Path2D("M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.3 0 .7-.2 1z");

  // ---- one clock for both
  var last = 0, time = 0;
  function frame(now) {
    raf = 0;
    var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; time += dt; ring = Math.max(0, ring - dt * 1.4);
    if (eye.x < -900 && mouse.x > -900) { eye.x = mouse.x; eye.y = mouse.y; }
    var gx = mouse.x - eye.x, gy = mouse.y - eye.y;
    if (Math.abs(gx) + Math.abs(gy) > .5) { eye.x += gx * (calm ? 1 : .16); eye.y += gy * (calm ? 1 : .16); dirty = true; }
    if (dirty) drawField();
    var moving = map && onScreen && !calm;
    if (map && (dirty || moving)) drawMap(time);
    dirty = false;
    if (moving || Math.abs(gx) + Math.abs(gy) > .5) wake();
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }
  function size() {
    W = document.documentElement.clientWidth; H = window.innerHeight; fg = fit(field, W, H);
    if (map) { mw = map.clientWidth; mh = map.clientHeight; mg = fit(map.firstChild, mw, mh); }
    dirty = true; wake();
  }
  function move(e) { if (calm) return; mouse.x = e.clientX; mouse.y = e.clientY; wake(); }
  function scrolled() { wake(); }
  function hidden() { visible = !document.hidden; last = performance.now(); wake(); }
  addEventListener("resize", size); addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", move, { passive: true });
  addEventListener("scroll", scrolled, { passive: true }); document.addEventListener("visibilitychange", hidden);
  size();

  return { stop: function () {
    cancelAnimationFrame(raf); raf = 1; // 1: nothing can wake it again
    removeEventListener("resize", size); removeEventListener("pointermove", move); removeEventListener("pointerdown", move);
    removeEventListener("scroll", scrolled); document.removeEventListener("visibilitychange", hidden);
    if (watcher) watcher.disconnect();
    if (map) map.remove();
    field.remove();
  } };
};
