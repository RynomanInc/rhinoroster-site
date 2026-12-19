(function () {
  "use strict";

  /* Homepage sample: pick an agency, switch services on or off. No data leaves the page. */

  var panel = document.getElementById("miy-panel");
  if (!panel) return;

  var side = document.getElementById("miy-side");
  var agency = document.getElementById("miy-agency");
  var brands = panel.querySelectorAll(".miy-brand");
  var switches = panel.querySelectorAll(".miy-switch");
  var color = "#00203c";

  function paint() {
    side.style.background = color;
    Array.prototype.forEach.call(switches, function (sw) {
      var on = sw.getAttribute("aria-checked") === "true";
      sw.style.background = on ? color : "";
      var row = panel.querySelector(".miy-nav [data-feat='" + sw.getAttribute("data-feat") + "']");
      if (row) row.hidden = !on;
    });
  }

  Array.prototype.forEach.call(brands, function (btn) {
    btn.addEventListener("click", function () {
      Array.prototype.forEach.call(brands, function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      color = btn.getAttribute("data-color");
      agency.textContent = btn.getAttribute("data-name");
      paint();
    });
  });

  Array.prototype.forEach.call(switches, function (sw) {
    sw.addEventListener("click", function () {
      sw.setAttribute("aria-checked", sw.getAttribute("aria-checked") === "true" ? "false" : "true");
      paint();
    });
  });

  paint();
})();
