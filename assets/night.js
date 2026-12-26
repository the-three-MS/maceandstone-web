// The night page moves with the reader (tools/night.py). Without this file the page stands still and still works.
(function () {
  var calm = matchMedia("(prefers-reduced-motion:reduce)"), root = document.documentElement, hush = document.querySelector(".hush");
  var bar = document.querySelector(".contact-bar"), now = document.querySelector(".now"), near = [];
  function one(q) { return document.querySelector(q); }
  function all(q) { return Array.prototype.slice.call(document.querySelectorAll(q)); }

  // On a computer the small "Book a call" stays away from the big ones and from the form.
  var watch = new IntersectionObserver(function (es) {
    es.forEach(function (e) { near = near.filter(function (el) { return el !== e.target; }); if (e.isIntersecting) near.push(e.target); });
    bar.classList.toggle("on", !near.length);
  });
  all(".hero .go,.hour,.sums,.card,.dawn").forEach(function (el) { watch.observe(el); });

  var hero = one(".hero .digits"), sky = one(".hero .sky"), big = one(".yours .phone"), sun = one(".dawn .digits"), van = one(".van"), dawn = one(".dawn .sky");
  var stops = all("[data-min]"), leans = all(".hour .phone"), playing = false, asked = false;
  function part(v) { return Math.max(0, Math.min(1, v)); }

  // The clock stands still while a section is read and runs through the minutes on the way to the next. It ends at 7:00.
  function clock(y, high) {
    var last = document.body.scrollHeight - high, marks = stops.map(function (s) { return [s.getBoundingClientRect().top + y - high * .45, +s.dataset.min]; }), m = 0;
    marks[0][0] = 0; marks[marks.length - 1][0] = Math.min(marks[marks.length - 1][0], last);
    for (var i = 0; i < marks.length; i++) {
      var a = marks[i], b = marks[i + 1] || [last + 1, 432];
      if (y >= a[0]) m = a[1] + (b[1] - a[1]) * part(((y - a[0]) / Math.max(1, b[0] - a[0]) - .7) / .3);
    }
    var t = (23 * 60 + 48 + Math.floor(m)) % 1440, h = Math.floor(t / 60);
    now.firstElementChild.textContent = (h % 12 || 12) + ":" + ("0" + t % 60).slice(-2);
    now.lastElementChild.textContent = h < 12 ? "a.m." : "p.m.";
    // Only while it runs: a clock standing still would cover the text people read.
    now.classList.toggle("on", y > high * .5 && m % 1 > 0 && dawn.getBoundingClientRect().top > high * .7);
  }
  function draw() {
    asked = false;
    var y = scrollY, high = innerHeight, r;
    clock(y, high);
    if (!playing) return;
    hero.style.setProperty("--sink", (part(y / high) * 16).toFixed(2));                       // the moon goes down behind the roofs
    r = big.parentNode.getBoundingClientRect();
    big.style.setProperty("--k", (.45 + .55 * part((high - r.top) / (high * 1.05))).toFixed(3)); // the phone comes closer
    leans.forEach(function (p) { var b = p.parentNode.getBoundingClientRect(); p.style.setProperty("--lean", (Math.max(-1, Math.min(1, b.top / high)) * 6).toFixed(2)); });
    r = part((high - dawn.getBoundingClientRect().top) / (dawn.offsetHeight * .95));
    sun.style.setProperty("--rise", ((1 - r) * 26).toFixed(2));                                // the sun comes up
    van.style.setProperty("--drive", (Math.pow(1 - r, 1.4) * 80).toFixed(2));                    // the van arrives
  }
  function ask() { if (!asked) { asked = true; requestAnimationFrame(draw); } }
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  // By night the light in the sky follows the pointer.
  sky.addEventListener("pointermove", function (e) {
    if (!playing || e.pointerType !== "mouse") return;
    var b = sky.getBoundingClientRect();
    sky.style.setProperty("--mx", (e.clientX - b.left) + "px"); sky.style.setProperty("--my", (e.clientY - b.top) + "px");
  });

  function set(play) {
    playing = play;
    hush.setAttribute("aria-pressed", play ? "false" : "true");
    root.classList.toggle("still", !play);
    one(".wait").classList.toggle("play", play);
    if (!play) [[hero, "--sink"], [big, "--k"], [sun, "--rise"], [van, "--drive"]].forEach(function (x) { x[0].style.removeProperty(x[1]); });
    ask();
  }
  hush.hidden = false;
  hush.addEventListener("click", function () { set(!playing); });
  calm.addEventListener("change", function () { set(!calm.matches); });
  set(!calm.matches);
})();
