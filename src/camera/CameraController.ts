/** Kamera orang ketiga: ikuti, orbit, zoom, dan collision dinding. */
import * as THREE from "three";
import type { PhysicsManager } from "../systems/PhysicsManager";
export class CameraController {
  yaw = Math.PI; pitch = 0.35; dist = 5; tgt = new THREE.Vector3(); private cur = 5; def = { dist: 5, pitch: 0.35, yaw: Math.PI }; interior = false; idle = 9; mode: "follow" | "photo" | "decor" | "fixed" = "follow"; pan = new THREE.Vector3(); fix = { p: new THREE.Vector3(), t: new THREE.Vector3() }; private look = new THREE.Vector3(); focusY = 1.15; private lift = 0; private foot = new THREE.Vector3(); private a = new THREE.Vector3(); private b = new THREE.Vector3();
  constructor(public cam: THREE.PerspectiveCamera) {}
  setup(d: { dist: number; pitch: number; yaw: number }, interior: boolean, yaw?: number) { this.def = { ...d }; if (yaw !== undefined && !interior) this.def.yaw = yaw; this.interior = interior; this.reset(); }
  reset() { this.yaw = this.def.yaw; this.pitch = this.def.pitch; this.dist = this.def.dist; }
  orbit(dx: number, dy: number) { this.idle = 0; if (this.mode === "decor") { const k = this.dist * 0.0016, c = Math.cos(this.yaw), s = Math.sin(this.yaw); this.pan.x += dx * k * c + dy * k * s; this.pan.z += -dx * k * s + dy * k * c; return; } this.yaw -= dx * 0.0055; this.pitch = Math.min(1.35, Math.max(-0.08, this.pitch + dy * 0.0045)); }
  zoom(k: number) { const [a, b] = this.mode === "photo" ? [1.1, 8] : this.mode === "decor" ? [6, 20] : [2.2, 10]; this.dist = Math.min(b, Math.max(a, this.dist * k)); }
  snap(p: THREE.Vector3) { this.lift = this.pitch; this.tgt.copy(p); this.cur = this.dist; }
  update(dt: number, p: THREE.Vector3, ph: PhysicsManager) {
    this.idle += dt; const c = this.cam, e = 1 - Math.exp(-dt * 9);
    if (this.mode === "fixed") { c.position.lerp(this.fix.p, 1 - Math.exp(-dt * 4)); this.look.lerp(this.fix.t, 1 - Math.exp(-dt * 4)); c.lookAt(this.look); return; }
    if (this.mode === "decor") { this.a.copy(this.pan); const pi = 1.02; this.b.set(this.a.x - Math.sin(this.yaw) * Math.cos(pi) * this.dist, Math.sin(pi) * this.dist, this.a.z - Math.cos(this.yaw) * Math.cos(pi) * this.dist); c.position.lerp(this.b, e); this.look.lerp(this.a, e); c.lookAt(this.look); return; }
    this.tgt.lerp(p, 1 - Math.exp(-dt * 12)); this.a.set(this.tgt.x, this.tgt.y + this.focusY, this.tgt.z); let pi = this.pitch; if (this.interior && this.mode === "follow") { for (let q = this.pitch; q < 1.36; q += 0.08) { this.b.set(this.a.x - Math.sin(this.yaw) * Math.cos(q) * this.dist, this.a.y + Math.sin(q) * this.dist, this.a.z - Math.cos(this.yaw) * Math.cos(q) * this.dist); pi = q; this.foot.set(this.a.x, this.tgt.y + 0.5, this.a.z); if (ph.camRay(this.a, this.b) >= 1 && ph.camRay(this.foot, this.b) >= 1) break; } this.lift += (pi - this.lift) * (1 - Math.exp(-dt * 5)); pi = Math.max(this.pitch, this.lift); } const cp = Math.cos(pi); this.b.set(this.a.x - Math.sin(this.yaw) * cp * this.dist, Math.max(0.25, this.a.y + Math.sin(pi) * this.dist), this.a.z - Math.cos(this.yaw) * cp * this.dist);
    const f = ph.camRay(this.a, this.b), want = Math.max(0.55, this.dist * f - 0.05); this.cur = want < this.cur ? want : this.cur + (want - this.cur) * (1 - Math.exp(-dt * 4)); const L = this.a.distanceTo(this.b) || 1; c.position.copy(this.a).lerp(this.b, Math.min(1, this.cur / L));
    if (this.cur < 1.3) c.position.y += (1.3 - this.cur) * 0.8; this.look.copy(this.a); c.lookAt(this.a);
  }
}
