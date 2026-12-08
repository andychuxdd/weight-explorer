(function (root) {
  "use strict";

  var OK = { 0: true, 1: true, 2: true, 3: true };

  function src(kg) {
    if (!OK[kg]) return "";
    return "assets/objects/v2/dial-fullface-" + kg + "kg.png";
  }

  function audit(kg, answer) {
    var errors = [];
    var file = src(kg);
    if (!file) errors.push("kg");
    if (answer !== kg + " kg") errors.push("answer");
    if (file.indexOf("dial-fullface-" + kg + "kg.png") < 0) errors.push("file");
    if (/\.svg|half|side|negative/i.test(file)) errors.push("banned");
    return errors;
  }

  root.DialMap = { src: src, audit: audit };
})(typeof window !== "undefined" ? window : globalThis);
