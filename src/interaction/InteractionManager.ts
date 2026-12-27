/** Memilih objek terdekat, menampilkan indikator 3D, dan raycast tap. */
import * as THREE from "three";
import { S, set } from "../core/store";
import type { Inter } from "../world/LocationManager";
import { canvasTex } from "../core/AssetManager";
export class InteractionManager {
  cur: Inter | null = null; ring: THREE.Mesh; tip: THREE.Sprite; private k = 0; private lab = "";
  constructor(public G: any) {
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.33, 0.4, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ff7fb0", transparent: true, opacity: 0.85, depthWrite: false })); this.ring.renderOrder = 3;
    this.tip = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (c) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(64, 54, 46, 0, 7); c.fill(); c.beginPath(); c.moveTo(44, 90); c.lineTo(64, 122); c.lineTo(84, 90); c.fill(); c.fillStyle = "#e0559c"; c.beginPath(); c.arc(64, 54, 37, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.785, r = i % 2 ? 8 : 26; c.lineTo(64 + Math.sin(a) * r, 54 - Math.cos(a) * r); } c.fill(); }, false), depthTest: false, transparent: true })); this.tip.scale.setScalar(0.42); this.tip.renderOrder = 20; this.ring.visible = this.tip.visible = false;
  }
  update(t: number) {
    const G = this.G, p = G.player.pos; if (++this.k % 5 === 0 || (this.cur && this.cur.on && !this.cur.on())) { let best: Inter | null = null, bd = 1e9; if (!G.input.locked && !G.player.seat && !G.player.script && !S.panel && !S.photo && !S.decor) for (const i of G.area.inters as Inter[]) { if (i.on && !i.on()) continue; const dx = i.x - p.x, dz = i.z - p.z, d = Math.hypot(dx, dz); if (d > i.r) continue; const f = d > 0.3 ? (dx * Math.sin(G.player.yaw) + dz * Math.cos(G.player.yaw)) / d : 1; const s = d - f * 0.45 + (i.pr || 0); if (s < bd) { bd = s; best = i; } } this.cur = best; const l = best ? (typeof best.label === "function" ? best.label() : best.label) : ""; if (l !== this.lab || (best?.id || null) !== (S.near?.id || null)) { this.lab = l; set({ near: best ? { id: best.id, label: l, icon: best.icon } : null }); } }
    const c = this.cur; this.ring.visible = this.tip.visible = !!c; if (c) { this.ring.position.set(c.x, 0.05, c.z); this.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.08); this.tip.position.set(c.x, c.y + 0.42 + Math.sin(t * 3.4) * 0.06, c.z); }
  }
  act() { const c = this.cur; if (c && (!c.on || c.on())) c.act(); }
  /** Raycasting tap: pilih objek interaktif terdekat pada sinar */
  hit(ray: THREE.Ray): Inter | null { let b: Inter | null = null, bd = 1e9; const s = new THREE.Sphere(), v = new THREE.Vector3(); for (const i of this.G.area.inters as Inter[]) { if (i.on && !i.on()) continue; s.center.set(i.x, i.y * 0.6, i.z); s.radius = i.id.startsWith("npc") ? 0.75 : 0.62; if (ray.intersectSphere(s, v)) { const d = v.distanceTo(ray.origin); if (d < bd) { bd = d; b = i; } } } return b; }
}
