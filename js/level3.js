(function () {
  "use strict";

  if (!window.Hero || Hero.require("level3.html")) return;

  var POOL = [
    {
      lead: "看看以下各天平，回答以下各題。",
      rows: [
        [{ text: "黃瓜重" }, { blank: "8", suffix: "塊積木。" }],
        [{ text: "辣椒重" }, { blank: "4", suffix: "塊積木。" }],
        [{ text: "黃瓜比辣椒" }, { hl: "重" }, { blank: "4", suffix: "塊積木。" }]
      ],
      say: "黃瓜重 8 塊積木，辣椒重 4 塊積木。黃瓜比辣椒重 4 塊積木。"
    },
    {
      lead: "選一個較合適的自訂單位。",
      rows: [[{ text: "用" }, { pick: ["萬字夾", "釘書機"], answer: "釘書機" }, { text: "來量度水樽的重量較合適。" }]],
      say: "用釘書機來量度水樽的重量較合適。"
    },
    {
      lead: "選一個較合適的自訂單位。",
      rows: [[{ text: "用" }, { pick: ["一包豆", "一盒豆漿"], answer: "一包豆" }, { text: "來量度飲品樽的重量較合適。" }]],
      say: "用一包豆來量度飲品樽的重量較合適。"
    },
    {
      lead: "選一個較合適的自訂單位。",
      rows: [[{ text: "用" }, { pick: ["硬幣", "報紙"], answer: "硬幣" }, { text: "來量度錢罌的重量較合適。" }]],
      say: "用硬幣來量度錢罌的重量較合適。"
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
    bossSrc: "assets/battle/boss-weight.svg",
    winExtra: "你已用自訂單位量度和比較。",
    loseExtra: "請再用相同的單位試一次。",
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
      battle.note("請先填寫或圈選答案，再按確定。");
      return;
    }
    battle.grade(result.ok, rounds[cursor - 1].say);
  });

  show();
})();
