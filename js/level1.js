(function () {
  "use strict";

  if (!window.Hero || Hero.require("level1.html")) return;

  var ART = "assets/worksheet/";
  var OBJ = "assets/objects/";
  var LEAD = "比較以下各組物件的重量，把答案圈起來。";

  function order(heavy, light) {
    var heavyFirst = Math.random() < 0.5;
    return {
      first: heavyFirst ? heavy : light,
      second: heavyFirst ? light : heavy,
      answer: heavyFirst ? "重" : "輕"
    };
  }

  function sentence(item, pair) {
    var picked = order(item.heavy, item.light);
    return {
      lead: LEAD,
      pair: pair,
      rows: [[
        { icon: picked.first.icon, alt: picked.first.name },
        { text: "比" },
        { icon: picked.second.icon, alt: picked.second.name },
        { hl: picked.answer },
        { text: "。" }
      ]],
      say: picked.first.name + "比" + picked.second.name + picked.answer + "。"
    };
  }

  var POOL = [
    sentence(
      {
        heavy: { name: "蘋果", icon: OBJ + "apple.png" },
        light: { name: "草莓", icon: ART + "strawberry.svg" }
      },
      [
        { src: ART + "strawberry.svg", alt: "草莓", name: "草莓", side: "左邊" },
        { src: OBJ + "apple.png", alt: "蘋果", name: "蘋果", side: "右邊" }
      ]
    ),
    sentence(
      {
        heavy: { name: "碗裝麵", icon: ART + "noodle.svg" },
        light: { name: "一包餅乾", icon: ART + "biscuit.svg" }
      },
      [
        { src: ART + "noodle.svg", alt: "碗裝麵", name: "碗裝麵", side: "左邊" },
        { src: ART + "biscuit.svg", alt: "一包餅乾", name: "一包餅乾", side: "右邊" }
      ]
    ),
    sentence(
      {
        heavy: { name: "西瓜", icon: OBJ + "watermelon.png" },
        light: { name: "蘋果", icon: OBJ + "apple.png" }
      },
      [
        { src: OBJ + "watermelon.png", alt: "西瓜", name: "西瓜", side: "左邊" },
        { src: OBJ + "apple.png", alt: "蘋果", name: "蘋果", side: "右邊" }
      ]
    ),
    sentence(
      {
        heavy: { name: "足球", icon: OBJ + "football.png" },
        light: { name: "乒乓球", icon: OBJ + "pingpong.png" }
      },
      [
        { src: OBJ + "pingpong.png", alt: "乒乓球", name: "乒乓球", side: "左邊" },
        { src: OBJ + "football.png", alt: "足球", name: "足球", side: "右邊" }
      ]
    ),
    sentence(
      {
        heavy: { name: "載滿書本的書包", icon: OBJ + "backpack.png" },
        light: { name: "字典", icon: OBJ + "dictionary.png" }
      },
      [
        { src: OBJ + "backpack.png", alt: "載滿書本的書包", name: "載滿書本的書包", side: "左邊" },
        { src: OBJ + "dictionary.png", alt: "字典", name: "字典", side: "右邊" }
      ]
    ),
    sentence(
      {
        heavy: { name: "字典", icon: OBJ + "dictionary.png" },
        light: { name: "擦膠", icon: OBJ + "eraser.png" }
      },
      [
        { src: OBJ + "eraser.png", alt: "擦膠", name: "擦膠", side: "左邊" },
        { src: OBJ + "dictionary.png", alt: "字典", name: "字典", side: "右邊" }
      ]
    ),
    sentence(
      {
        heavy: { name: "裝有水的水樽", icon: OBJ + "bottle.png" },
        light: { name: "鉛筆", icon: OBJ + "pencil.png" }
      },
      [
        { src: OBJ + "bottle.png", alt: "裝有水的水樽", name: "裝有水的水樽", side: "左邊" },
        { src: OBJ + "pencil.png", alt: "鉛筆", name: "鉛筆", side: "右邊" }
      ]
    )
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
