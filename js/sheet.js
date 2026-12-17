(function (root) {
  "use strict";

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function isSvg(src) {
    return /\.svg(\?|$)/.test(src || "");
  }

  function placeArt(parent, src, alt, className) {
    if (isSvg(src)) {
      var slot = document.createElement("span");
      slot.className = className || "ws-svg";
      parent.appendChild(slot);
      fetch(src).then(function (res) { return res.text(); }).then(function (text) {
        slot.innerHTML = text;
        var svg = slot.querySelector("svg");
        if (!svg) return;
        svg.setAttribute("role", "img");
        svg.setAttribute("focusable", "false");
        if (alt) svg.setAttribute("aria-label", alt);
      }).catch(function () {
        slot.textContent = alt || "";
      });
      return slot;
    }
    var img = document.createElement("img");
    if (className) img.className = className;
    img.src = src;
    img.alt = alt || "";
    parent.appendChild(img);
    return img;
  }

  function show(host, question) {
    host.innerHTML = "";
    host.classList.toggle("has-many-rows", (question.rows || []).length >= 3);
    if (question.lead) {
      var lead = el("p", "ws-lead", question.lead);
      host.appendChild(lead);
    }
    if (question.pair && question.pair.length) {
      var pair = el("div", "ws-pair");
      question.pair.forEach(function (item) {
        var card = el("article", "ws-obj");
        if (item.side) card.appendChild(el("span", "ws-side", item.side));
        placeArt(card, item.src, item.alt || "", "ws-obj-art");
        if (item.name) card.appendChild(el("p", "ws-obj-name", item.name));
        pair.appendChild(card);
      });
      host.appendChild(pair);
    }
    if (question.figs && question.figs.length) {
      var row = el("div", "ws-figs" + (question.figStack === "stack" ? " is-stack" : ""));
      question.figs.forEach(function (fig) {
        var wrap = el("figure", "ws-fig");
        placeArt(wrap, fig.src, fig.alt || "", "ws-fig-art");
        if (fig.cap) wrap.appendChild(el("figcaption", "ws-cap", fig.cap));
        row.appendChild(wrap);
      });
      host.appendChild(row);
    }

    function appendBlank(parent, part) {
      var input = document.createElement("input");
      input.className = "ws-blank" + (part.wide ? " wide" : "");
      input.setAttribute("inputmode", "numeric");
      input.setAttribute("aria-label", part.label || "答案");
      input.setAttribute("data-answer", String(part.blank));
      input.autocomplete = "off";
      parent.appendChild(input);
      if (part.suffix) parent.appendChild(el("span", "ws-text", part.suffix));
    }

    function appendPart(line, part) {
      if (part.icon) {
        placeArt(line, part.icon, part.alt || "", "ws-icon" + (part.wide ? " wide" : ""));
      } else if (part.text) {
        line.appendChild(el("span", "ws-text", part.text));
      } else if (part.blank) {
        var cluster = el("span", "ws-keep");
        appendBlank(cluster, part);
        line.appendChild(cluster);
      } else if (part.hl) {
        var group = el("span", "ws-hl is-compact");
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", "選擇重或輕");
        group.setAttribute("data-answer", part.hl);
        group.appendChild(el("span", "ws-paren is-open", "（"));
        ["重", "輕"].forEach(function (word, index) {
          if (index) group.appendChild(el("span", "ws-slash", "／"));
          var button = el("button", "ws-circle", word);
          button.type = "button";
          button.setAttribute("data-choice", word);
          button.setAttribute("aria-pressed", "false");
          group.appendChild(button);
        });
        group.appendChild(el("span", "ws-paren is-close", "）"));
        line.appendChild(group);
      } else if (part.pick) {
        var hasIcon = part.pick.some(function (word) { return typeof word !== "string" && word.icon; });
        var hasMulti = part.pick.some(function (word) {
          var lbl = typeof word === "string" ? word : word.label;
          return !hasIcon && lbl.length > 1;
        });
        var picks = el("span", "ws-hl" + (hasIcon ? " has-icons" : hasMulti ? " has-pills" : " is-compact"));
        picks.setAttribute("role", "group");
        picks.setAttribute("aria-label", "圈選答案");
        picks.setAttribute("data-answer", part.answer);
        picks.appendChild(el("span", "ws-paren is-open", "（"));
        part.pick.forEach(function (word, index) {
          if (index) picks.appendChild(el("span", "ws-slash", "／"));
          var label = typeof word === "string" ? word : word.label;
          var cls = "ws-circle" + (word.icon ? " has-icon" : label.length > 1 ? " is-pill" : "");
          var button = el("button", cls);
          button.type = "button";
          if (word.icon) {
            placeArt(button, word.icon, "", "ws-pick-art");
            button.appendChild(el("span", "ws-pick-label", label));
          } else {
            button.textContent = label;
          }
          button.setAttribute("data-choice", label);
          button.setAttribute("aria-pressed", "false");
          picks.appendChild(button);
        });
        picks.appendChild(el("span", "ws-paren is-close", "）"));
        line.appendChild(picks);
      }
    }

    function hlIndexIn(row) {
      var index;
      for (index = 0; index < row.length; index += 1) {
        if (row[index].hl) return index;
      }
      return -1;
    }

    function renderCompare(line, row, hi) {
      var splitAt = 0;
      var k;
      for (k = 0; k < hi; k += 1) {
        if (row[k].blank) splitAt = k + 1;
      }

      var wrap = el("span", "ws-compare");

      if (splitAt > 0) {
        var prefix = el("span", "ws-prefix");
        var p = 0;
        while (p < splitAt) {
          var pPart = row[p];
          var pNext = row[p + 1];
          if (pPart.text && pNext && pNext.blank && p + 1 < splitAt) {
            var pCluster = el("span", "ws-keep");
            pCluster.appendChild(el("span", "ws-text", pPart.text));
            appendBlank(pCluster, pNext);
            prefix.appendChild(pCluster);
            p += 2;
          } else {
            appendPart(prefix, pPart);
            p += 1;
          }
        }
        wrap.appendChild(prefix);
      }

      var unit = el("span", "ws-compare-unit");
      var phrase = el("span", "ws-phrase");
      for (k = splitAt; k < hi; k += 1) {
        appendPart(phrase, row[k]);
      }
      var choice = el("span", "ws-choice");
      appendPart(choice, row[hi]);

      unit.appendChild(phrase);
      unit.appendChild(choice);

      var after = row[hi + 1];
      if (after && after.blank) {
        var answer = el("span", "ws-answer");
        appendBlank(answer, after);
        unit.appendChild(answer);
      } else if (after && after.text === "。") {
        unit.appendChild(el("span", "ws-text ws-period", "。"));
      }

      wrap.appendChild(unit);
      line.appendChild(wrap);
    }

    var block = el("div", "ws-lines");
    (question.rows || []).forEach(function (row) {
      var line = el("div", "ws-line");
      var hi = hlIndexIn(row);
      if (hi >= 0) {
        renderCompare(line, row, hi);
        block.appendChild(line);
        return;
      }
      var i;
      for (i = 0; i < row.length; i += 1) {
        var part = row[i];
        var next = row[i + 1];
        if (part.text && next && next.blank) {
          var cluster = el("span", "ws-keep");
          cluster.appendChild(el("span", "ws-text", part.text));
          appendBlank(cluster, next);
          line.appendChild(cluster);
          i += 1;
        } else if (part.pick && next && next.text === "。") {
          var tail = el("span", "ws-tail");
          appendPart(tail, part);
          tail.appendChild(el("span", "ws-text ws-period", "。"));
          line.appendChild(tail);
          i += 1;
        } else if (i === 0 && part.text && next && next.pick) {
          var withChoice = el("span", "ws-with");
          withChoice.appendChild(el("span", "ws-text", part.text));
          var choiceTail = el("span", "ws-tail");
          appendPart(choiceTail, next);
          var consumed = 1;
          if (row[i + 2] && row[i + 2].text === "。") {
            choiceTail.appendChild(el("span", "ws-text ws-period", "。"));
            consumed = 2;
          }
          i += consumed;
          withChoice.appendChild(choiceTail);
          line.appendChild(withChoice);
        } else {
          appendPart(line, part);
        }
      }
      block.appendChild(line);
    });
    if (question.hint) block.appendChild(el("p", "ws-hint", question.hint));
    host.appendChild(block);
    host.onclick = function (event) {
      var button = event.target.closest(".ws-circle");
      if (!button) return;
      var group = button.parentNode;
      group.querySelectorAll(".ws-circle").forEach(function (item) {
        item.classList.remove("is-picked");
        item.setAttribute("aria-pressed", "false");
      });
      button.classList.add("is-picked");
      button.setAttribute("aria-pressed", "true");
    };
    return host;
  }

  function grade(host) {
    var blanks = host.querySelectorAll("[data-answer].ws-blank");
    var groups = host.querySelectorAll(".ws-hl[data-answer]");
    var any = false;
    var ok = true;
    blanks.forEach(function (input) {
      var value = input.value.replace(/\s+/g, "");
      if (value) any = true;
      if (value !== String(input.getAttribute("data-answer"))) ok = false;
    });
    groups.forEach(function (group) {
      var picked = group.querySelector(".ws-circle.is-picked");
      if (picked) any = true;
      if (!picked || picked.getAttribute("data-choice") !== group.getAttribute("data-answer")) ok = false;
    });
    return { empty: !any, ok: ok && any };
  }

  root.Sheet = { show: show, grade: grade };
})(window);
