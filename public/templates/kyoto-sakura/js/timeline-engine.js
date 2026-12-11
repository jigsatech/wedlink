/* ============================================================================
   Lentera Senja Kyoto (Sakura Kertas) - 2.5D Timeline & Virtual Scroll Engine
   Merekonstruksi mekanik inti dari _nuxt/06accaf.js (mod 754) & _nuxt/2757f51.js (mod 1226):
   1. sampleTl()      : interpolasi keyframe lokal (0..100%) berdasarkan progres global
   2. applySample()   : tulis translate3d(), scale(), rotate(), opacity ramah GPU
   3. Layer culling   : sembunyikan layer di luar rentang aktif (visibility: hidden)
   4. Virtual scroll  : auto-play lewat requestAnimationFrame tanpa scrollTo jitter
   5. Manual scroll   : sinkronisasi scrollY halaman <-> progres 0..100%
   ============================================================================ */
(function (global) {
  "use strict";

  var SK = (global.SK = global.SK || {});

  var FIELDS = ["x", "y", "scale", "rotate", "opacity"];
  var DEFAULTS = { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 };

  function num(val, fallback) {
    return val === "" || val == null || isNaN(Number(val)) ? fallback : Number(val);
  }

  function normalizeKey(raw, idx) {
    var out = { at: num(raw && raw.at, idx * 100) };
    for (var i = 0; i < FIELDS.length; i++) {
      var f = FIELDS[i];
      out[f] = num(raw && raw[f], DEFAULTS[f]);
    }
    return out;
  }

  /**
   * Menghitung nilai transformasi & opacity sebuah blok pada progres global (0..100).
   */
  function sampleTl(tl, globalPct) {
    if (!tl || !tl.on || !Array.isArray(tl.keys) || !tl.keys.length) return null;

    var keys = tl.keys.map(normalizeKey).sort(function (a, b) { return a.at - b.at; });
    var from = num(tl.from, 0);
    var to = num(tl.to, 100);
    var span = Math.max(1e-4, to - from);
    var localPct = Math.min(100, Math.max(0, ((num(globalPct, 0) - from) / span) * 100));

    var k0 = keys[0];
    var k1 = keys[keys.length - 1];
    if (localPct <= k0.at) {
      k1 = k0;
    } else if (localPct >= k1.at) {
      k0 = k1;
    } else {
      for (var i = 0; i < keys.length - 1; i++) {
        if (localPct >= keys[i].at && localPct <= keys[i + 1].at) {
          k0 = keys[i];
          k1 = keys[i + 1];
          break;
        }
      }
    }

    var t = k1.at === k0.at ? 0 : Math.min(1, Math.max(0, (localPct - k0.at) / (k1.at - k0.at)));
    var sample = {};
    for (var j = 0; j < FIELDS.length; j++) {
      var f = FIELDS[j];
      sample[f] = k0[f] + (k1[f] - k0[f]) * t;
    }

    sample.hidden = Boolean(tl.clip && (globalPct < from || globalPct > to));
    sample.inCullWindow = tl.clip
      ? globalPct >= from - 2 && globalPct <= to + 1
      : globalPct >= from - 1;
    return sample;
  }

  function applySampleToEl(el, sample, isInteractive) {
    if (!el || !sample) return;

    /* Layer culling agar browser hanya mengkomposisi layer di babak aktif */
    if (!sample.inCullWindow) {
      if (el.style.visibility !== "hidden") {
        el.style.visibility = "hidden";
        el.style.willChange = "auto";
        el.style.backfaceVisibility = "";
        el.style.pointerEvents = "none";
      }
      return;
    }

    if (el.style.visibility !== "visible") {
      el.style.visibility = "visible";
      el.style.willChange = "transform";
      el.style.backfaceVisibility = "hidden";
    }

    var tr =
      "translate3d(" +
      sample.x.toFixed(2) + "px, " +
      sample.y.toFixed(2) + "px, 0px) " +
      "scale(" + sample.scale.toFixed(4) + ") " +
      "rotate(" + sample.rotate.toFixed(3) + "deg)";

    el.style.transform = tr;
    el.style.opacity = sample.hidden ? "0" : String(Number(sample.opacity.toFixed(4)));
    el.style.pointerEvents = !sample.hidden && isInteractive ? "auto" : "none";
  }

  function collectTl(blocks, acc) {
    var list = acc || [];
    (blocks || []).forEach(function (b) {
      if (b && b.tl && b.tl.on) list.push(b);
      if (b && Array.isArray(b.children)) collectTl(b.children, list);
    });
    return list;
  }

  function stageScale(stageCfg, vw, vh) {
    var w = Math.max(1, num(stageCfg && stageCfg.w, 390));
    var h = Math.max(1, num(stageCfg && stageCfg.h, 844));
    var fit = (stageCfg && stageCfg.fit) || "contain";
    var sx = vw / w;
    var sy = vh / h;
    if (fit === "cover") return Math.max(sx, sy);
    if (fit === "width") return sx;
    return Math.min(sx, sy);
  }

  /**
   * Engine utama penggerak timeline panggung 390x844.
   */
  function TimelineEngine(options) {
    this.root = options.root;
    this.runwayEl = options.runwayEl;
    this.config = options.config;
    this.blocks = options.blocks || [];
    this.onProgress = options.onProgress || function () {};
    this.onPlayState = options.onPlayState || function () {};
    this.onModeChange = options.onModeChange || function () {};

    this.items = collectTl(this.blocks, []).map(function (b) {
      return {
        id: b.id,
        tl: b.tl,
        isInteractive: String(b.cls || "").indexOf("is-interactive") !== -1,
        el: null
      };
    });

    this.progress = 0; // 0..100
    this.playing = false;
    this.mode = this.config.autoScroll && this.config.autoScroll.on ? "auto" : "manual";
    this._raf = null;
    this._glideRaf = null;
    this._lastTs = null;
    this._lockHandlers = null;
    this._onScroll = null;
  }

  TimelineEngine.prototype.bindElements = function () {
    var root = this.root;
    this.items.forEach(function (item) {
      item.el = root.querySelector('[data-block-id="' + item.id + '"]');
    });
    this.render(this.progress);
  };

  TimelineEngine.prototype.getRunwayPixels = function () {
    if (this.runwayEl) {
      var h = this.runwayEl.offsetHeight - global.innerHeight;
      if (h > 200) return h;
    }
    return Math.max(3600, ((this.config.lengthVh || 1060) / 100 - 1) * (global.innerHeight || 844));
  };

  TimelineEngine.prototype.render = function (pct) {
    var clamped = Math.min(100, Math.max(0, Number(pct) || 0));
    this.progress = clamped;
    for (var i = 0; i < this.items.length; i++) {
      var item = this.items[i];
      if (!item.el) continue;
      var s = sampleTl(item.tl, clamped);
      applySampleToEl(item.el, s, item.isInteractive);
    }
    this.onProgress(clamped);
  };

  TimelineEngine.prototype.start = function () {
    if (this.mode === "auto") {
      this.lockManualScroll();
      this.play();
    } else {
      this.bindManualScroll();
    }
  };

  TimelineEngine.prototype.play = function () {
    if (this.mode !== "auto") this.setMode("auto");
    if (this.progress >= 99.95) this.render(0);
    if (this.playing) return;

    this.playing = true;
    this._lastTs = null;
    this.onPlayState(true);

    var self = this;
    var speed = (this.config.autoScroll && this.config.autoScroll.speed) || 180;

    function tick(ts) {
      if (!self.playing) return;
      if (self._lastTs == null) self._lastTs = ts;
      var dt = Math.min(0.05, (ts - self._lastTs) / 1000);
      self._lastTs = ts;

      var deltaPct = ((speed * dt) / self.getRunwayPixels()) * 100;
      var next = Math.min(100, self.progress + deltaPct);
      self.render(next);

      if (next >= 100) {
        self.pause();
        return;
      }
      self._raf = global.requestAnimationFrame(tick);
    }

    this._raf = global.requestAnimationFrame(tick);
  };

  TimelineEngine.prototype.pause = function () {
    this.playing = false;
    if (this._raf) {
      global.cancelAnimationFrame(this._raf);
      this._raf = null;
    }
    this.onPlayState(false);
  };

  TimelineEngine.prototype.togglePlay = function () {
    if (this.playing) this.pause();
    else this.play();
  };

  TimelineEngine.prototype.seekTo = function (pct) {
    this.cancelGlide();
    var target = Math.min(100, Math.max(0, Number(pct) || 0));
    this.render(target);
    if (this.mode === "manual") {
      var y = (target / 100) * this.getRunwayPixels();
      global.scrollTo(0, Math.round(y));
    }
  };

  TimelineEngine.prototype.glideTo = function (pct) {
    this.pause();
    this.cancelGlide();
    var start = this.progress;
    var target = Math.min(100, Math.max(0, Number(pct) || 0));
    var dist = Math.abs(target - start);
    if (dist < 0.2) {
      this.seekTo(target);
      return;
    }

    var duration = Math.min(1100, Math.max(280, dist * 22));
    var t0 = null;
    var self = this;

    function step(ts) {
      if (t0 == null) t0 = ts;
      var u = Math.min(1, (ts - t0) / duration);
      var ease = u < 0.5 ? 2 * u * u : -1 + (4 - 2 * u) * u;
      var val = start + (target - start) * ease;
      self.seekTo(val);
      if (u < 1) self._glideRaf = global.requestAnimationFrame(step);
      else self._glideRaf = null;
    }

    this._glideRaf = global.requestAnimationFrame(step);
  };

  TimelineEngine.prototype.cancelGlide = function () {
    if (this._glideRaf) {
      global.cancelAnimationFrame(this._glideRaf);
      this._glideRaf = null;
    }
  };

  TimelineEngine.prototype.setMode = function (nextMode) {
    if (nextMode === this.mode) return;
    this.mode = nextMode;
    if (nextMode === "manual") {
      this.pause();
      this.unlockManualScroll();
      this.bindManualScroll();
      global.scrollTo(0, Math.round((this.progress / 100) * this.getRunwayPixels()));
    } else {
      this.unbindManualScroll();
      this.lockManualScroll();
    }
    this.onModeChange(nextMode);
  };

  TimelineEngine.prototype.bindManualScroll = function () {
    if (this._onScroll) return;
    var self = this;
    var ticking = false;
    this._onScroll = function () {
      if (ticking || self.mode !== "manual") return;
      ticking = true;
      global.requestAnimationFrame(function () {
        ticking = false;
        var maxY = Math.max(1, self.getRunwayPixels());
        var y = global.pageYOffset || document.documentElement.scrollTop || 0;
        self.render((y / maxY) * 100);
      });
    };
    global.addEventListener("scroll", this._onScroll, { passive: true });
  };

  TimelineEngine.prototype.unbindManualScroll = function () {
    if (!this._onScroll) return;
    global.removeEventListener("scroll", this._onScroll);
    this._onScroll = null;
  };

  /* Kunci scroll manual saat mode Auto-Scroll aktif, kecuali di dalam modal/input */
  TimelineEngine.prototype.lockManualScroll = function () {
    if (this._lockHandlers) return;
    var isAllowedTarget = function (target) {
      return Boolean(target && target.closest && target.closest(".sk-modal, input, select, textarea, button"));
    };
    var stopEvent = function (e) {
      if (!isAllowedTarget(e.target) && e.cancelable) e.preventDefault();
    };
    var keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Spacebar"];
    var stopKey = function (e) {
      if (!isAllowedTarget(e.target) && keys.indexOf(e.key) >= 0 && e.cancelable) e.preventDefault();
    };
    this._lockHandlers = { stopEvent: stopEvent, stopKey: stopKey };
    global.addEventListener("wheel", stopEvent, { passive: false });
    global.addEventListener("touchmove", stopEvent, { passive: false });
    global.addEventListener("keydown", stopKey);
  };

  TimelineEngine.prototype.unlockManualScroll = function () {
    if (!this._lockHandlers) return;
    global.removeEventListener("wheel", this._lockHandlers.stopEvent);
    global.removeEventListener("touchmove", this._lockHandlers.stopEvent);
    global.removeEventListener("keydown", this._lockHandlers.stopKey);
    this._lockHandlers = null;
  };

  SK.TimelineEngine = TimelineEngine;
  SK.stageScale = stageScale;
  SK.sampleTl = sampleTl;
})(window);
