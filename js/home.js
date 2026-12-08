(function () {
  "use strict";

  var hero = window.Hero && Hero.get();
  var status = document.getElementById("hero-status");
  var change = document.getElementById("change-hero");
  var links = document.querySelectorAll("[data-level]");

  if (hero) {
    if (status) status.textContent = "現在的探險家：" + Hero.label();
    if (change) change.textContent = "更換主角";
    links.forEach(function (link) {
      var page = link.getAttribute("data-level");
      if (page) link.setAttribute("href", page);
    });
  } else if (status) {
    status.textContent = "進入關卡前，請先選擇主角。";
  }
})();
