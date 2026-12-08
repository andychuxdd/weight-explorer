(function () {
  "use strict";

  if (!window.Hero || Hero.require("level4.html")) return;
  if (!window.DialMap) return;

  var READS = [
    { kind: "read", kg: 0, options: ["0 kg", "1 kg", "3 kg", "5 kg"], answer: "0 kg", say: "指針指著 0 kg。" },
    { kind: "read", kg: 1, options: ["0 kg", "1 kg", "2 kg", "4 kg"], answer: "1 kg", say: "指針指著 1 kg。" },
    { kind: "read", kg: 2, options: ["0 kg", "2 kg", "4 kg", "5 kg"], answer: "2 kg", say: "指針指著 2 kg。" },
    { kind: "read", kg: 3, options: ["1 kg", "3 kg", "4 kg", "5 kg"], answer: "3 kg", say: "指針指著 3 kg。" }
  ];

  var CONVERTS = [
    {
      kind: "convert",
      prompt: "1.4 kg 等於下列哪一項？",
      hint: "1 kg = 1000 g。",
      options: ["1 kg 400 g", "1 kg 40 g", "14 kg", "1 kg 4 g"],
      answer: "1 kg 400 g",
      say: "1.4 kg = 1 kg 400 g。0.4 kg = 400 g。"
    },
    {
      kind: "convert",
      prompt: "2.5 kg 等於下列哪一項？",
      hint: "1 kg = 1000 g。",
      options: ["2 kg 500 g", "2 kg 50 g", "25 kg", "2 kg 5 g"],
      answer: "2 kg 500 g",
      say: "2.5 kg = 2 kg 500 g。0.5 kg = 500 g。"
    },
    {
      kind: "convert",
      prompt: "3.2 kg 等於下列哪一項？",
      hint: "1 kg = 1000 g。",
      options: ["3 kg 200 g", "3 kg 20 g", "32 kg", "3 kg 2 g"],
      answer: "3 kg 200 g",
      say: "3.2 kg = 3 kg 200 g。0.2 kg = 200 g。"
    },
    {
      kind: "convert",
      prompt: "1 kg 200 g 等於多少 g？",
      hint: "1 kg = 1000 g。",
      options: ["1200 g", "1020 g", "200 g", "2200 g"],
      answer: "1200 g",
      say: "1 kg 200 g = 1000 g + 200 g = 1200 g。"
    }
  ];

  function buildSession() {
    var reads = shuffle(READS).slice(0, 2);
    var extra = shuffle(CONVERTS.slice(1)).slice(0, 2);
    return shuffle(reads.concat([CONVERTS[0]], extra));
  }

  var prompt = document.getElementById("prompt-title");
  var panel = document.getElementById("dial-panel");
  var dial = document.getElementById("dial");
  var choices = document.getElementById("choices");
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

  function clearDial() {
    dial.removeAttribute("src");
    dial.removeAttribute("data-kg");
    panel.hidden = true;
  }

  function showRound() {
    var round = ROUNDS[roundCursor];
    roundCursor += 1;
    battle.showPill();
    choices.innerHTML = "";
    current = null;
    if (round.kind === "read") {
      var errors = DialMap.audit(round.kg, round.answer);
      var file = DialMap.src(round.kg);
      if (errors.length || !file || round.options.indexOf(round.answer) < 0) {
        clearDial();
        prompt.innerHTML = "這一題的刻度未能核對。<span>不會顯示不正確的磅秤。</span>";
        return;
      }
      prompt.innerHTML = "請讀出指針所指的重量。<span>這個磅秤的單位是 kg，現有圖只對準整數公斤。</span>";
      panel.hidden = false;
      dial.alt = "整圓磅秤，0 kg 至 5 kg。指針指向 " + round.kg + " kg。";
      dial.src = file;
      dial.setAttribute("data-kg", String(round.kg));
      current = round;
    } else {
      clearDial();
      prompt.innerHTML = round.prompt + "<span>" + round.hint + "</span>";
      current = round;
    }
    shuffle(round.options).forEach(function (label) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn sand answer";
      button.setAttribute("data-choice", label);
      button.textContent = label;
      choices.appendChild(button);
    });
  }

  choices.addEventListener("click", function (event) {
    var button = event.target.closest("[data-choice]");
    if (!button || button.disabled || battle.busy() || !current) return;
    var picked = button.getAttribute("data-choice");
    var correct = picked === current.answer;
    if (current.kind === "read") {
      var shown = dial.getAttribute("src") || "";
      var expect = DialMap.src(current.kg);
      if (shown !== expect || dial.getAttribute("data-kg") !== String(current.kg)) return;
    }
    choices.querySelectorAll("[data-choice]").forEach(function (el) {
      el.disabled = true;
      var value = el.getAttribute("data-choice");
      if (value === current.answer) el.classList.add("is-right");
      if (value === picked) {
        el.classList.add("is-picked");
        if (!correct) el.classList.add("is-wrong");
      }
    });
    battle.grade(correct, current.say);
  });

  var ROUNDS = buildSession();
  battle = Battle.create({
    total: ROUNDS.length,
    bossSrc: "assets/battle/boss-scale-idle.png",
    bossPoses: {
      idle: "assets/battle/boss-scale-idle.png",
      attack: "assets/battle/boss-scale-attack.png",
      hit: "assets/battle/boss-scale-hit.png"
    },
    winExtra: "你已讀對公斤和克。",
    loseExtra: "請再看一次刻度，然後重新挑戰。",
    onNext: function () { showRound(); }
  });

  showRound();
})();
