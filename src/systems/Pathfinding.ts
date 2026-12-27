/**
 * Peta navigasi grid + A*. Dibangun dari collider area sehingga NPC (dan tap-to-move pemain)
 * memilih jalan memutari tembok, perabot, dan lewat pintu, bukan menabrak lurus.
 */
import * as THREE from "three";
import type { PhysicsManager } from "./PhysicsManager";

const SQ2 = Math.SQRT2;
export class NavGrid {
  cell = 0.3; x0 = 0; z0 = 0; w = 0; h = 0; g = new Uint8Array(0);
  private gs = new Float32Array(0); private par = new Int32Array(0); private stamp = new Uint32Array(0); private shut = new Uint32Array(0); private run = 0; private heap: number[] = []; private hf: number[] = [];

  /** R = radius badan + jarak aman dari dinding */
  build(ph: PhysicsManager, b: [number, number, number, number], round = 0, R = 0.34) {
    const c0 = this.cell; this.x0 = b[0]; this.z0 = b[1]; this.w = Math.ceil((b[2] - b[0]) / c0) + 1; this.h = Math.ceil((b[3] - b[1]) / c0) + 1;
    const n = this.w * this.h; this.g = new Uint8Array(n); this.gs = new Float32Array(n); this.par = new Int32Array(n); this.stamp = new Uint32Array(n); this.shut = new Uint32Array(n); this.run = 0;
    if (round) for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) { const x = this.x0 + i * c0, z = this.z0 + j * c0; if (Math.hypot(x, z) > round - R) this.g[j * this.w + i] = 1; }
    for (const c of ph.cols) {
      if (c.y1 <= 0.3 || c.y0 >= 1.4 || c.tag === "door") continue;
      const ex = (c.r ? c.r : Math.abs(c.hx * c.c) + Math.abs(c.hz * c.s)) + R, ez = (c.r ? c.r : Math.abs(c.hz * c.c) + Math.abs(c.hx * c.s)) + R;
      const i0 = Math.max(0, Math.floor((c.x - ex - this.x0) / c0)), i1 = Math.min(this.w - 1, Math.ceil((c.x + ex - this.x0) / c0)), j0 = Math.max(0, Math.floor((c.z - ez - this.z0) / c0)), j1 = Math.min(this.h - 1, Math.ceil((c.z + ez - this.z0) / c0));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const dx = this.x0 + i * c0 - c.x, dz = this.z0 + j * c0 - c.z; let hit: boolean;
        if (c.r) hit = Math.hypot(dx, dz) < c.r + R;
        else { const lx = Math.abs(dx * c.c - dz * c.s), lz = Math.abs(dx * c.s + dz * c.c), qx = Math.max(0, lx - c.hx), qz = Math.max(0, lz - c.hz); hit = qx * qx + qz * qz < R * R; }
        if (hit) this.g[j * this.w + i] = 1;
      }
    }
  }
  private ci(x: number) { return Math.round((x - this.x0) / this.cell); }
  private cj(z: number) { return Math.round((z - this.z0) / this.cell); }
  ok(i: number, j: number) { return i >= 0 && j >= 0 && i < this.w && j < this.h && this.g[j * this.w + i] === 0; }
  freeAt(x: number, z: number) { return this.ok(this.ci(x), this.cj(z)); }
  /** Sel bebas terdekat (pencarian cincin) */
  nearest(i: number, j: number, max = 14): [number, number] | null {
    if (this.ok(i, j)) return [i, j];
    for (let r = 1; r <= max; r++) { let best: [number, number] | null = null, bd = 1e9; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r || !this.ok(i + di, j + dj)) continue; const d = di * di + dj * dj; if (d < bd) { bd = d; best = [i + di, j + dj]; } } if (best) return best; }
    return null;
  }
  /** Titik bebas terdekat dalam koordinat dunia */
  snap(v: THREE.Vector3) { const q = this.nearest(this.ci(v.x), this.cj(v.z)); if (q && !this.freeAt(v.x, v.z)) v.set(this.x0 + q[0] * this.cell, v.y, this.z0 + q[1] * this.cell); return v; }
  /** Garis pandang bebas hambatan antara dua titik dunia */
  los(ax: number, az: number, bx: number, bz: number) { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / (this.cell * 0.45)); for (let k = 1; k < n; k++) { const t = k / n; if (!this.freeAt(ax + (bx - ax) * t, az + (bz - az) * t)) return false; } return true; }
  private push(i: number, f: number) { const H = this.heap, F = this.hf; H.push(i); F.push(f); let k = H.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (F[p] <= F[k]) break; [H[p], H[k]] = [H[k], H[p]]; [F[p], F[k]] = [F[k], F[p]]; k = p; } }
  private pop() { const H = this.heap, F = this.hf, top = H[0], lh = H.pop()!, lf = F.pop()!; if (H.length) { H[0] = lh; F[0] = lf; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < H.length && F[l] < F[m]) m = l; if (r < H.length && F[r] < F[m]) m = r; if (m === k) break; [H[m], H[k]] = [H[k], H[m]]; [F[m], F[k]] = [F[k], F[m]]; k = m; } } return top; }
  /** Jalur A* yang sudah dihaluskan; null bila tidak terjangkau */
  find(from: THREE.Vector3, to: THREE.Vector3, maxNodes = 40000): THREE.Vector3[] | null {
    if (!this.w) return [to.clone()];
    const s = this.nearest(this.ci(from.x), this.cj(from.z), 6), e = this.nearest(this.ci(to.x), this.cj(to.z), 10); if (!s || !e) return null;
    const W = this.w, S = s[1] * W + s[0], E = e[1] * W + e[0], end = new THREE.Vector3(this.x0 + e[0] * this.cell, 0, this.z0 + e[1] * this.cell); const goal = this.freeAt(to.x, to.z) ? to.clone().setY(0) : end;
    if (this.freeAt(from.x, from.z) && this.los(from.x, from.z, goal.x, goal.z)) return [goal];
    const run = ++this.run; this.heap.length = this.hf.length = 0; const hx = (k: number) => { const dx = Math.abs((k % W) - e[0]), dz = Math.abs(((k / W) | 0) - e[1]); return dx + dz + (SQ2 - 2) * Math.min(dx, dz); };
    this.gs[S] = 0; this.stamp[S] = run; this.par[S] = -1; this.push(S, hx(S)); let found = false, n = 0;
    while (this.heap.length && n++ < maxNodes) {
      const k = this.pop(); if (this.shut[k] === run) continue; this.shut[k] = run; if (k === E) { found = true; break; }
      const i = k % W, j = (k / W) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const ni = i + di, nj = j + dj; if (!this.ok(ni, nj)) continue; if (di && dj && (!this.ok(i + di, j) || !this.ok(i, j + dj))) continue; // tanpa memotong sudut
        const q = nj * W + ni; if (this.shut[q] === run) continue; const gq = this.gs[k] + (di && dj ? SQ2 : 1);
        if (this.stamp[q] !== run || gq < this.gs[q]) { this.stamp[q] = run; this.gs[q] = gq; this.par[q] = k; this.push(q, gq + hx(q)); }
      }
    }
    if (!found) return null;
    const raw: THREE.Vector3[] = []; for (let k = E; k !== -1; k = this.par[k]) raw.push(new THREE.Vector3(this.x0 + (k % W) * this.cell, 0, this.z0 + ((k / W) | 0) * this.cell)); raw.reverse(); raw[raw.length - 1] = goal;
    // string-pulling: lompati titik selama garis pandang masih bebas
    const out: THREE.Vector3[] = []; let ax = from.x, az = from.z, k = 0;
    while (k < raw.length - 1) { let f = k + 1; for (let q = raw.length - 1; q > k; q--) if (this.los(ax, az, raw[q].x, raw[q].z)) { f = q; break; } out.push(raw[f]); ax = raw[f].x; az = raw[f].z; k = f; }
    if (!out.length) out.push(goal); return out;
  }
}
