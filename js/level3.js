(function () {
  "use strict";

  if (!window.Hero || Hero.require("level3.html")) return;

  var ART = "assets/worksheet/";

  function choice(label, file) {
    return { label: label, icon: ART + file };
  }

  function blocks() {
    var cucumber = { name: "黃瓜", icon: ART + "cucumber.svg", wide: true };
    var chili = { name: "辣椒", icon: ART + "chili.svg", wide: false };
    var heavyFirst = Math.random() < 0.5;
    var first = heavyFirst ? cucumber : chili;
    var second = heavyFirst ? chili : cucumber;
    var answer = heavyFirst ? "重" : "輕";
    return {
      lead: "看看以下各天平，回答以下各題。",
      figs: [
        { src: ART + "bal-cucumber.svg", alt: "天平，一邊是黃瓜，另一邊是積木" },
        { src: ART + "bal-chili.svg", alt: "天平，一邊是辣椒，另一邊是積木" }
      ],
      rows: [
        [{ icon: cucumber.icon, alt: "黃瓜", wide: true }, { text: "重" }, { blank: "8", suffix: "塊積木。" }],
        [{ icon: chili.icon, alt: "辣椒" }, { text: "重" }, { blank: "4", suffix: "塊積木。" }],
        [
          { icon: first.icon, alt: first.name, wide: first.wide },
          { text: first.name + "比" },
          { icon: second.icon, alt: second.name, wide: second.wide },
          { hl: answer },
          { blank: "4", suffix: "塊積木。" }
        ]
      ],
      say: "黃瓜重 8 塊積木，辣椒重 4 塊積木。" + first.name + "比" + second.name + answer + " 4 塊積木。"
    };
  }

  var POOL = [
    blocks(),
    {
      lead: "選一個較合適的自訂單位。",
      figs: [
        { src: ART + "bal-clips.svg", alt: "天平，一邊是水樽，另一邊是萬字夾", cap: "水樽和萬字夾平衡" },
        { src: ART + "bal-staples.svg", alt: "天平，一邊是水樽，另一邊是釘書機", cap: "水樽和釘書機平衡" }
      ],
      rows: [[
        { text: "用" },
        { pick: [choice("萬字夾", "clip.svg"), choice("釘書機", "staple.svg")], answer: "釘書機" },
        { text: "來量度" },
        { icon: ART + "bottle.svg", alt: "水樽" },
        { text: "的重量較合適。" }
      ]],
      say: "用釘書機來量度水樽的重量較合適。"
    },
    {
      lead: "選一個較合適的自訂單位。",
      rows: [[
        { text: "用" },
        { pick: [choice("一包豆", "beans.svg"), choice("一盒豆漿", "soymilk.svg")], answer: "一包豆" },
        { text: "來量度" },
        { icon: ART + "drink.svg", alt: "飲品樽" },
        { text: "的重量較合適。" }
      ]],
      say: "用一包豆來量度飲品樽的重量較合適。"
    },
    {
      lead: "選一個較合適的自訂單位。",
      rows: [[
        { text: "用" },
        { pick: [choice("硬幣", "coin.svg"), choice("報紙", "newspaper.svg")], answer: "硬幣" },
        { text: "來量度" },
        { icon: ART + "piggy.svg", alt: "錢罌" },
        { text: "的重量較合適。" }
      ]],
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
