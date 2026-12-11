/**
 * Pengontrol Musik Latar Tema Harvest Moon
 * - Mendukung MP3 kustom lewat WEDDING_CONFIG.musicUrl.
 * - Jika kosong, memutar melodi pastoral Musim Semi (petikan gitar + suling lembut) 100% offline.
 */
(function () {
  class WeddingAudioController {
    constructor() {
      this.playing = false;
      this.ctx = null;
      this.masterGain = null;
      this.timer = null;
      this.step = 0;
      this.audioEl = null;
      this.onChange = null;
    }

    _notify() {
      if (typeof this.onChange === "function") {
        this.onChange(this.playing);
      }
    }

    _useCustomFile() {
      var cfg = window.WEDDING_CONFIG || {};
      return Boolean(cfg.musicUrl && cfg.musicUrl.trim().length > 0);
    }

    start() {
      if (this.playing) return;

      if (this._useCustomFile()) {
        if (!this.audioEl) {
          this.audioEl = new Audio(window.WEDDING_CONFIG.musicUrl.trim());
          this.audioEl.loop = true;
          this.audioEl.volume = 0.55;
        }
        var p = this.audioEl.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            this.playing = true;
            this._notify();
          }).catch(() => {
            this.playing = false;
            this._notify();
          });
        } else {
          this.playing = true;
          this._notify();
        }
        return;
      }

      try {
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        if (!this.ctx) {
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = 0.16;

          var filter = this.ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 2400;
          this.masterGain.connect(filter);
          filter.connect(this.ctx.destination);
        }

        if (this.ctx.state === "suspended") {
          this.ctx.resume();
        }

        this.playing = true;
        this._notify();
        this._scheduleLoop();
      } catch (_err) {
        this.playing = false;
        this._notify();
      }
    }

    stop() {
      this.playing = false;
      if (this.audioEl) this.audioEl.pause();
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this._notify();
    }

    toggle() {
      if (this.playing) this.stop();
      else this.start();
      return this.playing;
    }

    isPlaying() {
      return this.playing;
    }

    _playPluck(freq, duration, vol) {
      if (!this.ctx || !this.masterGain || !freq) return;
      var now = this.ctx.currentTime;
      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    }

    _playFlute(freq, duration, vol) {
      if (!this.ctx || !this.masterGain || !freq) return;
      var now = this.ctx.currentTime;
      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol, now + 0.08);
      g.gain.exponentialRampToValueAtTime(vol * 0.75, now + duration * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    }

    _scheduleLoop() {
      if (this.timer) clearInterval(this.timer);

      // Cheerful Cozy G Major Pastoral Spring-Town Waltz (3/4 feel)
      var song = [
        // G major
        { bass: 196.0, mel: 587.33 },
        { bass: 293.66, mel: 659.25 },
        { bass: 392.0, mel: 783.99 },
        // D/F#
        { bass: 185.0, mel: 739.99 },
        { bass: 293.66, mel: 587.33 },
        { bass: 369.99, mel: 659.25 },
        // Em7
        { bass: 164.81, mel: 587.33 },
        { bass: 246.94, mel: 493.88 },
        { bass: 329.63, mel: 587.33 },
        // Cmaj7
        { bass: 130.81, mel: 523.25 },
        { bass: 261.63, mel: 659.25 },
        { bass: 329.63, mel: 587.33 },
        // Am7
        { bass: 220.0, mel: 523.25 },
        { bass: 261.63, mel: 440.0 },
        { bass: 329.63, mel: 523.25 },
        // D7 -> G
        { bass: 146.83, mel: 587.33 },
        { bass: 220.0, mel: 493.88 },
        { bass: 293.66, mel: 392.0 }
      ];

      var tick = () => {
        if (!this.playing) return;
        var item = song[this.step % song.length];
        if (item.bass) this._playPluck(item.bass, 0.85, 0.34);
        if (item.mel) this._playFlute(item.mel, 0.65, 0.24);
        this.step += 1;
      };

      tick();
      this.timer = setInterval(tick, 380);
    }
  }

  window.WeddingAudio = new WeddingAudioController();
})();
