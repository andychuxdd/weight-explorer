(function () {
  "use strict";

  if (!window.Hero || Hero.require("level3.html")) return;

  var ITEMS = {
    ball: { name: "足球", src: "assets/objects/football.svg" },
    melon: { name: "西瓜", src: "assets/objects/watermelon.svg" },
    apple: { name: "蘋果", src: "assets/objects/apple.svg" },
    eraser: { name: "橡皮擦", src: "assets/objects/eraser.svg" },
    bottle: { name: "水樽", src: "assets/objects/bottle.svg" },
    pencil: { name: "鉛筆", src: "assets/objects/pencil.svg" }
  };

  var ROUNDS = [
    { kind: "count", item: "apple", count: 4 },
    { kind: "count", item: "ball", count: 6 },
    { kind: "count", item: "bottle", count: 3 },
    {
      kind: "compare",
      left: { item: "pencil", count: 1 },
      right: { item: "eraser", count: 2 },
      heavy: "right"
    },
    {
      kind: "compare",
      left: { item: "melon", count: 5 },
      right: { item: "ball", count: 5 },
      heavy: "same"
    }
  ];

  var measure = document.getElementById("measure");
  var form = document.getElementById("num-form");
  var choices = document.getElementById("choices");
  var num = document.getElementById("num");
  var numLabel = document.getElementById("num-label");
  var current = null;
  var roundCursor = 0;
  var battle;

  function tokenImgs(count) {
    var html = "";
    var i;
    for (i = 0; i < count; i += 1) {
      html += '<img class="token" src="assets/objects/weight-token.svg" alt="">';
    }
    return html;
  }

  function card(item, count) {
    return '<article class="measure-card">' +
      '<img class="obj" src="' + item.src + '" alt="' + item.name + '" data-object="' + item.name + '">' +
      '<p class="obj-name">' + item.name + '</p>' +
      '<div class="tokens" data-count="' + count + '">' + tokenImgs(count) + '</div>' +
      '<p class="token-note">每粒砝碼都一樣重</p>' +
      '</article>';
  }

  function sayCount(item, count) {
    return item.name + "和 " + count + " 粒砝碼一樣重。每粒砝碼都一樣重，所以大約重 " + count + " 粒。";
  }

  function prepare(round) {
    if (round.kind === "count") {
      var item = ITEMS[round.item];
      return {
        kind: "count",
        html: card(item, round.count),
        answer: round.count,
        say: sayCount(item, round.count),
        label: item.name + "大約重"
      };
    }
    var swap = Math.random() < 0.5;
    var left = swap ? round.right : round.left;
    var right = swap ? round.left : round.right;
    var heavy = round.heavy;
    if (heavy !== "same" && swap) heavy = heavy === "left" ? "right" : "left";
    var leftItem = ITEMS[left.item];
    var rightItem = ITEMS[right.item];
    var say;
    if (heavy === "same") {
      say = "兩邊都和 " + left.count + " 粒砝碼一樣重，所以一樣重。";
    } else if (heavy === "left") {
      say = leftItem.name + "和 " + left.count + " 粒砝碼一樣重，" + rightItem.name + "和 " + right.count + " 粒砝碼一樣重。粒數較多的一邊較重。";
    } else {
      say = rightItem.name + "和 " + right.count + " 粒砝碼一樣重，" + leftItem.name + "和 " + left.count + " 粒砝碼一樣重。粒數較多的一邊較重。";
    }
    return {
      kind: "compare",
      html: card(leftItem, left.count) + card(rightItem, right.count),
      heavy: heavy,
      say: say
    };
  }

  function clearChoices() {
    choices.querySelectorAll("[data-choice]").forEach(function (el) {
      el.classList.remove("is-right", "is-wrong", "is-picked");
      el.disabled = false;
    });
  }

  battle = Battle.create({
    total: ROUNDS.length,
    bossSrc: "assets/battle/boss-weight.svg",
    winExtra: "砝碼魔王被你量下去了。",
    loseExtra: "再數一數相同的砝碼，就可以再挑戰。",
    onNext: function () { showRound(); }
  });

  function showRound() {
    current = prepare(ROUNDS[roundCursor]);
    roundCursor += 1;
    battle.showPill();
    measure.innerHTML = current.html;
    var rendered = measure.querySelectorAll(".token").length;
    var expected = 0;
    measure.querySelectorAll("[data-count]").forEach(function (el) {
      expected += Number(el.getAttribute("data-count"));
    });
    if (rendered !== expected) {
      current = null;
      return;
    }
    clearChoices();
    if (current.kind === "count") {
      form.hidden = false;
      choices.hidden = true;
      numLabel.textContent = current.label;
      num.value = "";
      num.disabled = false;
    } else {
      form.hidden = true;
      choices.hidden = false;
    }
  }

  function choose(side) {
    if (battle.busy() || !current || current.kind !== "compare") return;
    var correct = side === current.heavy;
    choices.querySelectorAll("[data-choice]").forEach(function (el) {
      el.disabled = true;
      var value = el.getAttribute("data-choice");
      if (value === current.heavy) el.classList.add("is-right");
      if (value === side) {
        el.classList.add("is-picked");
        if (!correct) el.classList.add("is-wrong");
      }
    });
    battle.grade(correct, current.say);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (battle.busy() || !current || current.kind !== "count") return;
    var raw = num.value.trim();
    if (!/^\d+$/.test(raw)) {
      num.focus();
      return;
    }
    var value = Number(raw);
    var correct = value === current.answer;
    num.disabled = true;
    battle.grade(correct, current.say);
  });

  choices.addEventListener("click", function (event) {
    var button = event.target.closest("[data-choice]");
    if (!button || button.disabled) return;
    choose(button.getAttribute("data-choice"));
  });

  showRound();
})();
