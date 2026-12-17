(function () {
  "use strict";

  if (!window.Hero || Hero.require("level2.html")) return;

  var ART = "assets/worksheet/";
  var HINT = "天平向下傾的一邊較重；保持水平即兩邊一樣重。";

  function balanceQuestion(heavy, light, fig) {
    var heavyFirst = Math.random() < 0.5;
    var first = heavyFirst ? heavy : light;
    var second = heavyFirst ? light : heavy;
    var answer = heavyFirst ? "重" : "輕";
    return {
      lead: "觀察以下各天平，把答案圈起來。",
      hint: HINT,
      figs: [fig],
      rows: [[{ text: first + " 比 " + second }, { hl: answer }, { text: "。" }]],
      say: first + " 比 " + second + " " + answer + "。"
    };
  }

  function tripleQuestion(names, lightest, heaviest, figs) {
    return {
      lead: "觀察以下各天平，把答案圈起來。",
      figs: figs,
      rows: [
        [{ text: "比較 " + names[0] + "、" + names[1] + " 和 " + names[2] + " 三件物件的重量。" }],
        [{ text: "最輕的是" }, { pick: names, answer: lightest }, { text: "。" }],
        [{ text: "最重的是" }, { pick: names, answer: heaviest }, { text: "。" }]
      ],
      say: lightest + " 最輕，" + heaviest + " 最重。"
    };
  }

  var POOL = [
    balanceQuestion("A", "B", { src: ART + "bal-ab.svg", alt: "天平，一邊標示 A，另一邊標示 B" }),
    balanceQuestion("D", "C", { src: ART + "bal-cd.svg", alt: "天平，一邊標示 C，另一邊標示 D" }),
    tripleQuestion(
      ["E", "F", "G"],
      "G",
      "F",
      [
        { src: ART + "bal-ef.svg", alt: "天平，一邊標示 E，另一邊標示 F" },
        { src: ART + "bal-ge.svg", alt: "天平，一邊標示 G，另一邊標示 E" }
      ]
    ),
    {
      lead: "觀察以下天平，把答案圈起來。",
      hint: HINT,
      figs: [{ src: ART + "bal-hk.svg", alt: "天平，一邊標示 H，另一邊標示 K，天平保持水平" }],
      rows: [[
        { text: "H 和 K 比較：" },
        { pick: ["H 較重", "K 較重", "一樣重"], answer: "一樣重" },
        { text: "。" }
      ]],
      say: "天平保持水平，所以 H 和 K 一樣重。"
    },
    balanceQuestion("Q", "P", { src: ART + "bal-pq.svg", alt: "天平，一邊標示 P，另一邊標示 Q" }),
    tripleQuestion(
      ["L", "M", "N"],
      "N",
      "L",
      [
        { src: ART + "bal-lm.svg", alt: "天平，一邊標示 L，另一邊標示 M" },
        { src: ART + "bal-mn.svg", alt: "天平，一邊標示 M，另一邊標示 N" }
      ]
    ),
    tripleQuestion(
      ["X", "Y", "Z"],
      "Y",
      "Z",
      [
        { src: ART + "bal-xy.svg", alt: "天平，一邊標示 X，另一邊標示 Y" },
        { src: ART + "bal-xz.svg", alt: "天平，一邊標示 X，另一邊標示 Z" }
      ]
    )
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
    hp: rounds.length,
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
