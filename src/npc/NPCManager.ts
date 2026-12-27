/** NPC mandiri: berkeliling lewat jalur navigasi, duduk, membaca, menyapa, dan mengikuti pemain bila diajak. */
import * as THREE from "three";
import { Avatar } from "../character/CharacterFactory";
import { Animator } from "../character/CharacterAnimator";
import { charDef, type CharDef } from "../data/items";
import type { Ctx, Inter, Spot } from "../world/LocationManager";
import { S } from "../core/store";
import { steerAround } from "../systems/PhysicsManager";
const V = new THREE.Vector3();
export const BODY = 0.3;
export class NPC {
  av: Avatar; anim: Animator; pos = new THREE.Vector3(); yaw = 0; st: "idle" | "walk" | "act" | "greet" | "talk" | "follow" | "party" = "idle"; t = 1 + Math.random() * 3; spot: Spot | null = null; greeted = 0; stuck = 0; inter!: Inter; acc = 0; back = new THREE.Vector3(); def: CharDef; seated = false;
  path: THREE.Vector3[] = []; goal = new THREE.Vector3(); tries = 0; repathT = 0; bad = new Set<Spot>(); moving = false; avoiding = false; private sp = 0;
  constructor(id: string, public c: Ctx, public G: any) { this.def = charDef(id); this.av = new Avatar(id, undefined, G.perf.level === "low"); this.anim = new Animator(this.av); c.group.add(this.av.group); this.inter = c.inter({ id: "npc:" + id, label: "Sapa " + this.def.name, icon: "chat", x: 0, z: 0, y: 1.95 * this.av.scale, r: 1.9, pr: -0.3, act: () => G.talk(this), on: () => this.st !== "party" }); }
  get rad() { return BODY * this.av.scale; }
  leave() { if (this.spot) { (this.spot as any).busy = null; this.spot = null; } if (this.seated) { this.pos.copy(this.back); this.pos.y = 0; this.seated = false; } this.path = []; }
  /** Rencanakan jalur ke (x,z); false bila tidak terjangkau */
  goto(x: number, z: number) { const p = this.G.nav.find(this.pos, V.set(x, 0, z)); if (!p) return false; this.path = p; this.goal.set(x, 0, z); this.stuck = 0; return true; }
  choose() {
    const L = this.c.spots.filter((s) => !(s as any).busy && !this.bad.has(s));
    if (!L.length || Math.random() < 0.15) { this.st = "idle"; this.t = 2 + Math.random() * 3; this.anim.play(Math.random() < 0.4 ? "wave" : "idle", { force: true }); return; }
    const s = L[Math.floor(Math.random() * L.length)]; this.leave(); const f = s.seat !== undefined ? 0.75 : 0;
    if (!this.goto(s.x + Math.sin(s.ry) * f, s.z + Math.cos(s.ry) * f)) { this.bad.add(s); this.st = "idle"; this.t = 0.6; return; }
    (s as any).busy = this; this.spot = s; this.st = "walk"; this.tries = 0;
  }
  turn(a: number, dt: number, k = 8) { const d = Math.atan2(Math.sin(a - this.yaw), Math.cos(a - this.yaw)); this.yaw += d * (1 - Math.exp(-dt * k)); }
  /** Jalan mengikuti jalur. Mengembalikan: 0 berjalan, 1 sampai, 2 gagal */
  walk(dt: number, speed: number): 0 | 1 | 2 {
    const P = this.path; while (P.length > 1 && Math.hypot(P[0].x - this.pos.x, P[0].z - this.pos.z) < 0.35) P.shift();
    const w = P[0]; if (!w) return 1; let dx = w.x - this.pos.x, dz = w.z - this.pos.z; const d = Math.hypot(dx, dz);
    if (P.length === 1 && d < 0.15) { this.path = []; this.sp = 0; return 1; }
    dx /= d || 1; dz /= d || 1;
    // memutari pemain & teman lain yang menghalangi di depan
    const pl = this.G.player, obs = this.G.npcs.list.filter((q: NPC) => q !== this && !q.seated && q.st !== "party").map((q: NPC) => ({ x: q.pos.x, z: q.pos.z, r: q.rad })); if (!pl.seat) obs.push({ x: pl.pos.x, z: pl.pos.z, r: 0.3 });
    const [sx, sz, av] = steerAround(this.pos.x, this.pos.z, dx, dz, this.rad, obs, (x, z) => this.G.nav.freeAt(x, z)); dx = sx; dz = sz; this.avoiding = av;
    this.sp += (Math.min(speed, d * 3 + 0.6) - this.sp) * (1 - Math.exp(-dt * 8));
    const ox = this.pos.x, oz = this.pos.z; this.pos.x += dx * this.sp * dt; this.pos.z += dz * this.sp * dt; this.G.ph.resolve(this.pos, this.rad);
    for (const dr of this.c.doors) if (!dr.col.off && Math.hypot(dr.x - this.pos.x, dr.z - this.pos.z) < 1.1) dr.open(); // NPC membuka pintu sendiri
    this.turn(Math.atan2(dx, dz), dt, av ? 5 : 8); this.pos.y += (this.G.ph.ground(this.pos) - this.pos.y) * Math.min(1, dt * 10);
    const moved = Math.hypot(this.pos.x - ox, this.pos.z - oz); this.stuck = moved < this.sp * dt * (av ? 0.15 : 0.35) ? this.stuck + dt : Math.max(0, this.stuck - dt * 2);
    if (this.stuck > 0.7) { this.stuck = 0; if (++this.tries > 2 || !this.goto(this.goal.x, this.goal.z)) return 2; }
    return 0;
  }
  /** Menyingkir bila pemain berjalan ke arahnya (mis. di ambang pintu) */
  private yieldTo(dt: number) {
    const P = this.G.player; if (P.sp < 0.6 || P.seat || this.seated || this.st === "party" || this.st === "talk" || this.st === "walk") return false;
    const rx = this.pos.x - P.pos.x, rz = this.pos.z - P.pos.z, d = Math.hypot(rx, rz); if (d > 1.7 || d < 1e-3) return false;
    // arah yang akan dilalui pemain: titik jalur berikutnya (tap-to-move) atau arah hadap
    let hx = Math.sin(P.yaw), hz = Math.cos(P.yaw); const wp = P.target ? P.path[0] || P.target : null; if (wp) { const wx = wp.x - P.pos.x, wz = wp.z - P.pos.z, wl = Math.hypot(wx, wz); if (wl > 0.2) { hx = wx / wl; hz = wz / wl; } }
    if ((rx * hx + rz * hz) / d < 0.2) return false;
    const lat = rx * hz - rz * hx; let sx = hz, sz = -hx; if (lat < 0) { sx = -sx; sz = -sz; }
    const nav = this.G.nav, v = 2.4 * dt;
    // samping (menjauhi jalur) > samping lain > maju keluar (mis. dari ambang pintu)
    for (const [cx, cz] of [[sx + hx * 0.3, sz + hz * 0.3], [-sx + hx * 0.3, -sz + hz * 0.3], [hx, hz]]) {
      const l = Math.hypot(cx, cz), ux = cx / l, uz = cz / l; if (!nav.freeAt(this.pos.x + ux * 0.45, this.pos.z + uz * 0.45)) continue;
      const ox = this.pos.x, oz = this.pos.z; this.pos.x += ux * v; this.pos.z += uz * v; this.G.ph.resolve(this.pos, this.rad);
      if (Math.hypot(this.pos.x - ox, this.pos.z - oz) > v * 0.4) { this.turn(Math.atan2(ux, uz), dt, 6); return true; } this.pos.x = ox; this.pos.z = oz;
    }
    return false;
  }
  update(dt: number) {
    const p = this.G.player.pos as THREE.Vector3, d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z); this.t -= dt; this.moving = false;
    if (this.st === "follow") {
      if (d > 14) { V.set(p.x - Math.sin(this.G.player.yaw) * 1.4, 0, p.z - Math.cos(this.G.player.yaw) * 1.4); this.G.nav.snap(V); this.pos.copy(V); this.path = []; }
      this.repathT -= dt;
      if (d > 1.8) { if (this.repathT <= 0 || !this.path.length) { this.repathT = 0.5; this.tries = 0; if (!this.goto(p.x, p.z)) this.path = []; } const r = this.walk(dt, d > 3.4 ? 4.6 : 2.6); this.moving = r === 0; this.anim.play(r === 0 ? (d > 3.4 ? "run" : "walk") : "idle"); }
      else { this.path = []; this.anim.play("idle"); this.turn(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), dt, 5); }
    } else if (this.st === "talk") this.turn(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), dt);
    else if (this.st !== "party") {
      if (d < 2.6 && this.st !== "greet" && !this.seated && this.greeted <= 0) { this.greeted = 24; this.st = "greet"; this.t = 2.3; this.anim.play("wave", { force: true }); } this.greeted -= dt;
      if (this.st === "greet") { this.turn(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), dt); if (this.t < 0) { this.st = this.spot && this.path.length ? "walk" : "idle"; this.t = 1.5; } }
      else if (this.st === "walk") {
        const r = this.walk(dt, 1.6); this.moving = r === 0;
        if (r === 0) this.anim.play("walk");
        else if (r === 2) { if (this.spot) this.bad.add(this.spot); this.leave(); this.st = "idle"; this.t = 1; this.anim.play("idle"); }
        else if (!this.spot) { this.st = "idle"; this.t = 1 + Math.random() * 2; this.anim.play("idle"); }
        else { const s = this.spot; this.st = "act"; this.t = 7 + Math.random() * 9; if (s.seat !== undefined) { this.back.copy(this.pos); this.pos.set(s.x, s.seat - 0.42 * this.av.scale, s.z); this.yaw = s.ry; this.seated = true; this.anim.play(s.act === "read" ? "read" : "sit"); } else this.anim.play(s.act === "dance" ? "dance" : ["idle", "hands", this.def.pose, "think"][Math.floor(Math.random() * 4)]); }
      }
      else if (this.st === "act") { if (this.spot) this.turn(this.spot.ry, dt); if (this.t < 0) this.choose(); } else if (this.t < 0) this.choose();
    }
    if (this.yieldTo(dt)) { this.moving = true; this.path = this.st === "follow" ? [] : this.path; this.anim.play("walk"); }
    const la = Math.atan2(p.x - this.pos.x, p.z - this.pos.z); this.anim.look = d < 3.5 && !this.moving ? Math.max(-0.6, Math.min(0.6, Math.atan2(Math.sin(la - this.yaw), Math.cos(la - this.yaw)))) * 0.7 : 0;
    const g = this.av.group; g.visible = d < 48; this.acc += dt; const lim = d < 10 ? 0 : d < 20 ? 0.045 : 0.09; if (g.visible && this.acc > lim) { this.anim.update(this.acc, this.anim.clip === "walk" ? Math.max(0.55, this.sp / 2.2) : 1); this.acc = 0; } g.position.copy(this.pos); g.rotation.y = this.yaw; this.inter.x = this.pos.x; this.inter.z = this.pos.z;
  }
}
export class NPCManager {
  list: NPC[] = []; constructor(public G: any) {}
  spawn(c: Ctx) {
    this.clear(); const ids = c.def.npcs.filter((n) => n !== S.save.charId && n !== this.G.follower); const low = this.G.perf.level === "low"; if (this.G.follower && this.G.follower !== S.save.charId) ids.unshift(this.G.follower);
    const free = c.spots.filter((q) => q.seat === undefined);
    ids.slice(0, low ? 3 : 5).forEach((id, i) => { const n = new NPC(id, c, this.G); if (id === this.G.follower) { const p = this.G.player; n.st = "follow"; n.pos.set(p.pos.x + 0.9, 0, p.pos.z + 0.3); } else { const s = free[i % Math.max(1, free.length)] || { x: i, z: 0, ry: 0 }; n.pos.set(s.x, 0, s.z); n.yaw = s.ry; } this.G.nav.snap(n.pos); this.list.push(n); });
    this.separate(true);
  }
  clear() { this.list.forEach((n) => n.av.dispose()); this.list = []; }
  /** Badan pemain & NPC tidak saling tembus */
  separate(all = false) {
    const G = this.G, P = G.player, L = this.list, ph = G.ph;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.seated || b.seated || a.st === "party" || b.st === "party") continue; const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, m = a.rad + b.rad + 0.04; let d = Math.hypot(dx, dz); if (d >= m) continue; let nx = dx, nz = dz; if (d < 1e-4) { nx = 1; nz = 0; d = 1e-4; } const k = (m - d) / 2, ux = nx / Math.max(d, 1e-4), uz = nz / Math.max(d, 1e-4); a.pos.x -= ux * k; a.pos.z -= uz * k; b.pos.x += ux * k; b.pos.z += uz * k; ph.resolve(a.pos, a.rad); ph.resolve(b.pos, b.rad); }
    if (P.seat || (P.script && !all)) return;
    for (const n of L) {
      if (n.seated || n.st === "party") continue; const dx = P.pos.x - n.pos.x, dz = P.pos.z - n.pos.z, m = 0.3 + n.rad + 0.04; let d = Math.hypot(dx, dz); if (d >= m) continue;
      let ux = dx, uz = dz; if (d < 1e-4) { ux = Math.sin(P.yaw + Math.PI); uz = Math.cos(P.yaw + Math.PI); d = 0; } else { ux /= d; uz /= d; }
      // yang sedang bergerak yang mengalah; bila keduanya diam dibagi rata
      const pm = P.sp > 0.3 && !n.moving ? 0.7 : !(P.sp > 0.3) && n.moving ? 0 : 0.5, k = m - d;
      P.pos.x += ux * k * pm; P.pos.z += uz * k * pm; n.pos.x -= ux * k * (1 - pm); n.pos.z -= uz * k * (1 - pm);
      ph.resolve(P.pos, 0.3); ph.resolve(n.pos, n.rad);
      // bila tembok menahan salah satu, dorong yang lain agar tetap tidak tumpang tindih
      const ex = P.pos.x - n.pos.x, ez = P.pos.z - n.pos.z, e = Math.hypot(ex, ez); if (e < m - 0.01) { const q = (m - e) / Math.max(e, 1e-4); n.pos.x -= ex * q; n.pos.z -= ez * q; ph.resolve(n.pos, n.rad); const f = Math.hypot(P.pos.x - n.pos.x, P.pos.z - n.pos.z); if (f < m - 0.01) { const r = (m - f) / Math.max(f, 1e-4); P.pos.x += (P.pos.x - n.pos.x) * r; P.pos.z += (P.pos.z - n.pos.z) * r; ph.resolve(P.pos, 0.3); } }
      n.av.group.position.copy(n.pos); P.av.group.position.copy(P.pos);
    }
  }
  update(dt: number) { for (const n of this.list) n.update(dt); this.separate(); }
}
