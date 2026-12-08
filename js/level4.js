(function () {
  "use strict";

  if (!window.Hero || Hero.require("level4.html")) return;
  if (!window.DialMap) return;

  var ROUNDS = [
    { kind: "read", kg: 2, options: ["0 kg", "2 kg", "4 kg", "5 kg"], answer: "2 kg", say: "指針指著 2 kg。" },
    { kind: "read", kg: 0, options: ["0 kg", "1 kg", "3 kg", "4 kg"], answer: "0 kg", say: "指針指著 0 kg。" },
    { kind: "read", kg: 3, options: ["1 kg", "3 kg", "4 kg", "5 kg"], answer: "3 kg", say: "指針指著 3 kg。" },
    { kind: "read", kg: 1, options: ["0 kg", "1 kg", "2 kg", "5 kg"], answer: "1 kg", say: "指針指著 1 kg。" },
    {
      kind: "convert",
      options: ["20 g", "200 g", "1000 g", "2000 g"],
      answer: "2000 g",
      say: "2 kg = 2 × 1000 g = 2000 g。"
    }
  ];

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

  battle = Battle.create({
    total: ROUNDS.length,
    bossSrc: "assets/battle/boss-scale-idle.png",
    bossPoses: {
      idle: "assets/battle/boss-scale-idle.png",
      attack: "assets/battle/boss-scale-attack.png",
      hit: "assets/battle/boss-scale-hit.png"
    },
    winExtra: "磅秤魔王被你讀下去了。",
    loseExtra: "再讀一讀刻度，就可以再挑戰。",
    onNext: function () { showRound(); }
  });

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
      prompt.innerHTML = "讀一讀磅秤上的刻度。<span>記住：1 kg = 1000 g。量之前，先估計大約有多重。</span>";
      panel.hidden = false;
      dial.alt = "整圓磅秤，刻度由 0 kg 到 5 kg。請看指針指向哪一個整數。";
      dial.src = file;
      dial.setAttribute("data-kg", String(round.kg));
      current = round;
    } else {
      clearDial();
      prompt.innerHTML = "2 kg 等於多少 g？<span>記住：1 kg = 1000 g。</span>";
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

  showRound();
})();
