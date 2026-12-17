(function () {
  "use strict";

  if (!window.Hero || Hero.require("level3.html")) return;

  var ART = "assets/worksheet/";
  var OBJ = "assets/objects/";

  function choice(label, path) {
    var src = path.indexOf("/") >= 0 ? path : ART + path;
    return { label: label, icon: src };
  }

  function blockCompare(heavy, light, figs) {
    var heavyFirst = Math.random() < 0.5;
    var first = heavyFirst ? heavy : light;
    var second = heavyFirst ? light : heavy;
    var answer = heavyFirst ? "重" : "輕";
    var diff = String(Number(heavy.blocks) - Number(light.blocks));
    return {
      lead: "看看以下各天平，回答以下各題。",
      figs: figs,
      rows: [
        [{ icon: heavy.icon, alt: heavy.name, wide: heavy.wide }, { text: "重" }, { blank: String(heavy.blocks), suffix: "塊積木。" }],
        [{ icon: light.icon, alt: light.name, wide: light.wide }, { text: "重" }, { blank: String(light.blocks), suffix: "塊積木。" }],
        [
          { icon: first.icon, alt: first.name, wide: first.wide },
          { text: "比" },
          { icon: second.icon, alt: second.name, wide: second.wide },
          { hl: answer },
          { blank: diff, suffix: "塊積木。" }
        ]
      ],
      say: heavy.name + "重 " + heavy.blocks + " 塊積木，" + light.name + "重 " + light.blocks + " 塊積木。" + first.name + "比" + second.name + answer + " " + diff + " 塊積木。"
    };
  }

  var POOL = [
    blockCompare(
      { name: "黃瓜", icon: ART + "cucumber.svg", blocks: 8, wide: true },
      { name: "辣椒", icon: ART + "chili.svg", blocks: 4, wide: false },
      [
        { src: ART + "bal-cucumber.svg", alt: "天平，一邊是黃瓜，另一邊是積木" },
        { src: ART + "bal-chili.svg", alt: "天平，一邊是辣椒，另一邊是積木" }
      ]
    ),
    blockCompare(
      { name: "梨", icon: ART + "pear.svg", blocks: 6, wide: false },
      { name: "香蕉", icon: ART + "banana.svg", blocks: 3, wide: true },
      [
        { src: ART + "bal-pear.svg", alt: "天平，一邊是梨，另一邊是積木" },
        { src: ART + "bal-banana.svg", alt: "天平，一邊是香蕉，另一邊是積木" }
      ]
    ),
    blockCompare(
      { name: "茄子", icon: ART + "eggplant.svg", blocks: 7, wide: true },
      { name: "番茄", icon: ART + "tomato.svg", blocks: 5, wide: false },
      [
        { src: ART + "bal-eggplant.svg", alt: "天平，一邊是茄子，另一邊是積木" },
        { src: ART + "bal-tomato.svg", alt: "天平，一邊是番茄，另一邊是積木" }
      ]
    ),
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
    },
    {
      lead: "選一個較合適的自訂單位。",
      rows: [[
        { text: "用" },
        { pick: [choice("擦膠", OBJ + "eraser.png"), choice("書包", OBJ + "backpack.png")], answer: "擦膠" },
        { text: "來量度" },
        { icon: ART + "pencilcase.svg", alt: "鉛筆盒", wide: true },
        { text: "的重量較合適。" }
      ]],
      say: "用擦膠來量度鉛筆盒的重量較合適。"
    },
    {
      lead: "選一個較合適的自訂單位。",
      rows: [[
        { text: "用" },
        { pick: [choice("萬字夾", "clip.svg"), choice("蘋果", OBJ + "apple.png")], answer: "蘋果" },
        { text: "來量度" },
        { icon: OBJ + "watermelon.png", alt: "西瓜" },
        { text: "的重量較合適。" }
      ]],
      say: "用蘋果來量度西瓜的重量較合適。"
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
    hp: rounds.length,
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
