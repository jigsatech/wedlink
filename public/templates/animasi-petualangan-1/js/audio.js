/**
 * Pengontrol Musik Latar Undangan Digital
 * - Mendukung file MP3 kustom melalui WEDDING_CONFIG.musicUrl.
 * - Jika musicUrl kosong, memutar melodi kotak-musik romantis (Web Audio API) 100% offline.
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

      // Web Audio API Music-Box / Celesta Waltz Arpeggio (F Major)
      try {
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        if (!this.ctx) {
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = 0.16;

          var filter = this.ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 2600;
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
      if (this.audioEl) {
        this.audioEl.pause();
      }
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this._notify();
    }

    toggle() {
      if (this.playing) {
        this.stop();
      } else {
        this.start();
      }
      return this.playing;
    }

    isPlaying() {
      return this.playing;
    }

    _playTone(freq, duration, vol) {
      if (!this.ctx || !this.masterGain || !freq) return;
      var now = this.ctx.currentTime;

      var osc1 = this.ctx.createOscillator();
      var osc2 = this.ctx.createOscillator();
      var noteGain = this.ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      var subGain = this.ctx.createGain();
      subGain.gain.value = 0.14;

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(vol, now + 0.025);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(noteGain);
      osc2.connect(subGain);
      subGain.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.04);
      osc2.stop(now + duration + 0.04);
    }

    _scheduleLoop() {
      if (this.timer) clearInterval(this.timer);

      // Warm waltz progression: Fmaj7 -> Dm7 -> Bbmaj7 -> C7sus4 -> Fmaj7 -> Am7 -> Gm7 -> C9
      var progression = [
        // Bar 1 (Fmaj7)
        { bass: 174.61, mel: 523.25 },
        { bass: 0, mel: 440.00 },
        { bass: 0, mel: 659.25 },
        // Bar 2 (Dm7)
        { bass: 146.83, mel: 587.33 },
        { bass: 0, mel: 440.00 },
        { bass: 0, mel: 523.25 },
        // Bar 3 (Bbmaj7)
        { bass: 116.54, mel: 466.16 },
        { bass: 0, mel: 349.23 },
        { bass: 0, mel: 587.33 },
        // Bar 4 (C7)
        { bass: 130.81, mel: 523.25 },
        { bass: 0, mel: 392.00 },
        { bass: 0, mel: 440.00 },
        // Bar 5 (Fmaj7)
        { bass: 174.61, mel: 698.46 },
        { bass: 0, mel: 523.25 },
        { bass: 0, mel: 659.25 },
        // Bar 6 (Am7)
        { bass: 220.00, mel: 659.25 },
        { bass: 0, mel: 523.25 },
        { bass: 0, mel: 587.33 },
        // Bar 7 (Gm7)
        { bass: 196.00, mel: 587.33 },
        { bass: 0, mel: 466.16 },
        { bass: 0, mel: 523.25 },
        // Bar 8 (C9 resolve)
        { bass: 130.81, mel: 440.00 },
        { bass: 0, mel: 392.00 },
        { bass: 0, mel: 523.25 }
      ];

      var playStep = () => {
        if (!this.playing) return;
        var item = progression[this.step % progression.length];
        if (item.bass) this._playTone(item.bass, 1.55, 0.34);
        if (item.mel) this._playTone(item.mel, 0.95, 0.28);
        this.step += 1;
      };

      playStep();
      this.timer = setInterval(playStep, 430);
    }
  }

  window.WeddingAudio = new WeddingAudioController();
})();
