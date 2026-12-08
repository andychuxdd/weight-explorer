(function () {
  "use strict";

  if (!window.Hero || Hero.require("level3.html")) return;

  var CHIP = "assets/objects/unit-weight-chip.png";
  var MAX = 12;

  var ITEMS = {
    apple: { name: "蘋果", src: "assets/objects/apple.png" },
    ball: { name: "足球", src: "assets/objects/football.png" },
    melon: { name: "西瓜", src: "assets/objects/watermelon.png" },
    bottle: { name: "水樽", src: "assets/objects/bottle.png" },
    bag: { name: "書包", src: "assets/objects/backpack.png" },
    eraser: { name: "擦膠", src: "assets/objects/eraser.png" },
    pencil: { name: "鉛筆", src: "assets/objects/pencil.png" },
    dict: { name: "字典", src: "assets/objects/dictionary.png" }
  };

  var MEASURES = [
    { kind: "measure", item: "apple", count: 5 },
    { kind: "measure", item: "ball", count: 6 },
    { kind: "measure", item: "bottle", count: 3 },
    { kind: "measure", item: "bag", count: 8 },
    { kind: "measure", item: "eraser", count: 4 }
  ];

  var COMPARES = [
    { kind: "compare", mode: "heavy", left: { item: "melon", count: 5 }, right: { item: "ball", count: 6 }, answer: "right" },
    { kind: "compare", mode: "light", left: { item: "bottle", count: 4 }, right: { item: "pencil", count: 2 }, answer: "right" },
    { kind: "compare", mode: "heavy", left: { item: "bag", count: 7 }, right: { item: "dict", count: 7 }, answer: "same" }
  ];

  var prompt = document.getElementById("prompt-title");
  var measurePanel = document.getElementById("measure-panel");
  var comparePanel = document.getElementById("compare-panel");
  var measureImg = document.getElementById("measure-img");
  var measureName = document.getElementById("measure-name");
  var dropZone = document.getElementById("drop-zone");
  var pan = document.getElementById("pan-weights");
  var tray = document.getElementById("tray-weights");
  var placedCount = document.getElementById("placed-count");
  var confirmBtn = document.getElementById("confirm");
  var pair = document.getElementById("compare-pair");
  var choiceButtons = document.querySelectorAll("#choices .answer");
  var current = null;
  var roundCursor = 0;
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

  function buildSession() {
    var measures = shuffle(MEASURES).slice(0, 2);
    var heavy = COMPARES.filter(function (round) { return round.mode === "light"; }).length
      ? COMPARES.filter(function (round) { return round.answer !== "same" && round.mode === "heavy"; })[0]
      : COMPARES[0];
    var light = COMPARES.filter(function (round) { return round.mode === "light"; })[0];
    var same = COMPARES.filter(function (round) { return round.answer === "same"; })[0];
    var used = {};
    measures.forEach(function (round) { used[round.item] = true; });
    var leftover = MEASURES.filter(function (round) { return !used[round.item]; });
    if (same) leftover.push(same);
    var fifth = shuffle(leftover)[0];
    return shuffle(measures.concat([heavy, light, fifth]));
  }

  function placeCompare(round) {
    if (Math.random() < 0.5) {
      return { left: round.left, right: round.right, answer: round.answer, mode: round.mode };
    }
    var answer = round.answer;
    if (answer === "left") answer = "right";
    else if (answer === "right") answer = "left";
    return { left: round.right, right: round.left, answer: answer, mode: round.mode };
  }

  function compareSay(round) {
    var left = ITEMS[round.left.item];
    var right = ITEMS[round.right.item];
    if (round.left.count === round.right.count) {
      return "兩邊都約 " + round.left.count + " 粒砝碼，所以一樣重。";
    }
    var heavyItem = round.left.count > round.right.count ? left : right;
    var lightItem = round.left.count > round.right.count ? right : left;
    var heavyCount = Math.max(round.left.count, round.right.count);
    var lightCount = Math.min(round.left.count, round.right.count);
    if (round.mode === "light") {
      return lightItem.name + "約 " + lightCount + " 粒砝碼，" + heavyItem.name + "約 " + heavyCount + " 粒砝碼。粒數較少的一邊較輕。";
    }
    return heavyItem.name + "約 " + heavyCount + " 粒砝碼，" + lightItem.name + "約 " + lightCount + " 粒砝碼。粒數較多的一邊較重。";
  }

  var ROUNDS = buildSession();

  battle = Battle.create({
    total: ROUNDS.length,
    bossSrc: "assets/battle/boss-weight.svg",
    winExtra: "你已用相同的砝碼量度和比較。",
    loseExtra: "請再用相同的砝碼試一次。",
    onNext: function () { showRound(); }
  });

  function placed() {
    return pan.querySelectorAll(".on-pan").length;
  }

  function updateCount() {
    placedCount.textContent = String(placed());
  }

  function clearPan() {
    pan.innerHTML = "";
    updateCount();
    dropZone.classList.remove("is-over");
  }

  function chipButton(onPan) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = onPan ? "weight on-pan" : "weight source";
    button.setAttribute("aria-label", onPan ? "砝碼，按一下可拿走" : "砝碼，拖到盤子上");
    button.innerHTML = '<img src="' + CHIP + '" alt="">';
    return button;
  }

  function addToPan() {
    if (battle.busy() || placed() >= MAX) return;
    pan.appendChild(chipButton(true));
    updateCount();
  }

  function inside(el, x, y) {
    var rect = el.getBoundingClientRect();
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }

  tray.addEventListener("pointerdown", function (event) {
    var src = event.target.closest(".weight.source");
    if (!src || battle.busy() || measurePanel.hidden) return;
    event.preventDefault();
    var startX = event.clientX;
    var startY = event.clientY;
    var moved = false;
    var ghost = src.cloneNode(true);
    ghost.classList.add("ghost");
    ghost.classList.remove("source");
    document.body.appendChild(ghost);
    ghost.style.left = startX + "px";
    ghost.style.top = startY + "px";
    try { src.setPointerCapture(event.pointerId); } catch (err) {}

    function move(ev) {
      if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) > 8) moved = true;
      ghost.style.left = ev.clientX + "px";
      ghost.style.top = ev.clientY + "px";
      dropZone.classList.toggle("is-over", inside(dropZone, ev.clientX, ev.clientY));
    }
    function up(ev) {
      src.removeEventListener("pointermove", move);
      src.removeEventListener("pointerup", up);
      src.removeEventListener("pointercancel", up);
      ghost.remove();
      dropZone.classList.remove("is-over");
      if (!moved || inside(dropZone, ev.clientX, ev.clientY)) addToPan();
    }
    src.addEventListener("pointermove", move);
    src.addEventListener("pointerup", up);
    src.addEventListener("pointercancel", up);
  });

  tray.addEventListener("keydown", function (event) {
    if ((event.key === "Enter" || event.key === " ") && event.target.closest(".weight.source")) {
      event.preventDefault();
      addToPan();
    }
  });

  pan.addEventListener("click", function (event) {
    var weight = event.target.closest(".weight.on-pan");
    if (!weight || battle.busy()) return;
    weight.remove();
    updateCount();
  });

  function chips(count) {
    var html = "";
    var i;
    for (i = 0; i < count; i += 1) html += '<img src="' + CHIP + '" alt="">';
    return html;
  }

  function showMeasure(round) {
    var item = ITEMS[round.item];
    measurePanel.hidden = false;
    comparePanel.hidden = true;
    measureImg.src = item.src;
    measureImg.alt = item.name;
    measureName.textContent = item.name;
    clearPan();
    prompt.innerHTML = "用相同的砝碼，量一量這個" + item.name + "大約有多重。<span>把砝碼拖到盤子上，直到你覺得和物件一樣重，再按確定。</span>";
  }

  function showCompare(round) {
    measurePanel.hidden = true;
    comparePanel.hidden = false;
    clearPan();
    var word = round.mode === "light" ? "較輕" : "較重";
    prompt.innerHTML = "哪一件" + word + "？<span>比較兩件物件用了多少粒相同的砝碼。</span>";
    ["left", "right"].forEach(function (side) {
      var spec = round[side];
      var item = ITEMS[spec.item];
      var card = document.createElement("article");
      card.className = "obj-card";
      card.innerHTML = '<span class="side-tag">' + (side === "left" ? "左邊" : "右邊") + "</span>" +
        '<img class="obj" src="' + item.src + '" alt="' + item.name + '">' +
        '<p class="obj-name">' + item.name + "</p>" +
        '<div class="unit-line" aria-hidden="true">' + chips(spec.count) + "</div>" +
        '<p class="unit-text">約 ' + spec.count + " 粒砝碼</p>";
      pair.appendChild(card);
    });
    choiceButtons.forEach(function (button) {
      var choice = button.getAttribute("data-choice");
      if (choice === "same") {
        button.textContent = "一樣重";
      } else {
        button.textContent = (choice === "left" ? "左邊" : "右邊") + word;
      }
      button.disabled = false;
      button.classList.remove("is-right", "is-wrong", "is-picked");
    });
  }

  function showRound() {
    var round = ROUNDS[roundCursor];
    roundCursor += 1;
    battle.showPill();
    pair.innerHTML = "";
    if (round.kind === "measure") {
      current = round;
      showMeasure(round);
    } else {
      current = placeCompare(round);
      current.kind = "compare";
      showCompare(current);
    }
  }

  confirmBtn.addEventListener("click", function () {
    if (!current || current.kind !== "measure" || battle.busy()) return;
    var item = ITEMS[current.item];
    var have = placed();
    if (have === 0) {
      battle.note("先把砝碼拖到盤子上，再按確定。");
      return;
    }
    var correct = have === current.count;
    var say;
    if (correct) say = item.name + "和 " + current.count + " 粒砝碼一樣重，所以大約重 " + current.count + " 粒。";
    else if (have > current.count) say = "你放了 " + have + " 粒，太多了。" + item.name + "和 " + current.count + " 粒砝碼一樣重。";
    else say = "你放了 " + have + " 粒，太少了。" + item.name + "和 " + current.count + " 粒砝碼一樣重。";
    battle.grade(correct, say);
  });

  document.getElementById("choices").addEventListener("click", function (event) {
    var button = event.target.closest("[data-choice]");
    if (!button || button.disabled || !current || current.kind !== "compare" || battle.busy()) return;
    var picked = button.getAttribute("data-choice");
    var correct = picked === current.answer;
    choiceButtons.forEach(function (el) {
      el.disabled = true;
      var value = el.getAttribute("data-choice");
      if (value === current.answer) el.classList.add("is-right");
      if (value === picked) {
        el.classList.add("is-picked");
        if (!correct) el.classList.add("is-wrong");
      }
    });
    battle.grade(correct, compareSay(current));
  });

  showRound();
})();
