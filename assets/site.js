// Mace and Stone — small progressive enhancements. The site works without this file.
(function () {
  // AI referrals (AEO tip 24): log visits that come from AI assistants as their own Umami
  // event, "ai-referral", so they don't disappear inside "organic". Umami also keeps the raw referrer.
  try {
    var AI = [["chatgpt.com", "ChatGPT"], ["chat.openai.com", "ChatGPT"], ["perplexity.ai", "Perplexity"],
              ["gemini.google.com", "Gemini"], ["copilot.microsoft.com", "Copilot"], ["claude.ai", "Claude"],
              ["you.com", "You.com"], ["phind.com", "Phind"]];
    var ref = (document.referrer || "").toLowerCase();
    var utm = (new URLSearchParams(location.search).get("utm_source") || "").toLowerCase();
    var hit = AI.filter(function (a) { return ref.indexOf(a[0]) !== -1 || utm.indexOf(a[0].split(".")[0]) !== -1; })[0];
    if (hit) {
      var send = function () { if (window.umami) window.umami.track("ai-referral", { source: hit[1], page: location.pathname }); };
      if (window.umami) send(); else window.addEventListener("load", send);
    }
  } catch (err) { /* analytics must never break the page */ }

  // "Change style" button: a random style the visitor hasn't seen yet, without a reload. The choice lasts until the tab is
  // closed (sessionStorage). The small script in <head> applies it on the next pages before anything is drawn.
  (function () {
    var btn = document.querySelector(".look-btn"), status = document.querySelector(".look-status"), root = document.documentElement;
    if (!btn || !status) return;
    var looks = JSON.parse(btn.dataset.looks), base = btn.dataset.base; // [{id, name, bg}], the original first with id ""
    var theme = document.querySelector('meta[name="theme-color"]');
    var store = {
      get: function (k) { try { return sessionStorage.getItem(k) || ""; } catch (err) { return ""; } },
      set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (err) { /* private mode: lasts for this page only */ } }
    };
    function current() { return root.dataset.look || ""; }
    function find(id) { return looks.filter(function (l) { return l.id === id; })[0]; }
    function tint() { theme.content = find(current()).bg; }

    // Living styles bring a small script of their own (tools/looks/). It loads with the style and is stopped when the style goes.
    var live = null;
    function play() {
      var id = current(), all = window.MSLooks = window.MSLooks || {};
      if (live) { live.stop(); live = null; }
      if (!find(id).js) return;
      function start() { if (!live && current() === id && all[id]) live = all[id](); }
      if (all[id]) return start();
      var s = document.createElement("script");
      s.src = base + id + ".js?v=" + btn.dataset.v; s.onload = start;
      document.head.appendChild(s);
    }

    // Keep what the visitor is reading in place: the styles have different heights.
    function anchor() {
      var top = document.querySelector(".site-top").offsetHeight;
      return Array.prototype.filter.call(document.querySelectorAll("main>section"), function (s) {
        return s.getBoundingClientRect().bottom > top + 40; })[0];
    }

    function apply(id, done) {
      var old = document.getElementById("look-css"), link = null;
      function swap() {
        var el = window.scrollY > 40 ? anchor() : null, box = el && el.getBoundingClientRect(), part = el && box.top / box.height;
        if (link) { link.media = "all"; link.id = "look-css"; }
        if (old) old.remove();
        if (id) root.dataset.look = id; else delete root.dataset.look;
        tint(); play();
        if (el) {
          box = el.getBoundingClientRect();
          window.scrollTo({ top: window.scrollY + box.top - part * box.height, behavior: "instant" });
        }
      }
      function show() {
        store.set("look", id);
        var calm = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
        if (document.startViewTransition && !calm) document.startViewTransition(swap); else swap();
        done(true);
      }
      if (!id) return show();
      link = document.createElement("link");
      link.rel = "stylesheet"; link.media = "print"; // loads without showing; swap() switches it on
      link.href = base + id + ".css?v=" + btn.dataset.v;
      link.onload = function () { link.onload = null; show(); };
      link.onerror = function () { link.remove(); done(false); };
      (old || document.querySelector('link[href*="site.css"]')).after(link);
    }

    function change(id) {
      if (id === current() || btn.getAttribute("aria-busy") === "true") return;
      var page = find(id).page;
      if (page || find(current()).page) { // the bold page (tools/bold.py) is a page of its own: go there, or from there to the homepage
        if (!page) store.set("look", id);
        if (window.umami) window.umami.track("change-style", { style: id || "original" });
        location.href = base + (page || "../../");
        return;
      }
      btn.setAttribute("aria-busy", "true");
      apply(id, function (ok) {
        btn.removeAttribute("aria-busy");
        if (!ok) return;
        if (window.umami) window.umami.track("change-style", { style: id || "original" });
        status.textContent = id ? "Style: " + find(id).name : "Back to our own style"; // for screen readers, not shown
      });
    }

    // The die on the button: each press rolls another number, at random, never the one it shows now. The number stays on the next pages.
    var die = btn.querySelector("svg"), dots = { 1: [8, 8], 2: [4.5, 4.5, 11.5, 11.5], 3: [4.5, 4.5, 8, 8, 11.5, 11.5],
      4: [4.5, 4.5, 11.5, 4.5, 4.5, 11.5, 11.5, 11.5], 5: [4.5, 4.5, 11.5, 4.5, 8, 8, 4.5, 11.5, 11.5, 11.5],
      6: [4.5, 4, 11.5, 4, 4.5, 8, 11.5, 8, 4.5, 12, 11.5, 12] };
    function face(n) {
      var d = "M3 1h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z";
      for (var i = 0; i < dots[n].length; i += 2) d += "M" + dots[n][i] + " " + (dots[n][i + 1] - 1.3) + "a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z";
      die.firstElementChild.setAttribute("d", d);
      die.dataset.n = n;
    }
    function roll() {
      var n = 1 + Math.floor(Math.random() * 5);
      if (n >= +die.dataset.n) n++; // skips the number it shows now; the other five are equally likely
      store.set("look-die", n);
      face(n);
      if (die.animate && !window.matchMedia("(prefers-reduced-motion:reduce)").matches) die.animate({ rotate: ["-360deg", "0deg"] }, { duration: 500, easing: "ease-out" });
    }
    face(dots[store.get("look-die")] ? store.get("look-die") : 3);

    btn.addEventListener("click", function () {
      if (btn.getAttribute("aria-busy") !== "true") roll();
      var seen = store.get("look-seen").split(",");
      seen.push(current() || "original");
      var left = looks.filter(function (l) { return seen.indexOf(l.id || "original") === -1; });
      if (!left.length) { // seen them all: start again, but never the same one twice in a row
        seen = [current() || "original"];
        left = looks.filter(function (l) { return l.id !== current(); });
      }
      store.set("look-seen", seen.filter(Boolean).join(","));
      // Clearly different from this one: another page tone (t) and other letters (f); when none is left, the tone counts more.
      var now = find(current());
      function other(keys) { return left.filter(function (l) { return keys.every(function (k) { return l[k] !== now[k]; }); }); }
      left = [["t", "f"], ["t"], ["f"], []].map(other).filter(function (l) { return l.length; })[0];
      change(left[Math.floor(Math.random() * left.length)].id);
    });
    document.querySelectorAll("[data-look-reset]").forEach(function (b) {
      b.addEventListener("click", function () { change(""); btn.focus({ preventScroll: true }); });
    });
    // Back button: the browser may bring back a page as it was before the style changed.
    window.addEventListener("pageshow", function (e) { if (e.persisted && !find(current()).page && find(store.get("look"))) change(store.get("look")); });
    tint(); play();
  })();

  // Industry tabs (home page pricing). Without JS, all three panels show one after another.
  document.querySelectorAll("[data-tabs]").forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) tabs[i].focus();
      document.querySelectorAll("[data-niche-label]").forEach(function (el) { el.textContent = tabs[i].dataset.label; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i, false); });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length, k = e.key;
        if (k === "ArrowRight") { e.preventDefault(); select((i + 1) % n, true); }
        if (k === "ArrowLeft") { e.preventDefault(); select((i - 1 + n) % n, true); }
        if (k === "Home") { e.preventDefault(); select(0, true); }
        if (k === "End") { e.preventDefault(); select(n - 1, true); }
      });
    });
    root.hidden = false;
    select(0, false);
  });

  // Free-mockup form: posts to the endpoint in data-endpoint (set in tools/build.py).
  document.querySelectorAll("form[data-endpoint]").forEach(function (form) {
    var status = form.querySelector(".form-status");
    form.addEventListener("submit", function (e) {
      var endpoint = form.dataset.endpoint;
      if (!endpoint) return; // no endpoint configured: fall back to the form's normal action
      e.preventDefault();
      if (!form.reportValidity()) return;
      var btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      status.className = "form-status";
      status.textContent = "Sending…";
      fetch(endpoint, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .then(function () {
          form.reset();
          status.className = "form-status ok";
          status.textContent = "Thanks, your request is in.";
          var done = form.querySelector(".form-done");
          if (done) done.hidden = false;
          if (window.umami) window.umami.track(form.dataset.event || "mockup-request");
        })
        .catch(function () {
          status.className = "form-status err";
          status.textContent = "That didn't go through. Please try again, or email hello@maceandstone.com.";
        })
        .finally(function () { btn.disabled = false; });
    });
  });
})();
