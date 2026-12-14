(function () {
  "use strict";

  if (!window.Hero || Hero.require("level1.html")) return;

  var ART = "assets/worksheet/";
  var APPLE = "assets/objects/apple.png";

  var POOL = [
    {
      lead: "比較以下各組物件的重量，把答案圈起來。",
      pair: [
        { src: ART + "strawberry.svg", alt: "草莓", name: "草莓", side: "左邊" },
        { src: APPLE, alt: "蘋果", name: "蘋果", side: "右邊" }
      ],
      rows: [[
        { icon: ART + "strawberry.svg", alt: "草莓" },
        { text: "比" },
        { icon: APPLE, alt: "蘋果" },
        { hl: "輕" },
        { text: "。" }
      ]],
      say: "草莓比蘋果輕。"
    },
    {
      lead: "比較以下各組物件的重量，把答案圈起來。",
      pair: [
        { src: ART + "noodle.svg", alt: "碗裝麵", name: "碗裝麵", side: "左邊" },
        { src: ART + "biscuit.svg", alt: "一包餅乾", name: "一包餅乾", side: "右邊" }
      ],
      rows: [[
        { icon: ART + "noodle.svg", alt: "碗裝麵" },
        { text: "比" },
        { icon: ART + "biscuit.svg", alt: "一包餅乾" },
        { hl: "重" },
        { text: "。" }
      ]],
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
