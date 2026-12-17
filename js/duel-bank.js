(function (root) {
  "use strict";

  var DUEL = "assets/duel/";
  var ART = "assets/worksheet/";
  var OBJ = "assets/objects/";

  function pick(label, icon) {
    return { label: label, icon: icon };
  }

  function q(id, stem, choices, answer, explain, media) {
    var item = {
      id: id,
      stem: stem,
      choices: choices,
      answer: answer,
      explain: explain
    };
    if (media) {
      if (media.fig) item.fig = media.fig;
      if (media.pair) item.pair = media.pair;
    }
    return item;
  }

  var questions = [
    q(
      "d1",
      "比較一個橙和一顆車厘子的重量，哪一件較重？",
      ["一個橙", "車厘子", "一樣重", "無法比較"],
      0,
      "一個橙比一顆車厘子重。",
      { pair: [{ src: DUEL + "orange.svg", alt: "橙", name: "橙" }, { src: DUEL + "cherry.svg", alt: "車厘子", name: "車厘子" }] }
    ),
    q(
      "d2",
      "比較一隻波鞋和一隻襪子的重量，哪一件較輕？",
      ["波鞋", "襪子", "一樣重", "無法比較"],
      1,
      "一隻襪子比一隻波鞋輕。",
      { pair: [{ src: DUEL + "shoe.svg", alt: "波鞋", name: "波鞋" }, { src: DUEL + "sock.svg", alt: "襪子", name: "襪子" }] }
    ),
    q(
      "d3",
      "比較一個保齡球和一個氣球的重量，哪一件較重？",
      ["保齡球", "氣球", "一樣重", "無法比較"],
      0,
      "保齡球比氣球重得多。",
      { pair: [{ src: DUEL + "bowling.svg", alt: "保齡球", name: "保齡球" }, { src: DUEL + "balloon.svg", alt: "氣球", name: "氣球" }] }
    ),
    q(
      "d4",
      "比較一枝膠水和一張紙巾的重量，哪一件較輕？",
      ["膠水", "一樣重", "紙巾", "無法比較"],
      2,
      "一張紙巾比一枝膠水輕。",
      { pair: [{ src: DUEL + "glue.svg", alt: "膠水", name: "膠水" }, { src: DUEL + "tissue.svg", alt: "紙巾", name: "紙巾" }] }
    ),
    q(
      "b1",
      "觀察天平，R 和 S 哪一件較重？",
      ["R 較重", "S 較重", "一樣重", "無法比較"],
      1,
      "天平右邊向下傾，所以 S 比 R 重。",
      { fig: { src: DUEL + "duel-bal-rs.svg", alt: "天平，R 向上升，S 向下傾" } }
    ),
    q(
      "b2",
      "觀察天平，T 和 U 哪一件較輕？",
      ["T 較輕", "U 較輕", "一樣重", "無法比較"],
      1,
      "天平右邊向上升，所以 U 比 T 輕。",
      { fig: { src: DUEL + "duel-bal-tu.svg", alt: "天平，T 向下傾，U 向上升" } }
    ),
    q(
      "b3",
      "觀察天平，V 和 W 的重量怎樣？",
      ["V 較重", "W 較重", "一樣重", "無法比較"],
      2,
      "天平保持水平，所以 V 和 W 一樣重。",
      { fig: { src: DUEL + "duel-bal-vw.svg", alt: "天平，V 和 W 保持水平" } }
    ),
    q(
      "b4",
      "甲比乙重，乙比丙重。甲、乙、丙中，哪一件最重？",
      ["甲", "乙", "丙", "一樣重"],
      0,
      "甲比乙重，乙又比丙重，所以甲最重。"
    ),
    q(
      "b5",
      "丁比戊輕，己比丁輕。丁、戊、己中，哪一件最輕？",
      ["丁", "戊", "己", "一樣重"],
      2,
      "己比丁輕，丁又比戊輕，所以己最輕。"
    ),
    q(
      "u1",
      "觀察天平，一條粟米重多少塊積木？",
      ["3 塊", "4 塊", "5 塊", "6 塊"],
      2,
      "天平保持水平，右邊有 5 塊積木，所以粟米重 5 塊積木。",
      { fig: { src: DUEL + "duel-bal-corn.svg", alt: "天平，一邊是粟米，另一邊是 5 塊積木" } }
    ),
    q(
      "u2",
      "蜜瓜重 9 塊積木，奇異果重 2 塊積木。蜜瓜比奇異果重多少塊？",
      ["5 塊", "7 塊", "9 塊", "11 塊"],
      1,
      "9 − 2 = 7，蜜瓜比奇異果重 7 塊積木。"
    ),
    q(
      "u3",
      "量度一隻毛公仔的重量，用哪一個自訂單位較合適？",
      [
        pick("頭髮", DUEL + "hair.svg"),
        pick("波子", DUEL + "marble.svg"),
        pick("餐桌", DUEL + "table.svg"),
        pick("雪櫃", DUEL + "fridge.svg")
      ],
      1,
      "頭髮太輕，餐桌和雪櫃太重，用波子來量度毛公仔較合適。",
      { fig: { src: DUEL + "teddy.svg", alt: "一隻毛公仔" } }
    ),
    q(
      "u4",
      "量度一張課室書桌的重量，用哪一個自訂單位較合適？",
      [
        pick("萬字夾", ART + "clip.svg"),
        pick("紙巾", DUEL + "tissue.svg"),
        pick("鉛筆", OBJ + "pencil.png"),
        pick("厚字典", OBJ + "dictionary.png")
      ],
      3,
      "書桌較重，用厚字典作自訂單位比萬字夾、紙巾或鉛筆更合適。",
      { fig: { src: DUEL + "desk.svg", alt: "一張課室書桌" } }
    ),
    q(
      "s1",
      "看圖讀出這串提子的重量：",
      ["100 g", "150 g", "250 g", "350 g"],
      1,
      "500 g 磅上，指針指著 150 g，所以這串提子重 150 g。",
      { fig: { src: DUEL + "duel-scale-500g-150g.svg", alt: "0 至 500 g 完整圓面磅，指針指著 150 g" } }
    ),
    q(
      "s2",
      "看圖讀出這個菠蘿的重量：",
      ["300 g", "500 g", "700 g", "900 g"],
      2,
      "1000 g 磅上，指針指著 700 g，所以這個菠蘿重 700 g。",
      { fig: { src: DUEL + "duel-scale-1000g-700g.svg", alt: "0 至 1000 g 完整圓面磅，指針指著 700 g" } }
    ),
    q(
      "s3",
      "看圖讀出這袋薯仔的重量：",
      ["1 kg", "2 kg", "3 kg", "4 kg"],
      2,
      "4 kg 磅上，指針指著 3 kg，所以這袋薯仔重 3 kg。",
      { fig: { src: DUEL + "duel-scale-4kg-3kg.svg", alt: "0 至 4 kg 完整圓面磅，指針指著 3 kg" } }
    ),
    q(
      "s4",
      "看圖讀出這條麵包的重量：",
      ["45 g", "405 g", "450 g", "540 g"],
      2,
      "電子磅顯示 450 g，所以這條麵包重 450 g。",
      { fig: { src: DUEL + "duel-digital-450g.svg", alt: "電子磅顯示 450 g" } }
    ),
    q(
      "k1",
      "5 公斤 ＝ ？（1 公斤 ＝ 1000 克）",
      ["50 克", "500 克", "5000 克", "50000 克"],
      2,
      "1 公斤 ＝ 1000 克，所以 5 公斤 ＝ 5000 克。"
    ),
    q(
      "k2",
      "4 公斤 250 克 ＝ ？",
      ["425 克", "4025 克", "4250 克", "42500 克"],
      2,
      "4 公斤 ＝ 4000 克，加上 250 克即 4250 克。"
    ),
    q(
      "k3",
      "8 kg 5 g ＝ ？",
      ["85 g", "805 g", "8005 g", "8500 g"],
      2,
      "8 kg ＝ 8000 g，加上 5 g 即 8005 g。"
    )
  ];

  function shuffle(list, rng) {
    var arr = list.slice();
    var random = rng || Math.random;
    for (var i = arr.length - 1; i > 0; i -= 1) {
      var j = Math.floor(random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function deal(rng) {
    return shuffle(questions, rng).slice(0, 5);
  }

  function score(state, side, choiceIndex) {
    if (state.closed || state.answered[side]) {
      return { accepted: false, state: state };
    }
    var foe = side === 0 ? 1 : 0;
    var next = {
      answer: state.answer,
      hp: state.hp.slice(),
      answered: state.answered.slice(),
      closed: false
    };
    var foeAlready = state.answered[foe];
    next.answered[side] = true;
    var correct = choiceIndex === state.answer;
    var damaged = false;
    if (correct) {
      if (!foeAlready) {
        next.hp[foe] = Math.max(0, next.hp[foe] - 1);
        damaged = true;
      }
      next.closed = true;
    } else {
      next.hp[side] = Math.max(0, next.hp[side] - 1);
      damaged = true;
      next.closed = next.hp[side] <= 0 || next.answered[foe];
    }
    return {
      accepted: true,
      correct: correct,
      foe: foe,
      damaged: damaged,
      finished: next.closed,
      state: next
    };
  }

  function winner(hp, played, total) {
    if (hp[0] <= 0 && hp[1] <= 0) return "draw";
    if (hp[0] <= 0) return 1;
    if (hp[1] <= 0) return 0;
    if (played >= total) {
      if (hp[0] > hp[1]) return 0;
      if (hp[1] > hp[0]) return 1;
      return "draw";
    }
    return null;
  }

  function sprite(hero, pose) {
    var name = pose === "attack" || pose === "hit" ? pose : "idle";
    var who = hero === "girl" ? "girl" : "boy";
    return "assets/battle/player-" + who + "-" + name + ".png";
  }

  function heroLabel(hero) {
    return hero === "girl" ? "女探險家（校服）" : "男探險家（校服）";
  }

  root.DuelBank = {
    questions: questions,
    deal: deal,
    score: score,
    winner: winner,
    sprite: sprite,
    heroLabel: heroLabel
  };
})(typeof window !== "undefined" ? window : globalThis);
