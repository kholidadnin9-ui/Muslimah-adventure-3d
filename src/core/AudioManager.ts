/** Musik & efek suara disintesis lewat WebAudio: tidak memerlukan berkas audio. */
import { settings } from "./SaveManager";
const N = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
type Song = { bpm: number; prog: number[][]; mel: (number | null)[]; wave: OscillatorType; root: number; bass: boolean };
const SONGS: Record<string, Song> = {
  town: { bpm: 112, root: 60, wave: "triangle", bass: true, prog: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], mel: [12, null, 16, 19, null, 16, 14, 12, 9, null, 12, 16, null, 14, 12, null, 17, null, 16, 14, 12, null, 9, 12, 14, null, 19, null, 17, 16, 14, null] },
  home: { bpm: 80, root: 57, wave: "sine", bass: false, prog: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]], mel: [16, null, null, 19, null, null, 14, null, 12, null, null, 16, null, null, null, null, 17, null, null, 14, null, null, 12, null, 11, null, 14, null, null, null, null, null] },
  palace: { bpm: 96, root: 62, wave: "triangle", bass: false, prog: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], mel: [19, null, 16, null, 24, null, 23, null, 19, null, 14, null, 23, null, 21, 19, 21, null, 16, null, 24, null, 21, null, 17, null, 21, null, 24, null, null, null] },
  school: { bpm: 126, root: 65, wave: "square", bass: true, prog: [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]], mel: [7, 7, 9, 7, 12, null, 11, null, 5, 5, 9, 12, 9, null, 7, null, 7, 9, 7, 4, 0, null, 4, null, 7, 11, 14, 11, 12, null, null, null] },
  beach: { bpm: 100, root: 60, wave: "sine", bass: true, prog: [[0, 4, 7, 9], [5, 9, 12], [7, 11, 14], [0, 4, 7]], mel: [16, null, null, 12, null, 14, null, 16, 21, null, null, 17, null, 16, null, null, 14, null, null, 19, null, 17, null, 14, 16, null, 12, null, null, null, null, null] },
};
class AudioManager {
  ctx: AudioContext | null = null;
  private music!: GainNode; private sfxG!: GainNode; private song = "town"; private step = 0; private next = 0;
  unlock() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    const AC = window.AudioContext || (window as any).webkitAudioContext; if (!AC) return;
    this.ctx = new AC(); this.music = this.ctx.createGain(); this.sfxG = this.ctx.createGain();
    const dl = this.ctx.createDelay(); dl.delayTime.value = 0.27; const fb = this.ctx.createGain(); fb.gain.value = 0.25;
    this.music.connect(this.ctx.destination); this.music.connect(dl); dl.connect(fb); fb.connect(dl); fb.connect(this.ctx.destination);
    this.sfxG.connect(this.ctx.destination); this.apply();
    this.next = this.ctx.currentTime + 0.1; setInterval(() => this.tick(), 90);
    document.addEventListener("visibilitychange", () => { if (document.hidden) this.ctx?.suspend(); else this.ctx?.resume(); });
  }
  apply() {
    if (!this.ctx) return; const m = settings.mute ? 0 : 1;
    this.music.gain.setTargetAtTime(settings.music * 0.34 * m, this.ctx.currentTime, 0.1);
    this.sfxG.gain.setTargetAtTime(settings.sfx * 0.6 * m, this.ctx.currentTime, 0.05);
  }
  setSong(s: string) { if (SONGS[s] && s !== this.song) { this.song = s; this.step = 0; } }
  private note(f: number, t: number, d: number, v: number, w: OscillatorType, out: AudioNode, slide = 0) {
    const c = this.ctx!; const o = c.createOscillator(), g = c.createGain(); o.type = w; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02); o.onended = () => g.disconnect();
  }
  play(m: number) { if (this.ctx && !settings.mute) { this.note(N(m), this.ctx.currentTime, 1.1, 0.35, "triangle", this.sfxG); this.note(N(m + 12), this.ctx.currentTime, 0.7, 0.08, "sine", this.sfxG); } }
  private tick() {
    const c = this.ctx!; if (c.state !== "running") return;
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    const s = SONGS[this.song], dt = 60 / s.bpm / 2;
    while (this.next < c.currentTime + 0.25) {
      const i = this.step % 32, ch = s.prog[Math.floor(i / 8)], t = this.next;
      const m = s.mel[(i + (Math.floor(this.step / 64) % 2) * 8) % 32];
      if (m !== null && !(Math.floor(this.step / 128) % 3 === 2 && i % 4 === 3)) this.note(N(s.root + m), t, 0.9, s.wave === "square" ? 0.09 : 0.28, s.wave, this.music);
      this.note(N(s.root + ch[i % ch.length]), t, 0.5, 0.08, "triangle", this.music);
      if (i % 8 === 0) ch.forEach((n) => this.note(N(s.root - 12 + n), t, dt * 8, 0.09, "sine", this.music));
      if (s.bass && i % 4 === 0) this.note(N(s.root - 24 + ch[0]), t, 0.4, 0.22, "sine", this.music);
      this.next += dt; this.step++;
    }
  }
  sfx(k: "tap" | "ok" | "coin" | "pick" | "place" | "sparkle" | "door" | "bad" | "jump" | "step" | "water" | "camera" | "star") {
    if (!this.ctx || settings.mute) return; const t = this.ctx.currentTime, o = this.sfxG;
    const q = (ns: number[], g = 0.07, d = 0.25, v = 0.25, w: OscillatorType = "triangle") => ns.forEach((n, i) => this.note(N(n), t + i * g, d, v, w, o));
    if (k === "tap") q([79], 0, 0.1, 0.2);
    if (k === "ok") q([72, 76, 79], 0.07);
    if (k === "coin") q([83, 88], 0.08, 0.35, 0.2);
    if (k === "pick") this.note(300, t, 0.16, 0.3, "sine", o, 2.2);
    if (k === "place") this.note(420, t, 0.16, 0.3, "sine", o, 0.45);
    if (k === "sparkle") q([84, 88, 91, 96, 100], 0.05, 0.4, 0.12, "sine");
    if (k === "door") { this.note(180, t, 0.3, 0.2, "triangle", o, 1.5); q([67, 74], 0.12, 0.4, 0.15); }
    if (k === "bad") q([64, 62], 0.1, 0.2, 0.15, "sine");
    if (k === "jump") this.note(330, t, 0.2, 0.2, "sine", o, 1.8);
    if (k === "step") this.note(120, t, 0.05, 0.07, "sine", o, 0.6);
    if (k === "star") q([76, 79, 84, 88, 91], 0.09, 0.5, 0.22);
    if (k === "camera") { this.note(1800, t, 0.04, 0.2, "square", o); this.note(1200, t + 0.07, 0.05, 0.2, "square", o); }
    if (k === "water") for (let i = 0; i < 9; i++) this.note(700 + Math.random() * 900, t + i * 0.08, 0.09, 0.07, "sine", o, 1.4);
  }
}
export const audio = new AudioManager();
