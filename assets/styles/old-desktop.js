// "Old Desktop": on a computer, every section is a window you can move by its title bar. The clock shows the visitor's own time.
(window.MSLooks = window.MSLooks || {})["old-desktop"] = function () {
  "use strict";
  var wide = matchMedia("(min-width:1000px)"), main = document.querySelector("main"), top = 1, held = null, moved = [];
  function down(e) {
    if (!wide.matches || e.button) return;
    var win = e.target.closest("main>section"); if (!win) return;
    if (e.clientY - win.getBoundingClientRect().top > 34) return; // only the title bar
    e.preventDefault();
    held = { win: win, x: e.clientX - (win.msX || 0), y: e.clientY - (win.msY || 0) };
    if (moved.indexOf(win) < 0) moved.push(win);
    win.style.zIndex = ++top;
  }
  function drag(e) {
    if (!held) return;
    held.win.msX = e.clientX - held.x; held.win.msY = e.clientY - held.y;
    held.win.style.translate = held.win.msX + "px " + held.win.msY + "px";
  }
  function up() { held = null; }
  main.addEventListener("pointerdown", down); addEventListener("pointermove", drag); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  var clock = document.createElement("span"); clock.className = "od-clock"; clock.setAttribute("aria-hidden", "true");
  function tick() { clock.textContent = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }
  tick(); document.querySelector(".site-head").append(clock);
  var timer = setInterval(tick, 10000);
  return { stop: function () {
    clearInterval(timer); clock.remove(); main.removeEventListener("pointerdown", down);
    removeEventListener("pointermove", drag); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
    moved.forEach(function (w) { w.style.translate = w.style.zIndex = ""; w.msX = w.msY = 0; });
  } };
};
