(function () {
  "use strict";

  if (!window.Hero || Hero.require("level1.html")) return;

  var POOL = [
    {
      lead: "比較以下各組物件的重量，把答案圈起來。",
      rows: [[{ text: "草莓比蘋果" }, { hl: "輕" }, { text: "。" }]],
      say: "草莓比蘋果輕。"
    },
    {
      lead: "比較以下各組物件的重量，把答案圈起來。",
      rows: [[{ text: "碗裝麵比一包餅乾" }, { hl: "重" }, { text: "。" }]],
      say: "碗裝麵比一包餅乾重。"
    }
  ];

  var host = document.getElementById("play");
  var submit = document.getElementById("ws-submit");
  var cursor = 0;
  var rounds = [];
  var battle;

  function shuffle(list) {
    var copy = list.slice();
    var i;
    for (i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  rounds = shuffle(POOL);
  battle = Battle.create({
    total: rounds.length,
    bossSrc: "assets/battle/boss-feel-idle.png",
    bossPoses: {
      idle: "assets/battle/boss-feel-idle.png",
      attack: "assets/battle/boss-feel-attack.png",
      hit: "assets/battle/boss-feel-hit.png"
    },
    winExtra: "你已比較物件的重量。",
    loseExtra: "請再比較一次，然後重新挑戰。",
    onNext: show
  });

  function show() {
    battle.showPill();
    Sheet.show(host, rounds[cursor]);
    cursor += 1;
  }

  submit.addEventListener("click", function () {
    if (battle.busy()) return;
    var result = Sheet.grade(host);
    if (result.empty) {
      battle.note("請先圈選答案，再按確定。");
      return;
    }
    battle.grade(result.ok, rounds[cursor - 1].say);
  });

  show();
})();
