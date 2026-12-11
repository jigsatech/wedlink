/**
 * Pengontrol Musik Latar Tema Minecraft
 * - Mendukung file MP3 kustom melalui WEDDING_CONFIG.musicUrl.
 * - Jika musicUrl kosong, memainkan piano ambient tenang bergaya C418 (Web Audio API) 100% offline.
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

      // C418-inspired calm ambient piano synthesizer (Fmaj7 / Cmaj7 / Dm9 / Bbmaj7)
      try {
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        if (!this.ctx) {
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = 0.17;

          var filter = this.ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 1850;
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

    _playPianoNote(freq, duration, vol) {
      if (!this.ctx || !this.masterGain || !freq) return;
      var now = this.ctx.currentTime;

      var osc1 = this.ctx.createOscillator();
      var osc2 = this.ctx.createOscillator();
      var gain = this.ctx.createGain();

      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, now);

      var overGain = this.ctx.createGain();
      overGain.gain.value = 0.16;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.045);
      gain.gain.exponentialRampToValueAtTime(vol * 0.42, now + duration * 0.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(gain);
      osc2.connect(overGain);
      overGain.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    _scheduleLoop() {
      if (this.timer) clearInterval(this.timer);

      // Peaceful sparse ambient progression inspired by classic Minecraft piano
      var phrases = [
        { notes: [174.61, 261.63, 440.0], dur: 2.6 },
        { notes: [523.25], dur: 1.8 },
        { notes: [659.25], dur: 2.1 },
        { notes: [], dur: 0.9 },

        { notes: [146.83, 220.0, 349.23], dur: 2.7 },
        { notes: [523.25], dur: 1.7 },
        { notes: [587.33], dur: 2.2 },
        { notes: [], dur: 0.9 },

        { notes: [116.54, 233.08, 349.23], dur: 2.6 },
        { notes: [440.0], dur: 1.8 },
        { notes: [523.25], dur: 2.0 },
        { notes: [], dur: 0.9 },

        { notes: [130.81, 261.63, 392.0], dur: 2.8 },
        { notes: [440.0], dur: 1.8 },
        { notes: [392.0], dur: 2.4 },
        { notes: [], dur: 1.0 }
      ];

      var playNext = () => {
        if (!this.playing) return;
        var step = phrases[this.step % phrases.length];
        for (var i = 0; i < step.notes.length; i++) {
          this._playPianoNote(step.notes[i], step.dur, i === 0 ? 0.34 : 0.22);
        }
        this.step += 1;
      };

      playNext();
      this.timer = setInterval(playNext, 780);
    }
  }

  window.WeddingAudio = new WeddingAudioController();
})();
