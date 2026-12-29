// "Tall Windows": the first four menu links again, as four tall windows, each with its own view (our drawings). Pointing at one opens it (CSS).
(window.MSLooks = window.MSLooks || {})["tall-windows"] = function () {
  "use strict";
  var hero = document.querySelector("main>.wrap:first-child:has(.h1+.lede)"), row = null;
  function view(sky, body) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 900" width="700" height="900"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient></defs><path d="M0 0H700V900H0z" fill="url(#s)"/>' + body + "</svg>") + '")';
  }
  function many(n, f) { var s = "", i; for (i = 0; i < n; i++) s += f(i); return s; }
  var petal = function (x, y, r, c) { return '<g transform="translate(' + x + " " + y + ')">' + many(6, function (i) { return '<ellipse cx="0" cy="' + -r + '" rx="' + r * .55 + '" ry="' + r + '" fill="' + c + '" transform="rotate(' + i * 60 + ')"/>'; }) + '<circle r="' + r * .4 + '" fill="#F2C14E"/></g>'; };
  var VIEWS = [
    view(["#F3C9B8", "#D98C86"], '<g stroke="#4E6B4A" stroke-width="12" fill="none"><path d="M350 900Q330 620 372 330"/><path d="M352 700Q250 600 236 520"/><path d="M356 600Q470 520 474 440"/></g>' + petal(372, 290, 92, "#FBEDE6") + petal(232, 480, 58, "#F7D7CC") + petal(478, 400, 64, "#FFF6F0") + '<path d="M0 820Q350 740 700 830V900H0z" fill="#8E4F52"/>'),
    view(["#B7C6D6", "#E9E2D2"], '<path d="M60 360L350 200L640 360z" fill="#6C7788"/><path d="M80 360H620V410H80z" fill="#8C97A6"/>' + many(6, function (i) { return '<path d="M' + (100 + i * 92) + " 420h44v350h-44z" + '" fill="#F4EFE4"/><path d="M' + (126 + i * 92) + ' 420h18v350h-18z" fill="#C9C6BD"/>'; }) + '<path d="M60 770H640V806H60zM30 806H670V846H30zM0 846H700V900H0z" fill="#6C7788"/>'),
    view(["#26365C", "#E88B5A"], '<circle cx="350" cy="470" r="84" fill="#FFD58A"/><path d="M0 640L150 520L300 640V900H0zM400 640L550 520L700 640V900H400z" fill="#2A2437"/><path d="M190 660L350 530L510 660V900H190z" fill="#17131F"/>' + many(3, function (i) { return '<path d="M' + (270 + i * 60) + ' 720h40v60h-40z" fill="#FFC65C"/>'; }) + '<path d="M60 700h50v60h-50zM590 700h50v60h-50z" fill="#FFC65C"/><path d="M420 540v-60h36v90z" fill="#17131F"/>'),
    view(["#0F4A3C", "#7FC29B"], many(9, function (i) { var h = 90 + i * 66; return '<path d="M' + (i * 80 - 6) + " " + (900 - h) + "h68v" + h + 'h-68z" fill="' + (i % 2 ? "#D9F2C9" : "#F2C14E") + '"/>'; }))
  ];
  if (hero) {
    row = document.createElement("div"); row.className = "tw-row";
    document.querySelectorAll(".nav a").forEach(function (a, i) {
      if (i >= VIEWS.length) return; // one window per drawing; "Free guide" stays in the menu
      var b = document.createElement("a"), s = document.createElement("span");
      b.href = a.getAttribute("href"); s.textContent = a.textContent; b.style.setProperty("--view", VIEWS[i % VIEWS.length]); b.append(s); row.append(b);
    });
    hero.append(row);
  }
  return { stop: function () { if (row) row.remove(); } };
};
