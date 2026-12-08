(function (root) {
  "use strict";

  var OK = { 0: true, 1: true, 2: true, 3: true };
  var GRAMS = { 0: true, 200: true, 400: true, 550: true, 800: true, 1000: true };

  function src(kg) {
    if (!OK[kg]) return "";
    return "assets/objects/v2/dial-fullface-" + kg + "kg.png";
  }

  function srcGrams(grams) {
    if (!GRAMS[grams]) return "";
    return "assets/objects/v2/dial-0to1kg-" + grams + "g.png";
  }

  function banned(file) {
    return /\.svg|half|side|negative/i.test(file);
  }

  function audit(kg, answer) {
    var errors = [];
    var file = src(kg);
    if (!file) errors.push("kg");
    if (answer !== kg + " kg") errors.push("answer");
    if (file.indexOf("dial-fullface-" + kg + "kg.png") < 0) errors.push("file");
    if (banned(file)) errors.push("banned");
    return errors;
  }

  function auditGrams(grams) {
    var errors = [];
    var file = srcGrams(grams);
    if (!file) errors.push("grams");
    if (file.indexOf("dial-0to1kg-" + grams + "g.png") < 0) errors.push("file");
    if (banned(file)) errors.push("banned");
    return errors;
  }

  root.DialMap = { src: src, audit: audit, srcGrams: srcGrams, auditGrams: auditGrams };
})(typeof window !== "undefined" ? window : globalThis);
