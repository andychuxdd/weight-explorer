(function () {
  "use strict";

  if (!window.Hero || Hero.require("level2.html")) return;

  var POOL = [
    {
      lead: "觀察以下各天平，把答案圈起來。A 那邊向下。天平向下傾的一邊較重。",
      rows: [[{ text: "A 比 B" }, { hl: "重" }, { text: "。" }]],
      say: "A 那邊向下，所以 A 比 B 重。"
    },
    {
      lead: "觀察以下各天平，把答案圈起來。C 那邊向上。天平向下傾的一邊較重。",
      rows: [[{ text: "C 比 D" }, { hl: "輕" }, { text: "。" }]],
      say: "C 那邊向上，所以 C 比 D 輕。"
    },
    {
      lead: "比較 E、F 和 G。左天平 E 向上、F 向下，所以 F 比 E 重。右天平 G 向上、E 向下，所以 E 比 G 重。",
      rows: [
        [{ text: "最輕的是" }, { pick: ["E", "F", "G"], answer: "G" }, { text: "。" }],
        [{ text: "最重的是" }, { pick: ["E", "F", "G"], answer: "F" }, { text: "。" }]
      ],
      say: "G 最輕，F 最重。"
    }
  ];

  var host = document.getElementById("play");
  var submit = document.getElementById("ws-submit");
  var cursor = 0;
  var rounds = POOL.slice();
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

  rounds = shuffle(rounds);
  battle = Battle.create({
    total: rounds.length,
    bossSrc: "assets/battle/boss-balance.svg",
    winExtra: "你已用天平比較重量。",
    loseExtra: "請再看一次天平，然後重新挑戰。",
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
