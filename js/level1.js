(function () {
  "use strict";

  if (!window.Hero || Hero.require("level1.html")) return;

  var HP_MAX = 5;
  var VFX_MS = 1200;
  var HIT_AT = 650;

  var ITEMS = {
    ball: { name: "足球", line: "一個", src: "assets/objects/football.png" },
    ping: { name: "乒乓球", line: "一個", src: "assets/objects/pingpong.png" },
    melon: { name: "西瓜", line: "一個", src: "assets/objects/watermelon.png" },
    apple: { name: "蘋果", line: "一個", src: "assets/objects/apple.png" },
    bag: { name: "書包", line: "載滿書本", src: "assets/objects/backpack.png" },
    dict: { name: "字典", line: "一本", src: "assets/objects/dictionary.png" },
    eraser: { name: "擦膠", line: "一塊", src: "assets/objects/eraser.png" },
    bottle: { name: "水樽", line: "裝有水", src: "assets/objects/bottle.png" },
    pencil: { name: "鉛筆", line: "一支", src: "assets/objects/pencil.png" }
  };

  var PAIRS = [
    {
      a: "ball", b: "ping", heavy: "a",
      sayHeavy: "一個足球，通常比一個乒乓球重。",
      sayLight: "一個乒乓球，通常比一個足球輕。"
    },
    {
      a: "melon", b: "apple", heavy: "a",
      sayHeavy: "一個西瓜，通常比一個蘋果重。",
      sayLight: "一個蘋果，通常比一個西瓜輕。"
    },
    {
      a: "bag", b: "dict", heavy: "a",
      sayHeavy: "載滿書本的書包，通常比一本字典重。",
      sayLight: "一本字典，通常比載滿書本的書包輕。"
    },
    {
      a: "dict", b: "eraser", heavy: "a",
      sayHeavy: "一本字典，通常比一塊擦膠重。",
      sayLight: "一塊擦膠，通常比一本字典輕。"
    },
    {
      a: "bottle", b: "pencil", heavy: "a",
      sayHeavy: "裝有水的水樽，通常比一支鉛筆重。",
      sayLight: "一支鉛筆，通常比裝有水的水樽輕。"
    }
  ];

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
    var rounds = shuffle(PAIRS).map(function (pair) {
      return {
        a: pair.a,
        b: pair.b,
        heavy: pair.heavy,
        sayHeavy: pair.sayHeavy,
        sayLight: pair.sayLight,
        mode: Math.random() < 0.5 ? "light" : "heavy"
      };
    });
    var lightCount = rounds.filter(function (round) { return round.mode === "light"; }).length;
    if (lightCount === 0 || lightCount === rounds.length) {
      var flip = Math.floor(Math.random() * rounds.length);
      rounds[flip].mode = rounds[flip].mode === "light" ? "heavy" : "light";
    }
    return rounds;
  }

  var ROUNDS = buildSession();

  var hp = { player: HP_MAX, boss: HP_MAX };
  var roundIndex = 0;
  var correctCount = 0;
  var phase = "play";
  var current = null;

  var BOSS = {
    idle: "assets/battle/boss-feel-idle.png",
    attack: "assets/battle/boss-feel-attack.png",
    hit: "assets/battle/boss-feel-hit.png"
  };

  var scene = document.getElementById("battle-scene");
  var player = document.getElementById("battle-player");
  var boss = document.getElementById("battle-boss");
  var shot = document.getElementById("battle-shot");
  var pill = document.getElementById("round-pill");
  var sheet = document.getElementById("sheet");
  var sheetCard = document.getElementById("sheet-card");
  var sheetTitle = document.getElementById("sheet-title");
  var sheetBody = document.getElementById("sheet-body");
  var sheetActions = document.getElementById("sheet-actions");
  var live = document.getElementById("live");

  ["idle", "attack", "hit"].forEach(function (pose) {
    var img = new Image();
    img.src = Hero.src(pose);
    var bossImg = new Image();
    bossImg.src = BOSS[pose];
  });

  function later(fn, ms) {
    return setTimeout(fn, ms);
  }

  function deal(round) {
    var swap = Math.random() < 0.5;
    var leftId = swap ? round.b : round.a;
    var rightId = swap ? round.a : round.b;
    var heavySide = round.heavy === "a" ? (swap ? "right" : "left") : (swap ? "left" : "right");
    var lightSide = heavySide === "left" ? "right" : "left";
    var mode = round.mode === "light" ? "light" : "heavy";
    return {
      left: ITEMS[leftId],
      right: ITEMS[rightId],
      mode: mode,
      answerSide: mode === "light" ? lightSide : heavySide,
      say: mode === "light" ? round.sayLight : round.sayHeavy
    };
  }

  function renderHp() {
    ["player", "boss"].forEach(function (who) {
      var value = hp[who];
      var fill = document.getElementById(who + "-hp-fill");
      var text = document.getElementById(who + "-hp-text");
      var meter = document.getElementById(who + "-meter");
      var card = document.getElementById(who + "-card");
      if (fill) fill.style.width = (value / HP_MAX) * 100 + "%";
      if (text) text.textContent = "HP " + value + "/" + HP_MAX;
      if (meter) meter.setAttribute("aria-valuenow", String(value));
      if (card) card.classList.toggle("low", value > 0 && value <= 2);
    });
  }

  var PROMPTS = {
    heavy: "邊一件物件較重？想一想平日放在手上的感覺，再選答案。",
    light: "邊一件物件較輕？想一想平日放在手上的感覺，再選答案。"
  };

  function paintSide(side, item, mode) {
    var img = document.getElementById("img-" + side);
    var name = document.getElementById("name-" + side);
    var line = document.getElementById("line-" + side);
    var card = document.getElementById("card-" + side);
    var word = side === "left" ? "左邊" : "右邊";
    var choice = word + (mode === "light" ? "較輕" : "較重");
    img.src = item.src;
    img.alt = item.name;
    name.textContent = item.name;
    line.textContent = item.line;
    card.setAttribute("aria-label", choice + "：" + item.name + "（" + item.line + "）");
  }

  function paintPrompt(mode) {
    var title = document.getElementById("prompt-title");
    var text = mode === "light" ? PROMPTS.light : PROMPTS.heavy;
    var split = text.indexOf("？");
    if (title) {
      title.innerHTML = text.slice(0, split + 1) + "<span>" + text.slice(split + 1) + "</span>";
    }
    document.querySelectorAll(".answer[data-side]").forEach(function (button) {
      var side = button.getAttribute("data-side") === "left" ? "左邊" : "右邊";
      var label = side + (mode === "light" ? "較輕" : "較重");
      button.textContent = label;
      button.setAttribute("aria-label", label);
    });
  }

  function clearMarks() {
    document.querySelectorAll("[data-side]").forEach(function (el) {
      el.classList.remove("is-right", "is-wrong", "is-picked");
      el.disabled = false;
    });
  }

  function lockChoices() {
    document.querySelectorAll("[data-side]").forEach(function (el) { el.disabled = true; });
  }

  function showRound() {
    phase = "play";
    current = deal(ROUNDS[roundIndex]);
    pill.textContent = "第 " + (roundIndex + 1) + "／" + ROUNDS.length + " 題";
    paintPrompt(current.mode);
    paintSide("left", current.left, current.mode);
    paintSide("right", current.right, current.mode);
    clearMarks();
  }

  function openSheet(title, body, buttons, tone) {
    sheet.hidden = false;
    sheetTitle.textContent = title;
    sheetBody.textContent = body;
    sheetCard.classList.remove("is-ok", "is-bad");
    if (tone === "ok") sheetCard.classList.add("is-ok");
    if (tone === "bad") sheetCard.classList.add("is-bad");
    sheetActions.innerHTML = "";
    buttons.forEach(function (spec, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn " + (spec.kind || "orange");
      button.textContent = spec.label;
      button.addEventListener("click", spec.onClick);
      sheetActions.appendChild(button);
      if (index === 0) button.focus();
    });
    if (live) live.textContent = title + body;
  }

  function closeSheet() {
    sheet.hidden = true;
    sheetActions.innerHTML = "";
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  function floatDmg(host) {
    var el = document.createElement("span");
    el.className = "dmg";
    el.textContent = "-1";
    host.appendChild(el);
    later(function () { el.remove(); }, VFX_MS);
  }

  function resetActors() {
    player.classList.remove("lunge", "hurt");
    boss.classList.remove("lunge", "hurt");
    scene.classList.remove("shake");
    shot.className = "shot";
    player.src = Hero.src("idle");
    boss.src = BOSS.idle;
  }

  function playVfx(correct) {
    phase = "vfx";
    resetActors();
    if (correct) {
      Sfx.attack();
      player.src = Hero.src("attack");
      player.classList.add("lunge");
      shot.className = "shot to-boss";
      later(function () {
        boss.src = BOSS.hit;
        boss.classList.add("hurt");
        scene.classList.add("shake");
        hp.boss = Math.max(0, hp.boss - 1);
        renderHp();
        floatDmg(document.getElementById("boss-card"));
      }, HIT_AT);
    } else {
      Sfx.hit();
      boss.src = BOSS.attack;
      boss.classList.add("lunge");
      player.src = Hero.src("hit");
      player.classList.add("hurt");
      shot.className = "shot to-player";
      later(function () {
        scene.classList.add("shake");
        hp.player = Math.max(0, hp.player - 1);
        renderHp();
        floatDmg(document.getElementById("player-card"));
      }, HIT_AT);
    }
    later(function () {
      resetActors();
      roundIndex += 1;
      if (hp.player <= 0 || hp.boss <= 0 || roundIndex >= ROUNDS.length) endRound();
      else showRound();
    }, VFX_MS);
  }

  function endRound() {
    phase = "over";
    var title;
    var body = "你答對了 " + correctCount + "／" + ROUNDS.length + " 題。";
    var tone = "ok";
    if (hp.boss <= 0 || hp.player > hp.boss) {
      title = "你贏了！";
      body += "你已經擊敗感覺魔王。";
      Sfx.win();
    } else if (hp.player < hp.boss || hp.player <= 0) {
      title = "這次輸了。";
      body += "請再比較物件的重量，然後重新挑戰。";
      tone = "bad";
      Sfx.lose();
    } else {
      title = "打成平手。";
      body += "兩邊體力一樣。";
      tone = "";
    }
    openSheet(title, body, [
      { label: "再玩一次", kind: "orange", onClick: function () { location.reload(); } },
      { label: "返回主頁", kind: "teal", onClick: function () { location.href = "index.html"; } }
    ], tone);
  }

  function choose(side) {
    if (phase !== "play" || !current) return;
    if (side !== "left" && side !== "right") return;
    phase = "feedback";
    lockChoices();
    var correct = side === current.answerSide;
    if (correct) correctCount += 1;
    document.querySelectorAll('[data-side="' + side + '"]').forEach(function (el) {
      el.classList.add("is-picked");
      el.classList.add(correct ? "is-right" : "is-wrong");
    });
    document.querySelectorAll('[data-side="' + current.answerSide + '"]').forEach(function (el) {
      el.classList.add("is-right");
    });
    if (correct) Sfx.ok();
    else Sfx.bad();
    openSheet(correct ? "答對了！" : "答錯了。", current.say, [
      {
        label: "繼續",
        kind: "orange",
        onClick: function () {
          closeSheet();
          playVfx(correct);
        }
      }
    ], correct ? "ok" : "bad");
  }

  document.getElementById("pair").addEventListener("click", function (event) {
    var button = event.target.closest("[data-side]");
    if (!button || button.disabled) return;
    choose(button.getAttribute("data-side"));
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || sheet.hidden) return;
    var button = sheetActions.querySelector("button");
    if (button) button.click();
  });

  renderHp();
  showRound();
})();
