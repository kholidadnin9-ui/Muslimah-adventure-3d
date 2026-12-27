/** Gerak pemain: jalan, lari, lompat, tap-to-move, duduk, dan membawa benda. */
import * as THREE from "three";
import type { Avatar } from "./CharacterFactory";
import { Animator } from "./CharacterAnimator";
import type { PhysicsManager } from "../systems/PhysicsManager";
import type { InputManager } from "../systems/InputManager";
import { S, set } from "../core/store";
import { audio } from "../core/AudioManager";
import { steerAround } from "../systems/PhysicsManager";
export class CharacterController {
  anim: Animator; pos = new THREE.Vector3(); yaw = Math.PI; vy = 0; sp = 0; ground = true; target: THREE.Vector3 | null = null; onArrive: (() => void) | null = null; seat: { back: THREE.Vector3 } | null = null; script: ((dt: number) => boolean) | null = null; private stepT = 0; private stuck = 0; fallbackClip = "idle"; path: THREE.Vector3[] = []; finder: ((a: THREE.Vector3, b: THREE.Vector3) => THREE.Vector3[] | null) | null = null; obstacles: () => { x: number; z: number; r: number }[] = () => []; free: (x: number, z: number) => boolean = () => true; bounds: [number, number, number, number] = [-40, -40, 40, 40]; round = 0;
  constructor(public av: Avatar, public ph: PhysicsManager, public input: InputManager) { this.anim = new Animator(av); }
  jump() { if (this.seat) { this.stand(); return; } if (this.ground && !this.script && !this.input.locked) { this.vy = 5.1; this.ground = false; this.anim.play("jump"); audio.sfx("jump"); } }
  sit(x: number, z: number, ry: number, y: number, clip: string) { if (!this.seat) this.seat = { back: this.pos.clone() }; this.target = null; this.pos.set(x, y, z); this.yaw = ry; this.anim.play(clip, { back: clip }); set({ seated: true }); }
  stand() { if (!this.seat) return; this.pos.copy(this.seat.back); this.pos.y = 0; this.seat = null; this.vy = 0; this.anim.play("idle"); set({ seated: false }); }
  goTo(x: number, z: number, cb?: () => void) { if (this.seat) this.stand(); this.target = new THREE.Vector3(x, 0, z); this.path = this.finder?.(this.pos, this.target) || [this.target]; this.onArrive = cb || null; this.stuck = 0; }
  update(dt: number, camYaw: number) {
    const m = this.input.move, g = this.av.group; let mv = Math.hypot(m.x, m.y);
    if (this.script) { if (!this.script(dt)) this.script = null; } else if (this.seat) { if (mv > 0.35) this.stand(); } else {
      let dx = 0, dz = 0; if (mv > 0.12) { this.target = null; const s = Math.sin(camYaw), c = Math.cos(camYaw); dx = s * m.y - c * m.x; dz = c * m.y + s * m.x; } else if (this.target) { const P = this.path; while (P.length > 1 && Math.hypot(P[0].x - this.pos.x, P[0].z - this.pos.z) < 0.35) P.shift(); const wp = P[0] || this.target; dx = wp.x - this.pos.x; dz = wp.z - this.pos.z; const d = Math.hypot(dx, dz); if ((P.length <= 1 && d < 0.18) || this.stuck > 0.6) { const cb = this.stuck > 0.6 ? null : this.onArrive; this.target = null; mv = 0; cb?.(); } else { mv = Math.min(1, d + 0.3); dx /= d; dz /= d; const s = steerAround(this.pos.x, this.pos.z, dx, dz, 0.3, this.obstacles(), this.free); dx = s[0]; dz = s[1]; if (s[2]) this.stuck = Math.max(0, this.stuck - dt * 0.5); } } else mv = 0;
      const run = this.input.run && mv > 0.5, want = mv > 0.12 ? (run ? 5.4 : 2.9 * Math.max(0.55, mv)) : 0; this.sp += (want - this.sp) * (1 - Math.exp(-dt * 11));
      if (mv > 0.12 && (dx || dz)) { const a = Math.atan2(dx, dz); let d = a - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * (1 - Math.exp(-dt * 12)); const ox = this.pos.x, oz = this.pos.z; const l = Math.hypot(dx, dz) || 1; this.pos.x += (dx / l) * this.sp * dt; this.pos.z += (dz / l) * this.sp * dt; this.ph.resolve(this.pos, 0.3); if (this.target) this.stuck = Math.hypot(this.pos.x - ox, this.pos.z - oz) < this.sp * dt * 0.3 ? this.stuck + dt : 0; }
      const B = this.bounds; this.pos.x = Math.min(B[2], Math.max(B[0], this.pos.x)); this.pos.z = Math.min(B[3], Math.max(B[1], this.pos.z)); if (this.round) { const r = Math.hypot(this.pos.x, this.pos.z); if (r > this.round) { this.pos.x *= this.round / r; this.pos.z *= this.round / r; } }
      const gy = this.ph.ground(this.pos); this.vy -= 13 * dt; this.pos.y += this.vy * dt; if (this.pos.y <= gy + (this.ground ? 0.06 : 0)) { if (!this.ground) audio.sfx("place"); this.pos.y = this.vy <= 0 && this.ground && this.pos.y < gy ? this.pos.y + (gy - this.pos.y) * Math.min(1, dt * 14) : Math.max(gy, this.pos.y); if (this.vy <= 0) { this.vy = 0; this.ground = true; if (this.pos.y - gy < 0.05) this.pos.y = Math.max(this.pos.y, gy - 0.02); } } else if (this.pos.y - gy > 0.12) this.ground = false;
      const a = this.anim, free = ["idle", "walk", "run", "jump"].includes(a.clip) || (mv > 0.12 && !["pick", "place"].includes(a.clip)); if (free) a.play(!this.ground ? "jump" : this.sp > 3.7 && mv > 0.12 ? "run" : mv > 0.12 ? "walk" : this.fallbackClip);
      if (this.ground && mv > 0.12) { this.stepT += dt * this.sp; if (this.stepT > 1.15) { this.stepT = 0; audio.sfx("step"); } }
    }
    this.anim.hold = !!S.carrying; const rate = this.anim.clip === "walk" ? Math.max(0.6, this.sp / 2.9) : 1; this.anim.update(dt, rate); g.position.copy(this.pos); g.rotation.y = this.yaw;
  }
}
