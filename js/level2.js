(function () {
  "use strict";

  if (!window.Hero || Hero.require("level2.html")) return;

  var ITEMS = {
    ball: { name: "足球", src: "assets/objects/football.svg" },
    ping: { name: "乒乓球", src: "assets/objects/pingpong.svg" },
    melon: { name: "西瓜", src: "assets/objects/watermelon.svg" },
    apple: { name: "蘋果", src: "assets/objects/apple.svg" },
    eraser: { name: "橡皮擦", src: "assets/objects/eraser.svg" },
    bottle: { name: "水樽", src: "assets/objects/bottle.svg" },
    pencil: { name: "鉛筆", src: "assets/objects/pencil.svg" }
  };

  var ROUNDS = [
    { a: "melon", b: "apple", heavy: "a" },
    { a: "ball", b: "ping", heavy: "a" },
    { a: "apple", b: "apple", heavy: "same" },
    { a: "bottle", b: "pencil", heavy: "a" },
    { a: "eraser", b: "melon", heavy: "b" }
  ];

  var bal = document.getElementById("bal");
  var current = null;
  var roundCursor = 0;
  var battle;

  function deal(round) {
    if (round.heavy === "same") {
      return {
        left: ITEMS[round.a],
        right: ITEMS[round.b],
        heavy: "same",
        tilt: 0,
        say: "天平保持水平，所以兩邊一樣重。"
      };
    }
    var swap = Math.random() < 0.5;
    var left = ITEMS[swap ? round.b : round.a];
    var right = ITEMS[swap ? round.a : round.b];
    var heavyId = round.heavy === "a" ? round.a : round.b;
    var heavy = (swap ? round.b : round.a) === heavyId ? "left" : "right";
    return {
      left: left,
      right: right,
      heavy: heavy,
      tilt: heavy === "left" ? -1 : 1,
      say: heavy === "left" ? "左邊向下，所以左邊較重。" : "右邊向下，所以右邊較重。"
    };
  }

  function paint(side, item) {
    var img = document.getElementById("img-" + side);
    var name = document.getElementById("name-" + side);
    img.src = item.src;
    img.alt = item.name;
    img.setAttribute("data-object", item.name);
    name.textContent = item.name;
  }

  function clearMarks() {
    document.querySelectorAll("[data-choice]").forEach(function (el) {
      el.classList.remove("is-right", "is-wrong", "is-picked");
      el.disabled = false;
    });
  }

  function showRound() {
    current = deal(ROUNDS[roundCursor]);
    roundCursor += 1;
    battle.showPill();
    paint("left", current.left);
    paint("right", current.right);
    bal.style.setProperty("--tilt", String(current.tilt));
    bal.setAttribute("data-tilt", String(current.tilt));
    var state = current.tilt < 0 ? "天平左邊較低" : current.tilt > 0 ? "天平右邊較低" : "天平保持水平";
    bal.setAttribute("aria-label", state + "。物件放在碟的中間。");
    clearMarks();
  }

  battle = Battle.create({
    total: ROUNDS.length,
    bossSrc: "assets/battle/boss-balance.svg",
    winExtra: "天平魔王被你比下去了。",
    loseExtra: "再看一看天平，就可以再挑戰。",
    onNext: function () { showRound(); }
  });

  function choose(side) {
    if (battle.busy() || !current) return;
    if (side !== "left" && side !== "right" && side !== "same") return;
    var correct = side === current.heavy;
    document.querySelectorAll("[data-choice]").forEach(function (el) {
      el.disabled = true;
      var value = el.getAttribute("data-choice");
      if (value === current.heavy) el.classList.add("is-right");
      if (value === side) {
        el.classList.add("is-picked");
        if (!correct) el.classList.add("is-wrong");
      }
    });
    battle.grade(correct, current.say);
  }

  document.getElementById("choices").addEventListener("click", function (event) {
    var button = event.target.closest("[data-choice]");
    if (!button || button.disabled) return;
    choose(button.getAttribute("data-choice"));
  });

  showRound();
})();
