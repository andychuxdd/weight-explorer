(function (root) {
  "use strict";

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function show(host, question) {
    host.innerHTML = "";
    if (question.lead) {
      var lead = el("p", "ws-lead", question.lead);
      host.appendChild(lead);
    }
    if (question.figs && question.figs.length) {
      var row = el("div", "ws-figs");
      question.figs.forEach(function (fig) {
        var wrap = el("figure", "ws-fig");
        var img = document.createElement("img");
        img.src = fig.src;
        img.alt = fig.alt || "";
        wrap.appendChild(img);
        if (fig.cap) wrap.appendChild(el("figcaption", "ws-cap", fig.cap));
        row.appendChild(wrap);
      });
      host.appendChild(row);
    }
    var block = el("div", "ws-lines");
    (question.rows || []).forEach(function (row) {
      var line = el("div", "ws-line");
      row.forEach(function (part) {
        if (part.text) {
          line.appendChild(el("span", "ws-text", part.text));
        } else if (part.blank) {
          var input = document.createElement("input");
          input.className = "ws-blank" + (part.wide ? " wide" : "");
          input.setAttribute("inputmode", "numeric");
          input.setAttribute("aria-label", part.label || "答案");
          input.setAttribute("data-answer", String(part.blank));
          input.autocomplete = "off";
          line.appendChild(input);
          if (part.suffix) line.appendChild(el("span", "ws-text", part.suffix));
        } else if (part.hl) {
          var group = el("span", "ws-hl");
          group.setAttribute("role", "group");
          group.setAttribute("aria-label", "選擇重或輕");
          group.setAttribute("data-answer", part.hl);
          group.appendChild(el("span", "ws-paren", "（"));
          ["重", "輕"].forEach(function (word, index) {
            if (index) group.appendChild(el("span", "ws-slash", "／"));
            var button = el("button", "ws-circle", word);
            button.type = "button";
            button.setAttribute("data-choice", word);
            group.appendChild(button);
          });
          group.appendChild(el("span", "ws-paren", "）"));
          line.appendChild(group);
        } else if (part.pick) {
          var picks = el("span", "ws-hl");
          picks.setAttribute("role", "group");
          picks.setAttribute("aria-label", "圈選答案");
          picks.setAttribute("data-answer", part.answer);
          picks.appendChild(el("span", "ws-paren", "（"));
          part.pick.forEach(function (word, index) {
            if (index) picks.appendChild(el("span", "ws-slash", "／"));
            var button = el("button", "ws-circle", word);
            button.type = "button";
            button.setAttribute("data-choice", word);
            picks.appendChild(button);
          });
          picks.appendChild(el("span", "ws-paren", "）"));
          line.appendChild(picks);
        }
      });
      block.appendChild(line);
    });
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
