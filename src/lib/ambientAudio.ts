// Gentle Web Audio ambient chord synthesizer for built-in preset tracks
// plus native HTMLAudioElement support for custom uploaded MP3 URLs.

const PRESET_CHORDS: Record<string, number[][]> = {
  'preset:melodi-pagi': [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0], // G6
  ],
  'preset:senja-teduh': [
    [293.66, 369.99, 440.0, 554.37], // Dmaj7
    [246.94, 293.66, 369.99, 440.0], // Bm7
    [196.0, 246.94, 293.66, 369.99], // Gmaj7
    [220.0, 277.18, 329.63, 440.0], // A
  ],
  'preset:lantunan-klasik': [
    [233.08, 293.66, 349.23, 440.0], // Bbmaj7
    [196.0, 233.08, 293.66, 349.23], // Gm7
    [155.56, 196.0, 233.08, 293.66], // Ebmaj7
    [174.61, 220.0, 261.63, 349.23], // F
  ],
};

export class InvitationAudioController {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private playing = false;
  private step = 0;
  private sourceUrl = 'preset:melodi-pagi';

  setSource(url: string) {
    const nextUrl = url || 'preset:melodi-pagi';
    if (this.sourceUrl === nextUrl) return;
    const wasPlaying = this.playing;
    this.stop();
    this.sourceUrl = nextUrl;
    if (wasPlaying) {
      this.play();
    }
  }

  private playPresetChord() {
    if (!this.ctx || !this.playing) return;
    const chords = PRESET_CHORDS[this.sourceUrl] || PRESET_CHORDS['preset:melodi-pagi'];
    const notes = chords[this.step % chords.length];
    this.step += 1;

    const now = this.ctx.currentTime;
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.24);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.24);
      gain.gain.exponentialRampToValueAtTime(0.032, now + idx * 0.24 + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.24 + 3.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.24);
      osc.stop(now + idx * 0.24 + 3.5);
    });
  }

  async play(): Promise<boolean> {
    if (this.playing) return true;
    this.playing = true;

    if (!this.sourceUrl.startsWith('preset:')) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio(this.sourceUrl);
          this.audioEl.loop = true;
          this.audioEl.volume = 0.45;
        } else if (this.audioEl.src !== this.sourceUrl) {
          this.audioEl.src = this.sourceUrl;
        }
        await this.audioEl.play();
        return true;
      } catch {
        this.playing = false;
        return false;
      }
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      this.playPresetChord();
      this.timer = window.setInterval(() => this.playPresetChord(), 3600);
      return true;
    } catch {
      this.playing = false;
      return false;
    }
  }

  stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  dispose() {
    this.stop();
    if (this.audioEl) {
      this.audioEl.src = '';
      this.audioEl = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
