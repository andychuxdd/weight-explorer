(function () {
  "use strict";

  var HP_MAX = 5;
  var EFFECT_MS = 1200;
  var RESULT_MS = 1350;
  var heroes = ["", ""];
  var hp = [HP_MAX, HP_MAX];
  var round = [];
  var index = 0;
  var questionStamp = 0;
  var race = null;
  var blowToken = 0;

  var setup = document.getElementById("duel-setup");
  var match = document.getElementById("duel-match");
  var boards = document.getElementById("duel-boards");
  var endPanel = document.getElementById("duel-end");
  var endActions = document.getElementById("duel-end-actions");
  var setupNext = document.getElementById("setup-next");
  var sheet = document.getElementById("sheet");
  var sheetCard = document.getElementById("sheet-card");
  var sheetKicker = document.getElementById("sheet-kicker");
  var sheetTitle = document.getElementById("sheet-title");
  var sheetBody = document.getElementById("sheet-body");
  var nextBtn = document.getElementById("duel-next");
  var live = document.getElementById("live");

  ["boy", "girl"].forEach(function (who) {
    ["idle", "attack", "hit"].forEach(function (poseName) {
      var img = new Image();
      img.src = DuelBank.sprite(who, poseName);
    });
  });

  function playerName(side) {
    return side === 0 ? "玩家一" : "玩家二";
  }

  function setSprite(side, poseName) {
    var img = document.getElementById(side === 0 ? "duel-left" : "duel-right");
    if (!img) return;
    var who = heroes[side] || (side === 0 ? "boy" : "girl");
    img.src = DuelBank.sprite(who, poseName);
    img.alt = playerName(side) + "　" + DuelBank.heroLabel(who);
  }

  function renderHp() {
    [0, 1].forEach(function (side) {
      var prefix = side === 0 ? "p1" : "p2";
      var fill = document.getElementById(prefix + "-hp-fill");
      var text = document.getElementById(prefix + "-hp-text");
      var meter = document.getElementById(prefix + "-meter");
      var card = document.getElementById(prefix + "-card");
      if (fill) fill.style.width = (hp[side] / HP_MAX) * 100 + "%";
      if (text) text.textContent = "HP " + hp[side] + "/" + HP_MAX;
      if (meter) {
        meter.setAttribute("aria-valuemax", String(HP_MAX));
        meter.setAttribute("aria-valuenow", String(hp[side]));
      }
      if (card) card.classList.toggle("low", hp[side] > 0 && hp[side] <= 2);
    });
  }

  function renderLabels() {
    [0, 1].forEach(function (side) {
      var node = document.getElementById(side === 0 ? "p1-label" : "p2-label");
      var board = document.getElementById("board-label-" + side);
      var hero = heroes[side] ? (heroes[side] === "girl" ? "女探險家" : "男探險家") : "未選擇";
      if (node) node.textContent = playerName(side) + "　" + hero;
      if (board) board.textContent = playerName(side) + "（" + hero + "）";
    });
  }

  function showRace() {
    var open = race && !race.closed;
    document.getElementById("p1-card").classList.toggle("is-turn", !!(open && !race.answered[0]));
    document.getElementById("p2-card").classList.toggle("is-turn", !!(open && !race.answered[1]));
    var banner = document.getElementById("battle-banner");
    if (banner) banner.textContent = open ? "第 " + (index + 1) + "／" + round.length + " 題・同時作答" : "這一題結束";
  }

  function hideSheet() {
    sheet.hidden = true;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  function showSheet(kicker, title, body, tone, label, onClick) {
    sheetKicker.textContent = kicker;
    sheetTitle.textContent = title;
    sheetBody.textContent = body;
    sheetCard.classList.remove("is-ok", "is-bad");
    if (tone === "ok") sheetCard.classList.add("is-ok");
    if (tone === "bad") sheetCard.classList.add("is-bad");
    nextBtn.textContent = label;
    nextBtn.onclick = onClick;
    sheet.hidden = false;
    nextBtn.focus();
    if (live) live.textContent = kicker + " " + title + " " + body;
  }

  function shake(hard) {
    var node = document.getElementById("duel-scene");
    if (!node) return;
    node.classList.remove("shake", "shake-hard");
    void node.offsetWidth;
    node.classList.add(hard ? "shake-hard" : "shake");
    setTimeout(function () { node.classList.remove("shake", "shake-hard"); }, hard ? 1300 : 900);
  }

  function flashScene() {
    var node = document.getElementById("duel-scene");
    if (!node) return;
    var veil = document.createElement("div");
    veil.className = "battle-flash";
    node.appendChild(veil);
    setTimeout(function () { veil.remove(); }, 750);
  }

  function floatText(side, text, kind) {
    var card = document.getElementById(side === 0 ? "p1-card" : "p2-card");
    if (!card) return;
    var label = document.createElement("span");
    label.className = "dmg " + (kind || "");
    label.textContent = text;
    card.appendChild(label);
    setTimeout(function () { label.remove(); }, 1200);
  }

  function castSkill(name) {
    var node = document.getElementById("duel-scene");
    if (!node) return;
    var pop = document.createElement("div");
    pop.className = "skill-pop";
    pop.textContent = name;
    node.appendChild(pop);
    setTimeout(function () { pop.remove(); }, 1200);
  }

  function burst(side) {
    var card = document.getElementById(side === 0 ? "p1-card" : "p2-card");
    if (!card) return;
    var hit = document.createElement("div");
    hit.className = "hit-burst";
    card.appendChild(hit);
    setTimeout(function () { hit.remove(); }, 1050);
  }

  function pose(side, name) {
    var img = document.getElementById(side === 0 ? "duel-left" : "duel-right");
    if (!img) return;
    img.classList.remove("lunge", "hurt");
    void img.offsetWidth;
    if (name === "attack") img.classList.add("lunge");
    if (name === "hit") img.classList.add("hurt");
    setSprite(side, name === "attack" || name === "hit" ? name : "idle");
    if (name === "idle") return;
    setTimeout(function () {
      img.classList.remove("lunge", "hurt");
      setSprite(side, "idle");
    }, EFFECT_MS);
  }

  function clearFx() {
    [0, 1].forEach(function (side) {
      var img = document.getElementById(side === 0 ? "duel-left" : "duel-right");
      if (!img) return;
      img.classList.remove("lunge", "hurt");
      setSprite(side, "idle");
    });
    var node = document.getElementById("duel-scene");
    if (!node) return;
    node.classList.remove("shake", "shake-hard");
    node.querySelectorAll(".dmg, .skill-pop, .hit-burst, .battle-flash").forEach(function (el) {
      el.remove();
    });
  }

  function outcomeText(result) {
    if (result === "draw") return "打成平手！";
    return playerName(result) + " 勝出！";
  }

  function showEnd(result) {
    document.getElementById("p1-card").classList.remove("is-turn");
    document.getElementById("p2-card").classList.remove("is-turn");
    document.getElementById("battle-banner").textContent = outcomeText(result);
    boards.hidden = true;
    endPanel.hidden = false;
    endActions.hidden = false;
    document.getElementById("end-title").textContent = outcomeText(result);
    document.getElementById("end-body").textContent =
      "玩家一餘下 " + hp[0] + " 點體力，玩家二餘下 " + hp[1] + " 點體力。";
    if (window.Sfx) {
      if (result === "draw" && window.Sfx.draw) window.Sfx.draw();
      else if (window.Sfx.win) window.Sfx.win();
    }
    if (live) live.textContent = outcomeText(result);
  }

  function lockBoard(side, choiceIndex, correct) {
    var host = document.getElementById("choices-" + side);
    if (!host) return;
    host.querySelectorAll("button").forEach(function (button, buttonIndex) {
      button.disabled = true;
      if (buttonIndex === choiceIndex) {
        button.classList.add("is-picked");
        button.classList.add(correct ? "is-right" : "is-wrong");
      }
    });
  }

  function renderMedia(q) {
    var host = document.getElementById("duel-media");
    if (!host) return;
    host.innerHTML = "";
    if (!q.fig && !q.pair) {
      host.hidden = true;
      return;
    }
    host.hidden = false;
    if (q.fig) {
      var img = document.createElement("img");
      img.className = "duel-fig-img";
      img.src = q.fig.src;
      img.alt = q.fig.alt || "";
      host.appendChild(img);
      return;
    }
    if (q.pair) {
      var pair = document.createElement("div");
      pair.className = "duel-pair";
      q.pair.forEach(function (item) {
        var card = document.createElement("figure");
        card.className = "duel-pair-item";
        var pic = document.createElement("img");
        pic.src = item.src;
        pic.alt = item.alt || item.name || "";
        card.appendChild(pic);
        if (item.name) {
          var cap = document.createElement("figcaption");
          cap.textContent = item.name;
          card.appendChild(cap);
        }
        pair.appendChild(card);
      });
      host.appendChild(pair);
    }
  }

  function fillBoard(side, q) {
    var host = document.getElementById("choices-" + side);
    host.innerHTML = "";
    q.choices.forEach(function (choice, choiceIndex) {
      var button = document.createElement("button");
      button.type = "button";
      var hasIcon = typeof choice !== "string" && choice.icon;
      button.className = "duel-choice" + (hasIcon ? " has-icon" : "");
      if (hasIcon) {
        var img = document.createElement("img");
        img.className = "duel-choice-icon";
        img.src = choice.icon;
        img.alt = "";
        button.appendChild(img);
        var span = document.createElement("span");
        span.className = "duel-choice-label";
        span.textContent = choice.label;
        button.appendChild(span);
      } else {
        button.textContent = typeof choice === "string" ? choice : choice.label;
      }
      button.addEventListener("click", function () { answer(side, choiceIndex); });
      host.appendChild(button);
    });
  }

  function ask() {
    questionStamp += 1;
    hideSheet();
    var done = DuelBank.winner(hp, index, round.length);
    if (done !== null) {
      showEnd(done);
      return;
    }
    var q = round[index];
    race = { answer: q.answer, hp: hp.slice(), answered: [false, false], closed: false };
    endPanel.hidden = true;
    endActions.hidden = true;
    boards.hidden = false;
    document.getElementById("duel-progress").textContent = "第 " + (index + 1) + "／" + round.length + " 題";
    document.getElementById("duel-stem").textContent = q.stem;
    document.getElementById("duel-note").textContent = "左邊是玩家一，右邊是玩家二。先按先計分；答錯後，另一位仍可作答。";
    renderMedia(q);
    fillBoard(0, q);
    fillBoard(1, q);
    showRace();
  }

  function playAfterPopup(stamp, side, foe, correct, damaged, finished) {
    var token = blowToken;
    window.setTimeout(function () {
      if (stamp !== questionStamp || token !== blowToken) return;
      if (sheet && !sheet.hidden) return;
      if (correct) {
        pose(side, "attack");
        if (damaged) {
          pose(foe, "hit");
          floatText(foe, hp[foe] <= 0 ? "擊破" : "-1", "skill-hit");
          burst(foe);
          shake(hp[foe] <= 0);
        }
        castSkill("重量衝擊");
      } else {
        pose(side, "hit");
        floatText(side, hp[side] <= 0 ? "倒地" : "-1", "hurt");
        burst(side);
        shake(false);
      }
      flashScene();
      if (window.Sfx) {
        if (correct) {
          window.Sfx.ok();
          if (window.Sfx.attack) window.Sfx.attack();
        } else {
          window.Sfx.bad();
          if (window.Sfx.hit) window.Sfx.hit();
        }
      }
      window.setTimeout(function () {
        if (stamp !== questionStamp) return;
        if (!finished) return;
        index += 1;
        var matchResult = DuelBank.winner(hp, index, round.length);
        if (matchResult === null) ask();
        else showEnd(matchResult);
      }, RESULT_MS);
    }, 50);
  }

  function answer(side, choiceIndex) {
    if (!race) return;
    var result = DuelBank.score(race, side, choiceIndex);
    if (!result.accepted) return;
    if (window.Sfx && window.Sfx.tap) window.Sfx.tap();
    race = result.state;
    hp = result.state.hp.slice();
    lockBoard(side, choiceIndex, result.correct);
    if (result.finished) {
      var foeHost = document.getElementById("choices-" + result.foe);
      if (foeHost) {
        foeHost.querySelectorAll("button").forEach(function (button) { button.disabled = true; });
      }
    }
    renderHp();
    showRace();
    var stamp = questionStamp;
    var finished = result.finished;
    var correct = result.correct;
    var damaged = result.damaged;
    var foe = result.foe;
    var q = round[index];
    if (!finished) {
      document.getElementById("duel-note").textContent = playerName(side) + " 答錯了，" + playerName(foe) + " 仍可作答。";
      playAfterPopup(stamp, side, foe, correct, damaged, false);
      return;
    }
    blowToken += 1;
    clearFx();
    var matchResult = DuelBank.winner(hp, index + 1, round.length);
    var kicker = playerName(side) + (correct ? " 答對了！" : " 答錯了。");
    var title = matchResult === null ? "這一題結束" : outcomeText(matchResult);
    var tone = correct ? "ok" : "bad";
    showSheet(kicker, title, q.explain, tone, "繼續", function () {
      hideSheet();
      playAfterPopup(stamp, side, foe, correct, damaged, true);
    });
  }

  function startMatch() {
    round = DuelBank.deal();
    hp = [HP_MAX, HP_MAX];
    index = 0;
    race = null;
    setup.hidden = true;
    match.hidden = false;
    boards.hidden = false;
    endPanel.hidden = true;
    endActions.hidden = true;
    setSprite(0, "idle");
    setSprite(1, "idle");
    renderLabels();
    renderHp();
    ask();
  }

  function showSetup() {
    clearFx();
    hideSheet();
    setup.hidden = false;
    match.hidden = true;
    hp = [HP_MAX, HP_MAX];
    renderHp();
    document.getElementById("battle-banner").textContent = "請兩位玩家選擇主角";
    document.getElementById("p1-card").classList.add("is-turn");
    document.getElementById("p2-card").classList.add("is-turn");
    paintSetup();
  }

  function paintSetup() {
    document.querySelectorAll("[data-setup-hero]").forEach(function (button) {
      var side = Number(button.getAttribute("data-setup-side"));
      var selected = button.getAttribute("data-setup-hero") === heroes[side];
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    setupNext.disabled = !(heroes[0] && heroes[1]);
    renderLabels();
    setSprite(0, "idle");
    setSprite(1, "idle");
  }

  document.querySelectorAll("[data-setup-hero]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (window.Sfx && window.Sfx.tap) window.Sfx.tap();
      heroes[Number(button.getAttribute("data-setup-side"))] = button.getAttribute("data-setup-hero");
      paintSetup();
    });
  });

  setupNext.addEventListener("click", function () {
    if (!heroes[0] || !heroes[1]) return;
    startMatch();
  });

  document.getElementById("rematch").addEventListener("click", function () {
    if (!heroes[0] || !heroes[1]) return;
    startMatch();
  });

  document.getElementById("reselect").addEventListener("click", showSetup);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !sheet.hidden) nextBtn.click();
  });

  paintSetup();
  renderHp();
})();
