/** Animasi prosedural dengan blending antar-klip pada skeleton. */
import type { Avatar } from "./CharacterFactory";
import type { Face } from "./FaceTextures";
type P = Record<string, [number, number, number]>;
type Ctx = { t: number; sp: number };
const sin = Math.sin, PI = Math.PI;
const base = (t: number): P => ({ chest: [sin(t * 1.9) * 0.018, sin(t * 0.7) * 0.03, 0], head: [sin(t * 1.3) * 0.03, sin(t * 0.53) * 0.12, sin(t * 0.9) * 0.05], armL: [0.06 + sin(t * 1.9) * 0.02, 0, 0.42], armR: [0.06 + sin(t * 1.9 + 1) * 0.02, 0, -0.42], foreL: [-0.35, 0, -0.16], foreR: [-0.35, 0, 0.16], hips: [0, sin(t * 0.7) * 0.03, 0] });
const gait = (t: number, A: number, arm: number, lean: number): P => {
  const s = sin(t), c = Math.cos(t);
  return { hips: [lean, s * 0.1, c * 0.03], chest: [lean * 0.5, -s * 0.14, 0], head: [-lean, s * 0.05, sin(t) * 0.04], armL: [s * arm, 0, 0.4], armR: [-s * arm, 0, -0.4], foreL: [-0.5 - arm * 0.5 + s * 0.2, 0, -0.1], foreR: [-0.5 - arm * 0.5 - s * 0.2, 0, 0.1], thighL: [-s * A, 0, 0], thighR: [s * A, 0, 0], shinL: [Math.max(0, c) * A * 1.15, 0, 0], shinR: [Math.max(0, -c) * A * 1.15, 0, 0], footL: [s * 0.3 * A, 0, 0], footR: [-s * 0.3 * A, 0, 0], _y: [Math.abs(c) * A * 0.055, 0, 0] };
};
const sit = (t: number): P => ({ ...base(t), hips: [0, 0, 0], thighL: [-1.5, 0.06, 0], thighR: [-1.5, -0.06, 0], shinL: [1.5, 0, 0], shinR: [1.5, 0, 0], armL: [-0.55, 0, 0.18], armR: [-0.55, 0, -0.18], foreL: [-0.55, 0, -0.25], foreR: [-0.55, 0, 0.25], _y: [-0.17, 0, 0], _sit: [1, 0, 0] });
export const CLIPS: Record<string, { f: (c: Ctx) => P; face?: Face; once?: number }> = {
  idle: { f: ({ t }) => base(t) },
  walk: { f: ({ t }) => gait(t * 8.4, 0.5, 0.5, 0.03) }, run: { f: ({ t }) => gait(t * 11.5, 0.66, 0.95, 0.16), face: "joy" },
  jump: { f: ({ t }) => ({ ...base(t), armL: [-0.5, 0, 1.5], armR: [-0.5, 0, -1.5], thighL: [-0.7, 0, 0], shinL: [1.0, 0, 0], thighR: [-0.2, 0, 0], shinR: [0.6, 0, 0] }), face: "joy" },
  wave: { f: ({ t }) => ({ ...base(t), armR: [-0.2, 0, -2.35], foreR: [-0.2, 0, -0.25 + sin(t * 9) * 0.42], head: [0, 0.05, 0.14] }), face: "joy", once: 2.2 },
  sit: { f: ({ t }) => sit(t) },
  read: { f: ({ t }) => ({ ...sit(t), armL: [-0.85, 0, 0.1], armR: [-0.85, 0, -0.1], foreL: [-0.95, 0, -0.35], foreR: [-0.95, 0, 0.35], head: [0.26, sin(t * 0.8) * 0.12, 0] }) },
  eat: { f: ({ t }) => ({ ...sit(t), armR: [-0.95, 0, 0.1], foreR: [-1.35 - Math.max(0, sin(t * 3)) * 0.6, 0, 0.4], head: [0.1, 0, sin(t * 3) * 0.05] }), face: "happy" },
  eatStand: { f: ({ t }) => ({ ...base(t), armR: [-0.95, 0, 0.1], foreR: [-1.35 - Math.max(0, sin(t * 3)) * 0.5, 0, 0.4], head: [0.08, 0, sin(t * 3) * 0.05] }), face: "happy" },
  relax: { f: ({ t }) => ({ ...sit(t), hips: [-0.22, 0, 0], armL: [-0.2, 0, 1.0], armR: [-0.2, 0, -1.0], foreL: [-0.9, 0, 0.1], foreR: [-0.9, 0, -0.1], head: [-0.05, sin(t * 0.6) * 0.1, 0.1] }), face: "blink" },
  pick: { f: ({ t }) => { const k = sin(Math.min(1, t / 0.8) * PI); return { ...base(t), hips: [0.75 * k, 0, 0], chest: [0.3 * k, 0, 0], armL: [-1.3 * k, 0, 0.15], armR: [-1.3 * k, 0, -0.15], foreL: [-0.2, 0, 0], foreR: [-0.2, 0, 0] }; }, once: 0.8 },
  place: { f: ({ t }) => { const k = sin(Math.min(1, t / 0.8) * PI); return { ...base(t), hips: [0.7 * k, 0, 0], chest: [0.25 * k, 0, 0], armL: [-0.9 - 0.4 * k, 0, 0.15], armR: [-0.9 - 0.4 * k, 0, -0.15], foreL: [-0.5, 0, 0], foreR: [-0.5, 0, 0] }; }, once: 0.8 },
  use: { f: ({ t }) => ({ ...base(t), armR: [-1.25 + sin(t * 5) * 0.12, 0, -0.1], foreR: [-0.35, 0, 0], head: [0.1, 0, 0] }), once: 0.9 },
  stir: { f: ({ t }) => ({ ...base(t), armR: [-0.95 + sin(t * 6) * 0.15, 0, -0.1 + Math.cos(t * 6) * 0.15], foreR: [-0.75, 0, 0.1], armL: [-0.7, 0, 0.2], foreL: [-0.6, 0, -0.2], head: [0.2, 0, sin(t * 3) * 0.06] }), face: "joy", once: 2.6 },
  water: { f: ({ t }) => ({ ...base(t), armR: [-1.05, 0, -0.05], foreR: [-0.35 + sin(t * 4) * 0.12, 0, 0], armL: [-0.9, 0, 0.0], foreL: [-0.6, 0, -0.3], chest: [0.15, 0, 0], head: [0.2, 0, 0] }), once: 2 },
  sweep: { f: ({ t }) => ({ ...base(t), hips: [0.15, sin(t * 4) * 0.3, 0], armR: [-0.7, 0, 0.3 + sin(t * 4) * 0.3], armL: [-0.7, 0, -0.1 + sin(t * 4) * 0.3], foreL: [-0.6, 0, 0], foreR: [-0.6, 0, 0], head: [0.25, 0, 0] }), once: 2.6 },
  dance: { f: ({ t }) => { const b = t * 3.6; return { ...base(t), _y: [Math.abs(sin(b)) * 0.035, 0, 0], _ry: [0, sin(b * 0.25) * 0.8, 0], hips: [0, sin(b * 0.5) * 0.2, 0], chest: [0, 0, sin(b * 0.5) * 0.08], armL: [-0.5 + sin(b) * 0.25, 0, 1.0 + sin(b * 0.5) * 0.5], armR: [-0.5 - sin(b) * 0.25, 0, -1.0 + sin(b * 0.5) * 0.5], foreL: [-0.7, 0, 0.2], foreR: [-0.7, 0, -0.2], head: [0, 0, sin(b * 0.5) * 0.14], thighL: [Math.max(0, sin(b)) * -0.35, 0, 0], shinL: [Math.max(0, sin(b)) * 0.6, 0, 0], thighR: [Math.max(0, -sin(b)) * -0.35, 0, 0], shinR: [Math.max(0, -sin(b)) * 0.6, 0, 0] }; }, face: "happy" },
  twirl: { f: ({ t }) => ({ ...base(t), _ry: [0, (1 - Math.pow(1 - Math.min(1, t / 1.3), 3)) * PI * 2, 0], armL: [0, 0, 1.15], armR: [0, 0, -1.15], foreL: [-0.3, 0, 0.3], foreR: [-0.3, 0, -0.3], _y: [sin(Math.min(1, t / 1.3) * PI) * 0.05, 0, 0] }), face: "happy", once: 1.4 },
  heart: { f: ({ t }) => ({ ...base(t), armL: [-1.0, 0, 0.12], armR: [-1.0, 0, -0.12], foreL: [-1.25, 0, -0.75], foreR: [-1.25, 0, 0.75], head: [0, 0.06, 0.13 + sin(t) * 0.03] }), face: "joy" },
  think: { f: ({ t }) => ({ ...base(t), armL: [-0.85, 0, 0.5], foreL: [-2.0, 0, -0.32], armR: [-0.3, 0, -0.16], foreR: [-0.9, 0, 0.25], head: [0, -0.1, -0.12] }), face: "joy" },
  present: { f: ({ t }) => ({ ...base(t), armR: [-0.95, 0, -0.65 + sin(t * 1.4) * 0.05], foreR: [-0.3, 0, -0.1], armL: [0.1, 0, 0.85], foreL: [-0.1, 0, 0.3], head: [0.02, 0, -0.14] }), face: "joy" },
  cheer: { f: ({ t }) => ({ ...base(t), armL: [-0.35, 0, 2.05 + sin(t * 3) * 0.07], foreL: [-0.6, 0, 0.65], armR: [-0.5, 0, -0.3], foreR: [-1.2, 0, 0.3], head: [0, 0.05, -0.12], _y: [Math.abs(sin(t * 3)) * 0.015, 0, 0] }), face: "wink" },
  camera: { f: ({ t }) => ({ ...base(t), armL: [-0.75, 0, 0.1], armR: [-0.75, 0, -0.1], foreL: [-1.15, 0, -0.5], foreR: [-1.0, 0, 0.45], head: [0, 0.1, 0.1] }), face: "joy" },
  paint: { f: ({ t }) => ({ ...base(t), armR: [-0.55, 0, -0.35], foreR: [-1.05, 0, 0.15], armL: [-0.7, 0, 0.55], foreL: [-1.7 + sin(t * 2) * 0.1, 0, 0.1], head: [0, 0.05, -0.12] }), face: "joy" },
  peace: { f: ({ t }) => ({ ...base(t), armR: [-1.0, 0, -0.75], foreR: [-1.95, 0, 0.15], armL: [0.1, 0, 0.6], foreL: [-1.1, 0, -0.6], head: [0, 0, -0.16] }), face: "wink" },
  hands: { f: ({ t }) => ({ ...base(t), armL: [-0.45, 0, 0.16], armR: [-0.45, 0, -0.16], foreL: [-1.0, 0, -0.62], foreR: [-1.0, 0, 0.62], head: [0.05, 0, 0.09] }) },
  clap: { f: ({ t }) => ({ ...base(t), armL: [-0.95, 0, 0.1], armR: [-0.95, 0, -0.1], foreL: [-0.9, 0, -0.5 - sin(t * 13) * 0.2], foreR: [-0.9, 0, 0.5 + sin(t * 13) * 0.2] }), face: "happy", once: 1.8 },
  sleep: { f: ({ t }) => ({ chest: [sin(t * 1.2) * 0.03, 0, 0], armL: [-0.25, 0, 0.2], armR: [-0.25, 0, -0.2], foreL: [-0.9, 0, -0.7], foreR: [-0.9, 0, 0.7], head: [0.1, 0.2, 0], _lie: [1, 0, 0] }), face: "blink" },
};
export const POSES: [string, string][] = [["idle", "Santai"], ["wave", "Melambai"], ["heart", "Hati"], ["peace", "Damai"], ["present", "Anggun"], ["cheer", "Semangat"], ["think", "Berpikir"], ["camera", "Memotret"], ["hands", "Sopan"], ["dance", "Menari"], ["sit", "Duduk"], ["clap", "Tepuk"]];
const KEYS = ["hips", "chest", "head", "armL", "foreL", "handL", "armR", "foreR", "handR", "thighL", "shinL", "footL", "thighR", "shinR", "footR", "_y", "_ry", "_sit", "_lie"];
export class Animator {
  clip = "idle"; t = Math.random() * 5; w = 1; cur: P = {}; from: P = {}; back = "idle"; hold = false; baseFace: Face = "smile"; private blinkT = 2; onEnd: (() => void) | null = null; look = 0;
  constructor(public av: Avatar) { for (const k of KEYS) { this.cur[k] = [0, 0, 0]; this.from[k] = [0, 0, 0]; } this.update(0); }
  play(c: string, o: { back?: string; onEnd?: () => void; force?: boolean } = {}) {
    if (!CLIPS[c]) c = "idle"; if (c === this.clip && !o.force) return;
    for (const k of KEYS) this.from[k] = [...this.cur[k]] as any;
    this.onEnd = o.onEnd || null; this.back = o.back || "idle"; const g = ["walk", "run"]; if (!(g.includes(c) && g.includes(this.clip)) && c !== "idle") this.t = 0;
    this.clip = c; this.w = 0;
  }
  update(dt: number, sp = 1) {
    this.t += dt * sp; this.w = Math.min(1, this.w + dt / 0.26); const C = CLIPS[this.clip], p = C.f({ t: this.t, sp }), e = this.w * this.w * (3 - 2 * this.w), b = this.av.b;
    if (this.hold && !["pick", "place"].includes(this.clip)) { p.armL = [-0.95, 0, 0.1]; p.armR = [-0.95, 0, -0.1]; p.foreL = [-0.55, 0, -0.22]; p.foreR = [-0.55, 0, 0.22]; }
    for (const k of KEYS) { const q = p[k] || [0, 0, 0], f = this.from[k], c = this.cur[k]; for (let i = 0; i < 3; i++) c[i] = f[i] + (q[i] - f[i]) * e; if (b[k]) b[k].rotation.set(c[0], c[1], c[2]); }
    b.head.rotation.y += this.look * (1 - this.cur._lie[0]);
    const s = this.cur._sit[0]; for (const q of ["L", "R"]) { b["thigh" + q].scale.z = 1 - 0.42 * s; b["shin" + q].scale.y = 1 / (1 - 0.42 * s); }
    const m = this.av.model; m.position.y = this.cur._y[0]; m.rotation.set(0, this.cur._ry[1], 0);
    if (this.cur._lie[0] > 0.001) { const l = this.cur._lie[0]; m.rotation.x = (-PI / 2) * l; m.position.y += 0.2 * l; m.position.z = 0.75 * l; } else m.position.z = 0;
    this.blinkT -= dt; if (this.blinkT < -0.13) this.blinkT = 2 + Math.random() * 3; const f = C.face || this.baseFace; this.av.setFace(this.blinkT < 0 && f !== "happy" ? "blink" : f);
    if (C.once && this.t > C.once && this.clip !== this.back) { const cb = this.onEnd; this.play(this.back); if (this.back !== "idle") this.t = 0; cb?.(); }
  }
}
