(function (root) {
  "use strict";

  var KEY = "weight-hero";

  function read() {
    try {
      var value = sessionStorage.getItem(KEY);
      return value === "girl" || value === "boy" ? value : "";
    } catch (err) {
      return "";
    }
  }

  var Hero = {
    get: read,
    set: function (id) {
      if (id !== "boy" && id !== "girl") return;
      try { sessionStorage.setItem(KEY, id); } catch (err) {}
    },
    label: function () {
      var id = read();
      if (id === "girl") return "女探險家（校服）";
      if (id === "boy") return "男探險家（校服）";
      return "";
    },
    src: function (pose) {
      var name = pose === "attack" || pose === "hit" ? pose : "idle";
      var who = read() === "girl" ? "player-girl" : "player-boy";
      return "assets/battle/" + who + "-" + name + ".png";
    },
    require: function (page) {
      if (read()) return false;
      var next = page || "level1.html";
      location.replace("select.html?next=" + encodeURIComponent(next));
      return true;
    }
  };

  function paint() {
    var label = Hero.label();
    var img = document.getElementById("battle-player");
    if (img && read()) {
      img.src = Hero.src("idle");
      img.alt = label;
    }
    var name = document.getElementById("player-label");
    if (name && label) {
      var shortName = read() === "girl" ? "女探險家" : "男探險家";
      name.textContent = shortName;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paint);
  else paint();

  root.Hero = Hero;
})(window);
