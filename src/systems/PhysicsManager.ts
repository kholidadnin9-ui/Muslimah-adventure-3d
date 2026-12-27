/** Collision ringan: lingkaran pemain vs OBB/silinder, pijakan, dan sinar kamera. */
import * as THREE from "three";
export type Col = { x: number; z: number; hx: number; hz: number; c: number; s: number; y0: number; y1: number; r?: number; cam?: boolean; off?: boolean; tag?: string };
export const obb = (x: number, z: number, w: number, d: number, h: number, ry = 0, y0 = 0, cam = false): Col => ({ x, z, hx: w / 2, hz: d / 2, c: Math.cos(ry), s: Math.sin(ry), y0, y1: y0 + h, cam });
export class PhysicsManager {
  cols: Col[] = [];
  private loc(c: Col, x: number, z: number) { const dx = x - c.x, dz = z - c.z; return [dx * c.c - dz * c.s, dx * c.s + dz * c.c]; }
  resolve(p: THREE.Vector3, r: number, h = 1.5) {
    let hit = false;
    for (let it = 0; it < 2; it++) for (const c of this.cols) {
      if (c.off || c.y1 <= p.y + 0.3 || c.y0 >= p.y + h) continue;
      const dx = p.x - c.x, dz = p.z - c.z;
      if (c.r) { const d = Math.hypot(dx, dz), m = c.r + r; if (d < m) { const k = d > 1e-4 ? m / d : 0; if (k) { p.x = c.x + dx * k; p.z = c.z + dz * k; } else p.x += m; hit = true; } continue; }
      if (Math.abs(dx) + Math.abs(dz) > (c.hx + c.hz + r) * 1.5) continue;
      const [lx, lz] = this.loc(c, p.x, p.z), qx = Math.max(-c.hx, Math.min(c.hx, lx)), qz = Math.max(-c.hz, Math.min(c.hz, lz)); let ox = lx - qx, oz = lz - qz; const d = Math.hypot(ox, oz);
      if (d >= r) continue; let nx = lx, nz = lz;
      if (d > 1e-5) { nx = qx + (ox / d) * r; nz = qz + (oz / d) * r; } else if (c.hx - Math.abs(lx) < c.hz - Math.abs(lz)) nx = Math.sign(lx || 1) * (c.hx + r); else nz = Math.sign(lz || 1) * (c.hz + r);
      p.x = c.x + nx * c.c + nz * c.s; p.z = c.z - nx * c.s + nz * c.c; hit = true;
    }
    return hit;
  }
  ground(p: THREE.Vector3) {
    let g = 0; for (const c of this.cols) { if (c.off || c.y1 > p.y + 0.32 || c.y1 <= g) continue; if (c.r) { if (Math.hypot(p.x - c.x, p.z - c.z) < c.r + 0.05) g = c.y1; continue; } const [x, z] = this.loc(c, p.x, p.z); if (Math.abs(x) < c.hx + 0.06 && Math.abs(z) < c.hz + 0.06) g = c.y1; } return g;
  }
  /** Fraksi 0..1 jarak aman dari a ke b */
  camRay(a: THREE.Vector3, b: THREE.Vector3) {
    let best = 1; for (const c of this.cols) {
      if (!c.cam || c.off) continue; const pad = 0.16, [ax, az] = this.loc(c, a.x, a.z), [bx, bz] = this.loc(c, b.x, b.z); let t0 = 0, t1 = 1, ok = true;
      const hx = c.r || c.hx, hz = c.r || c.hz;
      for (const [p, q, lo, hi] of [[ax, bx, -hx - pad, hx + pad], [az, bz, -hz - pad, hz + pad], [a.y, b.y, c.y0 - pad, c.y1 + pad]]) { const d = q - p; if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) { ok = false; break; } continue; } let u = (lo - p) / d, v = (hi - p) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) { ok = false; break; } }
      if (ok && t0 > 0 && t0 < best) best = t0;
    } return best;
  }
  /** Apakah kotak bebas dari collider lain */
  free(x: number, z: number, hx: number, hz: number, ry: number, ignore: Col[]) { const c = obb(x, z, hx * 2, hz * 2, 1, ry); const pts: number[][] = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) pts.push([x + i * hx * c.c + j * hz * c.s, z - i * hx * c.s + j * hz * c.c]); for (const k of this.cols) { if (k.off || ignore.includes(k) || k.y0 > 1.6 || k.y1 < 0.1) continue; if (k.r) { const [lx, lz] = this.loc(c, k.x, k.z); if (Math.abs(lx) < hx + k.r && Math.abs(lz) < hz + k.r) return false; continue; } for (const [px, pz] of pts) { const [lx, lz] = this.loc(k, px, pz); if (Math.abs(lx) < k.hx - 0.02 && Math.abs(lz) < k.hz - 0.02) return false; } for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const wx = k.x + i * k.hx * k.c + j * k.hz * k.s, wz = k.z - i * k.hx * k.s + j * k.hz * k.c, [lx, lz] = this.loc(c, wx, wz); if (Math.abs(lx) < hx - 0.02 && Math.abs(lz) < hz - 0.02) return false; } } return true; }
}
/**
 * Belok memutari badan lain (pemain/NPC) yang menghalangi di depan.
 * (dx,dz) arah tujuan ternormalisasi. Mengembalikan arah baru + apakah sedang menghindar.
 */
export function steerAround(x: number, z: number, dx: number, dz: number, self: number, obs: { x: number; z: number; r: number }[], free: (x: number, z: number) => boolean = () => true): [number, number, boolean] {
  let best: { x: number; z: number; r: number } | null = null, bd = 1e9;
  for (const o of obs) { const ox = o.x - x, oz = o.z - z, d = Math.hypot(ox, oz), m = o.r + self + 0.08; if (d < 1e-4 || d > m + 1.0) continue; if ((ox * dx + oz * dz) / d < 0.15) continue; if (d < bd) { bd = d; best = o; } }
  if (!best) return [dx, dz, false];
  const ox = best.x - x, oz = best.z - z, d = bd, m = best.r + self + 0.08;
  let px = dz, pz = -dx; if (px * ox + pz * oz > 0) { px = -px; pz = -pz; } // tegak lurus, menjauhi rintangan
  const w = Math.min(1, Math.max(0, (m + 1.0 - d) / 1.0)), f = d < m + 0.2 ? 0.15 : 1 - w * 0.8;
  // pilih sisi yang tidak menabrak tembok; bila keduanya tertutup, tetap lurus
  for (const s of [1, -1]) { const nx = dx * f + px * w * s, nz = dz * f + pz * w * s, l = Math.hypot(nx, nz) || 1; if (free(x + (nx / l) * 0.5, z + (nz / l) * 0.5) && free(x + (nx / l) * 0.25, z + (nz / l) * 0.25)) return [nx / l, nz / l, true]; }
  return [dx, dz, false];
}
