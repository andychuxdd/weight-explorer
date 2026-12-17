(function () {
  "use strict";

  if (!window.Hero || Hero.require("level4.html")) return;

  var SCALE = "assets/objects/worksheet-scales/";

  function read(fig, alt, cap, lead, rows, say) {
    return { lead: lead, figs: [{ src: SCALE + fig, alt: alt, cap: cap }], rows: rows, say: say };
  }

  function stampQuestion() {
    var stampFirst = Math.random() < 0.5;
    var q = read(
      "gram-1000g-300g.png",
      "0 至 1000 g 的磅，托盤是郵票，指針指著 300 g",
      "郵票",
      "依圖意把答案填在橫線上。",
      [
        [{ text: "郵票重" }, { blank: "300", suffix: "克，" }],
        [{ text: "朱古力重" }, { blank: "190", suffix: "克。" }],
        stampFirst
          ? [{ text: "郵票比朱古力" }, { hl: "重" }, { blank: "110", suffix: "克。" }]
          : [{ text: "朱古力比郵票" }, { hl: "輕" }, { blank: "110", suffix: "克。" }]
      ],
      stampFirst
        ? "郵票重 300 克，朱古力重 190 克。郵票比朱古力重 110 克。"
        : "郵票重 300 克，朱古力重 190 克。朱古力比郵票輕 110 克。"
    );
    q.figs.push({ src: SCALE + "digital-190g.png", alt: "電子磅顯示 190 g", cap: "朱古力" });
    return q;
  }

  function peopleQuestion() {
    var zijieFirst = Math.random() < 0.5;
    var subject = zijieFirst ? "子杰" : "佩如";
    var other = zijieFirst ? "佩如" : "子杰";
    var subjectKg = zijieFirst ? "41" : "36";
    var otherKg = zijieFirst ? "36" : "41";
    var answer = zijieFirst ? "重" : "輕";
    return {
      lead: "依圖意把答案填在橫線上。",
      figs: [
        { src: SCALE + "bath-36kg.png", alt: "浴室磅，中線在 36 kg", cap: "佩如" },
        { src: SCALE + "bath-41kg.png", alt: "浴室磅，中線在 41 kg", cap: "子杰" }
      ],
      rows: [
        [{ text: other + "重" }, { blank: otherKg, suffix: "公斤。" }],
        [{ text: subject + "重" }, { blank: subjectKg, suffix: "公斤，" }, { text: "比" + other }, { hl: answer }, { blank: "5", suffix: "公斤。" }]
      ],
      say: other + "重 " + otherKg + " 公斤。" + subject + "重 " + subjectKg + " 公斤，比" + other + answer + " 5 公斤。"
    };
  }

  function weightPair(heavy, light, diff, unit, figs) {
    var heavyFirst = Math.random() < 0.5;
    var first = heavyFirst ? heavy : light;
    var second = heavyFirst ? light : heavy;
    var answer = heavyFirst ? "重" : "輕";
    return {
      lead: "看看以下各天平，把答案填在橫線上。",
      figStack: "stack",
      figs: figs,
      rows: [
        [{ icon: heavy.icon, alt: heavy.name }, { text: "重" }, { blank: heavy.value, suffix: unit }],
        [{ icon: light.icon, alt: light.name }, { text: "重" }, { blank: light.value, suffix: unit }],
        [
          { icon: first.icon, alt: first.name },
          { text: "比" },
          { icon: second.icon, alt: second.name },
          { hl: answer },
          { blank: diff, suffix: unit }
        ]
      ],
      say: heavy.name + "重 " + heavy.value + " " + unit + light.name + "重 " + light.value + " " + unit + first.name + "比" + second.name + answer + " " + diff + " " + unit
    };
  }

  var POOL = [
    stampQuestion(),
    read("gram-600g-320g.png", "0 至 600 g 的磅，指針指著 320 g", "15 個小蛋糕", "依圖意把答案填在橫線上。", [[{ text: "15 個小蛋糕重" }, { blank: "320", suffix: "g。" }]], "15 個小蛋糕重 320 g。"),
    read("gram-500g-240g.png", "0 至 500 g 的磅，指針指著 240 g", "芒果", "依圖意把答案填在橫線上。", [[{ text: "芒果重" }, { blank: "240", suffix: "g。" }]], "芒果重 240 g。"),
    read("kg-6kg-2kg.png", "標示 6 kg 的廚房磅，指針指著 2 kg", "麵粉", "依圖意把答案填在橫線上。", [[{ text: "麵粉重" }, { blank: "2", suffix: "公斤。" }]], "麵粉重 2 公斤。"),
    read("kg-10kg-1kg.png", "0 至 10 kg 的磅，指針指著 1 kg", "煲", "依圖意把答案填在橫線上。", [[{ text: "煲重" }, { blank: "1", suffix: "kg。" }]], "煲重 1 kg。"),
    {
      lead: "依圖意把答案填在橫線上。",
      figs: [{ src: "assets/worksheet/rice-5kg.svg", alt: "一袋米" }],
      rows: [[{ text: "米重" }, { blank: "5", suffix: "公斤。" }]],
      say: "米重 5 公斤。"
    },
    weightPair(
      { name: "小鳥", icon: "assets/worksheet/bird.svg", value: "160" },
      { name: "機械人", icon: "assets/worksheet/robot.svg", value: "120" },
      "40",
      "g。",
      [
        { src: "assets/worksheet/bal-bird.svg", alt: "天平，一邊是小鳥，另一邊是砝碼" },
        { src: "assets/worksheet/bal-robot.svg", alt: "天平，一邊是機械人，另一邊是砝碼" }
      ]
    ),
    weightPair(
      { name: "匙", icon: "assets/worksheet/spoon.svg", value: "200" },
      { name: "叉", icon: "assets/worksheet/fork.svg", value: "52" },
      "148",
      "克。",
      [
        { src: "assets/worksheet/bal-spoon.svg", alt: "天平，一邊是匙，另一邊是砝碼" },
        { src: "assets/worksheet/bal-fork.svg", alt: "天平，一邊是叉，另一邊是砝碼" }
      ]
    ),
    read("bath-32kg.png", "浴室磅，中線在 32 kg", "浴室磅", "依圖意把答案填在橫線上。", [[{ text: "重" }, { blank: "32", suffix: "kg。" }]], "重 32 kg。"),
    peopleQuestion(),
    {
      lead: "把答案填在橫線上。1 kg 即 1000 g。",
      rows: [
        [{ text: "3 公斤 ＝" }, { blank: "3000", wide: true, suffix: "克。" }],
        [{ text: "2 公斤 400 克 ＝" }, { blank: "2400", wide: true, suffix: "克。" }],
        [{ text: "6 kg 8 g ＝" }, { blank: "6008", wide: true, suffix: "g。" }],
        [{ text: "30 kg 17 g ＝" }, { blank: "30017", wide: true, suffix: "g。" }]
      ],
      say: "3 公斤 = 3000 克。2 公斤 400 克 = 2400 克。6 kg 8 g = 6008 g。30 kg 17 g = 30017 g。"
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
    bossSrc: "assets/battle/boss-scale-idle.png",
    bossPoses: {
      idle: "assets/battle/boss-scale-idle.png",
      attack: "assets/battle/boss-scale-attack.png",
      hit: "assets/battle/boss-scale-hit.png"
    },
    winExtra: "你已讀對克和公斤。",
    loseExtra: "請再看一次刻度，然後重新挑戰。",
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
