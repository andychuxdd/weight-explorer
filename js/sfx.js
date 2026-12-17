(function (root) {
  "use strict";

  var KEY = "weight-mute";

  var Sfx = {
    muted: false,
    ctx: null,
    bus: null,
    live: [],
    noiseBuf: null,

    init: function () {
      try {
        this.muted = root.localStorage && root.localStorage.getItem(KEY) === "1";
      } catch (err) {
        this.muted = false;
      }
      var self = this;
      document.querySelectorAll("[data-sound-toggle]").forEach(function (button) {
        if (button.dataset.bound === "1") return;
        button.dataset.bound = "1";
        button.addEventListener("click", function () { self.toggle(); });
      });
      this.syncButtons();
    },

    ensure: function () {
      if (!this.ctx) {
        var Ctx = root.AudioContext || root.webkitAudioContext;
        if (!Ctx) return null;
        this.ctx = new Ctx();
        this.bus = this.ctx.createGain();
        this.bus.gain.value = 0.9;
        this.bus.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    },

    unlock: function () {
      var ctx = this.ensure();
      if (!ctx || this.primed) return;
      this.primed = true;
      try {
        var buf = ctx.createBuffer(1, 1, ctx.sampleRate);
        var src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.bus);
        src.start(0);
      } catch (err) {}
    },

    silence: function () {
      this.live.forEach(function (node) {
        try { if (node.stop) node.stop(); } catch (err) {}
        try { if (node.disconnect) node.disconnect(); } catch (err) {}
      });
      this.live = [];
    },

    keep: function (node, seconds) {
      this.live.push(node);
      var self = this;
      root.setTimeout(function () {
        var i = self.live.indexOf(node);
        if (i >= 0) self.live.splice(i, 1);
      }, Math.ceil(seconds * 1000) + 80);
    },

    noise: function (ctx) {
      if (this.noiseBuf) return this.noiseBuf;
      var len = Math.floor(ctx.sampleRate * 0.4);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      return buf;
    },

    env: function (peak, dur, delay) {
      if (this.muted) return null;
      var ctx = this.ensure();
      if (!ctx) return null;
      var gain = ctx.createGain();
      var t = ctx.currentTime + (delay || 0);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, 0.04));
      gain.connect(this.bus);
      return { ctx: ctx, gain: gain, t: t };
    },

    tone: function (freq, dur, type, peak, delay) {
      var slot = this.env(peak, dur, delay);
      if (!slot) return;
      var osc = slot.ctx.createOscillator();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, slot.t);
      osc.connect(slot.gain);
      osc.start(slot.t);
      osc.stop(slot.t + dur + 0.02);
      this.keep(osc, (delay || 0) + dur + 0.05);
    },

    sweep: function (from, to, dur, type, peak, delay) {
      var slot = this.env(peak, dur, delay);
      if (!slot) return;
      var osc = slot.ctx.createOscillator();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(from, slot.t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(to, 40), slot.t + dur);
      osc.connect(slot.gain);
      osc.start(slot.t);
      osc.stop(slot.t + dur + 0.02);
      this.keep(osc, (delay || 0) + dur + 0.05);
    },

    burst: function (dur, peak, delay, fromHz, toHz) {
      var slot = this.env(peak, dur, delay);
      if (!slot) return;
      var src = slot.ctx.createBufferSource();
      src.buffer = this.noise(slot.ctx);
      var filter = slot.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(fromHz, slot.t);
      filter.frequency.exponentialRampToValueAtTime(Math.max(toHz, 80), slot.t + dur);
      src.connect(filter);
      filter.connect(slot.gain);
      src.start(slot.t);
      src.stop(slot.t + dur + 0.02);
      this.keep(src, (delay || 0) + dur + 0.05);
    },

    ok: function () {
      this.tone(523, 0.09, "sine", 0.22, 0);
      this.tone(659, 0.1, "sine", 0.2, 0.08);
      this.tone(784, 0.16, "triangle", 0.16, 0.16);
    },

    bad: function () {
      this.sweep(349, 196, 0.28, "triangle", 0.22, 0);
      this.burst(0.12, 0.08, 0, 280, 120);
    },

    attack: function () {
      this.burst(0.22, 0.16, 0, 420, 1600);
      this.sweep(330, 740, 0.2, "sawtooth", 0.1, 0);
    },

    hit: function () {
      this.burst(0.18, 0.2, 0, 200, 70);
      this.sweep(196, 82, 0.26, "sine", 0.22, 0);
    },

    tap: function () {
      this.tone(620, 0.05, "sine", 0.11, 0);
    },

    draw: function () {
      this.tone(440, 0.14, "sine", 0.16, 0);
      this.tone(523, 0.16, "sine", 0.16, 0.14);
      this.tone(440, 0.22, "triangle", 0.14, 0.28);
    },

    win: function () {
      var notes = [523, 659, 784, 1046];
      for (var i = 0; i < notes.length; i += 1) this.tone(notes[i], 0.16, "sine", 0.18, i * 0.11);
    },

    lose: function () {
      this.tone(392, 0.16, "triangle", 0.16, 0);
      this.tone(311, 0.22, "triangle", 0.14, 0.14);
      this.tone(247, 0.28, "sine", 0.12, 0.28);
    },

    toggle: function () {
      this.muted = !this.muted;
      try {
        if (root.localStorage) root.localStorage.setItem(KEY, this.muted ? "1" : "0");
      } catch (err) {}
      if (this.muted) this.silence();
      this.syncButtons();
      if (!this.muted) this.tone(880, 0.06, "sine", 0.12, 0);
    },

    syncButtons: function () {
      var muted = this.muted;
      document.querySelectorAll("[data-sound-toggle]").forEach(function (button) {
        button.setAttribute("aria-pressed", muted ? "true" : "false");
        var label = button.querySelector("[data-sound-label]");
        if (label) label.textContent = muted ? "音效關" : "音效開";
      });
    }
  };

  function arm() {
    function kick() { Sfx.unlock(); }
    root.addEventListener("pointerdown", kick, true);
    root.addEventListener("keydown", kick, true);
  }

  root.Sfx = Sfx;
  arm();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { Sfx.init(); });
  else Sfx.init();
})(window);
