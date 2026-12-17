(function (root) {
  "use strict";

  var VFX_MS = 1200;
  var HIT_AT = 650;

  function create(opts) {
    var HP_MAX = opts.hp || 5;
    var total = opts.total;
    var bossSrc = opts.bossSrc;
    var bossPoses = opts.bossPoses || null;
    var hp = { player: HP_MAX, boss: HP_MAX };
    var phase = "play";
    var correctCount = 0;
    var roundIndex = 0;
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

    function bossFile(pose) {
      if (bossPoses && bossPoses[pose]) return bossPoses[pose];
      if (pose === "idle") return bossSrc || "";
      return "";
    }

    ["idle", "attack", "hit"].forEach(function (pose) {
      var img = new Image();
      img.src = root.Hero.src(pose);
      var file = bossFile(pose);
      if (file) {
        var bossImg = new Image();
        bossImg.src = file;
      }
    });
    if (boss && bossFile("idle")) boss.src = bossFile("idle");

    function later(fn, ms) {
      return setTimeout(fn, ms);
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
        if (meter) {
          meter.setAttribute("aria-valuemax", String(HP_MAX));
          meter.setAttribute("aria-valuenow", String(value));
        }
        if (card) card.classList.toggle("low", value > 0 && value <= 2);
      });
    }

    function showPill() {
      if (pill) pill.textContent = "第 " + (roundIndex + 1) + "／" + total + " 題";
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
      player.src = root.Hero.src("idle");
      if (bossFile("idle")) boss.src = bossFile("idle");
    }

    function playVfx(correct, done) {
      phase = "vfx";
      resetActors();
      if (correct) {
        root.Sfx.attack();
        player.src = root.Hero.src("attack");
        player.classList.add("lunge");
        shot.className = "shot to-boss";
        later(function () {
          if (bossFile("hit")) boss.src = bossFile("hit");
          boss.classList.add("hurt");
          scene.classList.add("shake");
          hp.boss = Math.max(0, hp.boss - 1);
          renderHp();
          floatDmg(document.getElementById("boss-card"));
        }, HIT_AT);
      } else {
        root.Sfx.hit();
        if (bossFile("attack")) boss.src = bossFile("attack");
        boss.classList.add("lunge");
        player.src = root.Hero.src("hit");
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
        if (hp.player <= 0 || hp.boss <= 0 || roundIndex >= total) endRound();
        else {
          phase = "play";
          done();
        }
      }, VFX_MS);
    }

    function endRound() {
      phase = "over";
      var title;
      var body = "你答對了 " + correctCount + "／" + total + " 題。";
      var tone = "ok";
      if (hp.boss <= 0 || hp.player > hp.boss) {
        title = "你贏了！";
        body += opts.winExtra;
        root.Sfx.win();
      } else if (hp.player < hp.boss || hp.player <= 0) {
        title = "這次輸了。";
        body += opts.loseExtra;
        tone = "bad";
        root.Sfx.lose();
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

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || sheet.hidden) return;
      var button = sheetActions.querySelector("button");
      if (button) button.click();
    });

    renderHp();

    return {
      showPill: showPill,
      busy: function () { return phase !== "play"; },
      note: function (say) {
        if (phase !== "play") return;
        phase = "feedback";
        openSheet("請先作答", say, [
          {
            label: "知道了",
            kind: "orange",
            onClick: function () {
              closeSheet();
              phase = "play";
            }
          }
        ], "");
      },
      grade: function (correct, say) {
        if (phase !== "play") return;
        phase = "feedback";
        if (correct) correctCount += 1;
        if (correct) root.Sfx.ok();
        else root.Sfx.bad();
        openSheet(correct ? "答對了！" : "答錯了。", say, [
          {
            label: "繼續",
            kind: "orange",
            onClick: function () {
              closeSheet();
              playVfx(correct, opts.onNext);
            }
          }
        ], correct ? "ok" : "bad");
      }
    };
  }

  root.Battle = { create: create };
})(window);
