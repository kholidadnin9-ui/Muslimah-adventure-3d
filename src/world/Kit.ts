/** Batch: menggabungkan banyak bentuk menjadi sedikit draw call (per material), dengan warna vertex & UV dunia. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mat, UVS, type MatKey } from "../core/AssetManager";
type Bin = { p: number[]; n: number[]; u: number[]; c: number[]; i: number[]; k: MatKey };
const cols = new Map<string, THREE.Color>();
export const col = (s: string) => { let c = cols.get(s); if (!c) cols.set(s, (c = new THREE.Color(s))); return c; };
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
export type Opt = { rx?: number; ry?: number; rz?: number; r?: number; s?: [number, number, number] };
const geoCache = new Map<string, THREE.BufferGeometry>();
const cg = (k: string, f: () => THREE.BufferGeometry) => { let g = geoCache.get(k); if (!g) { g = f(); if (geoCache.size < 900) geoCache.set(k, g); } return g; };
export class Batch {
  m = new THREE.Matrix4(); private bins = new Map<string, Bin>();
  constructor(public cell = 0) {}
  at(x: number, y: number, z: number, ry: number, f: () => void, s = 1) {
    const old = this.m.clone();
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(s, s, s)));
    f(); this.m.copy(old); return this;
  }
  geo(k: MatKey, color: string, g: THREE.BufferGeometry, x = 0, y = 0, z = 0, o: Opt = {}) {
    const L = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), o.s ? new THREE.Vector3(...o.s) : _s).premultiply(this.m);
    _nm.getNormalMatrix(L);
    const e = L.elements; const key = this.cell ? k + Math.floor(e[12] / this.cell) + "," + Math.floor(e[14] / this.cell) : k;
    let b = this.bins.get(key); if (!b) this.bins.set(key, (b = { p: [], n: [], u: [], c: [], i: [], k }));
    const P = g.attributes.position, NN = g.attributes.normal, base = b.p.length / 3, C = col(color), us = UVS[k] || 1;
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P as any, i).applyMatrix4(L); _n.fromBufferAttribute(NN as any, i).applyMatrix3(_nm).normalize();
      b.p.push(_v.x, _v.y, _v.z); b.n.push(_n.x, _n.y, _n.z); b.c.push(C.r, C.g, C.b);
      const ax = Math.abs(_n.x), ay = Math.abs(_n.y), az = Math.abs(_n.z);
      if (ay > ax && ay > az) b.u.push(_v.x * us, _v.z * us); else if (ax > az) b.u.push(_v.z * us, _v.y * us); else b.u.push(_v.x * us, _v.y * us);
    }
    if (g.index) { const ix = g.index.array; for (let i = 0; i < ix.length; i++) b.i.push(ix[i] + base); } else for (let i = 0; i < P.count; i++) b.i.push(base + i);
    return this;
  }
  /** kotak; y = alas */
  box(k: MatKey, c: string, x: number, y: number, z: number, w: number, h: number, d: number, o: Opt = {}) {
    const r = Math.min(o.r ?? 0.03, Math.min(w, h, d) * 0.49);
    const g = r < 0.012 ? cg(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)) : cg(`r${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(3)}`, () => new RoundedBoxGeometry(w, h, d, r > 0.09 ? 3 : 1, r));
    return this.geo(k, c, g, x, y + h / 2, z, o);
  }
  /** silinder; y = alas */
  cyl(k: MatKey, c: string, x: number, y: number, z: number, rt: number, rb: number, h: number, seg = 16, o: Opt = {}) {
    return this.geo(k, c, cg(`c${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), x, y + h / 2, z, o);
  }
  sph(k: MatKey, c: string, x: number, y: number, z: number, r: number, s: [number, number, number] = [1, 1, 1], seg = 14, o: Opt = {}) {
    return this.geo(k, c, cg(`s${seg}`, () => new THREE.SphereGeometry(1, seg, Math.max(4, Math.round(seg * 0.62)))), x, y, z, { ...o, s: [r * s[0], r * s[1], r * s[2]] });
  }
  tor(k: MatKey, c: string, x: number, y: number, z: number, R: number, r: number, o: Opt = {}, seg = 24, arc = 6.2832) {
    return this.geo(k, c, cg(`t${R},${r},${seg},${arc}`, () => new THREE.TorusGeometry(R, r, 8, seg, arc)), x, y, z, o);
  }
  lathe(k: MatKey, c: string, pts: [number, number][], x = 0, y = 0, z = 0, seg = 20, o: Opt = {}) {
    return this.geo(k, c, new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg), x, y, z, o);
  }
  tube(k: MatKey, c: string, pts: [number, number, number][], r: number, seg = 24, closed = false) {
    return this.geo(k, c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), seg, r, 6, closed));
  }
  prism(k: MatKey, c: string, pts: [number, number][], depth: number, x = 0, y = 0, z = 0, o: Opt = {}, bevel = 0) {
    const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -depth / 2);
    return this.geo(k, c, g, x, y, z, o);
  }
  shape(k: MatKey, c: string, s: THREE.Shape, depth: number, x = 0, y = 0, z = 0, o: Opt = {}, bevel = 0.01) {
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 12 }); g.translate(0, 0, -depth / 2);
    return this.geo(k, c, g, x, y, z, o);
  }
  build(shadow = true) {
    const G = new THREE.Group();
    for (const b of this.bins.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 3)); g.setIndex(b.i);
      const m = new THREE.Mesh(g, mat(b.k)); m.name = b.k; m.castShadow = shadow && b.k !== "glass" && b.k !== "glow" && b.k !== "grass" && b.k !== "sand"; m.receiveShadow = b.k !== "glow"; G.add(m);
    }
    return G;
  }
}
export function heartShape(r = 1) { const s = new THREE.Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 1.6, r * 0.2, -r * 0.7, r * 1.3, 0, r * 0.4); s.bezierCurveTo(r * 0.7, r * 1.3, r * 1.6, r * 0.2, 0, -r); return s; }
export function starShape(r = 1, q = 0.48) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832 + 1.5708, k = i % 2 ? r * q : r; i ? s.lineTo(Math.cos(a) * k, Math.sin(a) * k) : s.moveTo(Math.cos(a) * k, Math.sin(a) * k); } s.closePath(); return s; }
