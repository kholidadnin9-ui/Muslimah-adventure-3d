/** Konteks pembuatan area: dinding, bangunan, pintu, furnitur, interaksi. Hanya satu area aktif di memori. */
import * as THREE from "three";
import { disposeTree, signTex, type MatKey } from "../core/AssetManager";
import { Batch, heartShape } from "./Kit";
import { Flora } from "./Environment";
import { FDEF, makeFurn, flower3, type FObj, type Use } from "./Furniture";
import { obb, type Col } from "../systems/PhysicsManager";
export type Inter = { id: string; label: string | (() => string); icon: string; x: number; y: number; z: number; r: number; act: () => void; on?: () => boolean; pr?: number; h?: Handle };
export type Handle = { key: string; id: string; x: number; z: number; ry: number; y: number; use?: Use; obj?: FObj; g?: THREE.Object3D; col?: Col; inter?: Inter; uid?: string; c?: string };
export type Spot = { x: number; z: number; ry: number; act: string; seat?: number };
export type Room = { x0: number; z0: number; x1: number; z1: number; name: string; wall: string; floor: string; op?: Partial<Record<"n" | "s" | "e" | "w", { at: number; w: number; k: "door" | "window" | "open" }[]>>; h?: number; key?: string };
export type AreaDef = { id: string; name: string; song: string; interior: boolean; cam: { dist: number; pitch: number; yaw: number }; bounds: [number, number, number, number]; round?: number; build: (c: Ctx) => void; npcs: string[]; editable?: boolean };
export const WALLS: Record<string, [string, string, MatKey]> = { krem: ["Krem Lembut", "#fff1e2", "plaster"], pink: ["Garis Pink", "#ffffff", "cl:stripe:#ffeef4:#fbd3e1"], bunga: ["Kebun Bunga", "#ffffff", "cl:floral:#fff6ee:#f7a9c0"], lilac: ["Bintang Lilac", "#ffffff", "cl:star:#eadffb:#ffffff"], toska: ["Polka Toska", "#ffffff", "cl:dots:#d9f3f0:#ffffff"], hati: ["Hati Peach", "#ffffff", "cl:heart:#ffe9dc:#ffc3b0"], langit: ["Bulan Malam", "#ffffff", "cl:moon:#c9d0f5:#fff3bf"], daun: ["Daun Tropis", "#ffffff", "cl:leaf:#eef7e4:#a5cf9c"] };
export const FLOORS: Record<string, [string, string, MatKey]> = { kayu: ["Kayu Madu", "#eec7a0", "wood"], kayuputih: ["Kayu Putih", "#fff0e2", "wood"], ubin: ["Ubin Mutiara", "#fff6f8", "tile"], ubintoska: ["Ubin Toska", "#c4ece8", "tile"], karpet: ["Karpet Lilac", "#dccbf7", "fabric"], marmer: ["Batu Peach", "#ffe2d2", "stone"] };
export class Ctx {
  b: Batch; flora = new Flora(); group = new THREE.Group(); cols: Col[] = []; inters: Inter[] = []; updates: ((dt: number, t: number) => void)[] = []; spots: Spot[] = []; spawns: Record<string, [number, number, number]> = { default: [0, 0, 0] }; handles: Handle[] = []; rooms: Room[] = []; labels: { x: number; z: number; t: string }[] = []; balls: { g: THREE.Object3D; v: THREE.Vector3; r: number; goal?: (x: number, z: number) => boolean }[] = []; dispose: (() => void)[] = []; doors: { x: number; z: number; col: Col; open: () => void }[] = [];
  constructor(public def: AreaDef, public G: any) { this.b = new Batch(def.interior ? 0 : 18); }
  solid(x: number, z: number, w: number, d: number, h: number, ry = 0, y0 = 0, cam = false) { const c = obb(x, z, w, d, h, ry, y0, cam); this.cols.push(c); return c; }
  cyl(x: number, z: number, r: number, h: number, y0 = 0, cam = false) { const c = { ...obb(x, z, r * 2, r * 2, h, 0, y0, cam), r }; this.cols.push(c); return c; }
  inter(i: Omit<Inter, "y" | "r"> & { y?: number; r?: number }) { const q = { y: 1, r: 1.7, ...i } as Inter; this.inters.push(q); return q; }
  spot(x: number, z: number, ry: number, act = "look", seat?: number) { this.spots.push({ x, z, ry, act, seat }); }
  tree(k: "oak" | "blossom" | "cypress" | "palm" | "bush", x: number, z: number, s = 1, c = "") { this.flora.add(k, x, z, s, c || { oak: "#a9d489", blossom: "#ffc3dc", cypress: "#8fc78f", palm: "", bush: "#a4d489" }[k]); if (k !== "bush") this.cyl(x, z, k === "cypress" ? 0.4 * s : 0.26 * s, 2.5 * s); else this.cyl(x, z, 0.45 * s, 0.7 * s); }
  /** Furnitur: yang statis digabung ke batch; yang bergerak menjadi objek sendiri */
  furn(id: string, x: number, z: number, ry = 0, o: { c?: string; y?: number; key?: string; uid?: string; dyn?: boolean; label?: string; act?: () => void; use?: Use | null } = {}): Handle {
    const def = FDEF[id], y = o.y || 0, use = o.use === null ? undefined : o.use || def.use, key = o.key || `${this.def.id}:${id}:${x.toFixed(1)}:${z.toFixed(1)}`; const h: Handle = { key, id, x, z, ry, y, use, uid: o.uid, c: o.c };
    if (def.doors || o.dyn || use === "carry" || use === "lamp") { const f = makeFurn(id, o.c); const sv = use === "carry" && this.G.S.save.objects[key]; if (sv) { h.x = x = sv.x; h.z = z = sv.z; h.y = sv.y; } f.g.position.set(x, h.y, z); f.g.rotation.y = ry; this.group.add(f.g); h.obj = f; h.g = f.g; }
    else this.b.at(x, y, z, ry, () => def.b(this.b, o.c || def.color));
    if (def.solid && y < 1) h.col = this.solid(x, z, def.size[0], def.size[2], def.seat ? Math.max(def.seat, 0.6) : def.size[1], ry, y);
    if (use) { h.inter = this.inter({ id: key, label: o.label || (() => this.G.act.label(h)), icon: this.G.act.icon(use), x, z, y: Math.min(1.25, y + def.size[1] * 0.8), r: 1.15 + Math.max(def.size[0], def.size[2]) * 0.42, act: o.act || (() => this.G.act.use(h)), on: () => this.G.act.enabled(h), h }); }
    if (def.seat && use) this.spot(x, z, ry, use === "relax" ? "read" : "sit", def.seat + y);
    this.handles.push(h); return h;
  }
  room(r: Room) {
    this.rooms.push(r); const sv = this.G.S.save.rooms[this.def.id + ":" + (r.key || r.name)]; const w = WALLS[sv?.wall || r.wall] || WALLS.krem, f = FLOORS[sv?.floor || r.floor] || FLOORS.kayu, H = r.h || 2.7, b = this.b, T = 0.1; const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, W = r.x1 - r.x0, D = r.z1 - r.z0;
    b.box(f[2], f[1], cx, -0.1, cz, W, 0.1, D, { r: 0 });
    for (const s of ["n", "s", "e", "w"] as const) {
      const hor = s === "n" || s === "s", L = hor ? W : D, off = hor ? (s === "n" ? r.z0 + T / 2 : r.z1 - T / 2) : s === "w" ? r.x0 + T / 2 : r.x1 - T / 2, start = hor ? r.x0 : r.z0; const inn = s === "n" || s === "w" ? 1 : -1;
      const low = s === "s" && r.z1 >= this.def.bounds[3] - 0.06, HH = low ? 0.95 : H; const put = (a: number, e: number, y0: number, y1: number, m: MatKey, c: string, th = T, sh = 0) => { if (e - a < 0.01) return; const m2 = (a + e) / 2, l = e - a, o2 = off + inn * sh; hor ? b.box(m, c, m2, y0, o2, l, y1 - y0, th, { r: 0 }) : b.box(m, c, o2, y0, m2, th, y1 - y0, l, { r: 0 }); };
      const wallSeg = (a: number, e: number, y0 = 0, y1 = HH) => { if (y1 <= y0) return; put(a, e, y0, y1, w[2], w[1]); hor ? this.solid((a + e) / 2, off, e - a, T, y1 - y0, 0, y0, true) : this.solid(off, (a + e) / 2, T, e - a, y1 - y0, 0, y0, true); if (y0 === 0) { put(a, e, 0, 0.14, "wood", "#fffaf4", T + 0.03, 0.015); if (y1 > 1) put(a, e, 0.86, 0.92, "wood", "#fffaf4", T + 0.03, 0.015); } };
      let p = start; for (const o of low ? [] : [...(r.op?.[s] || [])].sort((q, k) => q.at - k.at)) {
        const a = o.at - o.w / 2, e = o.at + o.w / 2; wallSeg(p, a); p = e; const yT = o.k === "window" ? 2.15 : o.k === "open" ? 2.3 : 2.12; wallSeg(a, e, yT, H);
        if (o.k === "window") { wallSeg(a, e, 0, 0.95); const c = hor ? this.solid(o.at, off, o.w, T, 1.2, 0, 0.95, true) : this.solid(off, o.at, T, o.w, 1.2, 0, 0.95, true); void c; put(a, e, 0.95, 2.15, "glass", "#d9f2ff", 0.02); put(a, e, 0.93, 0.99, "wood", "#fffdf9", T + 0.12, 0.03); put(o.at - 0.025, o.at + 0.025, 0.95, 2.15, "wood", "#fffdf9", T + 0.02); put(a, e, 1.5, 1.55, "wood", "#fffdf9", T + 0.02); put(a - 0.1, e + 0.1, 2.12, 2.24, "fabric", "#f9c4d6", 0.1, 0.09); for (const q of [a - 0.02, e + 0.02]) put(q - 0.13, q + 0.13, 0.9, 2.14, "fabric", "#fde0ea", 0.07, 0.09); }
        for (const q of o.k === "window" ? [] : [a, e]) put(q - 0.05, q + 0.05, 0, yT + 0.05, "wood", "#fffaf4", T + 0.05); if (o.k !== "window") put(a - 0.05, e + 0.05, yT, yT + 0.1, "wood", "#fffaf4", T + 0.05);
      }
      wallSeg(p, start + L); put(start, start + L, HH - 0.1, HH, "wood", "#fffaf4", T + 0.05, 0.02);
    }
    this.labels.push({ x: cx, z: cz, t: r.name });
  }
  /** Pintu interior berengsel; hor = dinding sejajar sumbu x */
  door(x: number, z: number, hor: boolean, w = 1.15, open = false, c = "#f9c4d6") {
    const b = new Batch(); b.box("wood", c, w / 2, 0, 0, w - 0.06, 2.08, 0.06, { r: 0.02 }); b.box("wood", "#fff4f7", w / 2, 0.2, 0, w * 0.66, 0.75, 0.076, { r: 0.01 }); b.box("wood", "#fff4f7", w / 2, 1.1, 0, w * 0.66, 0.78, 0.076, { r: 0.01 }); for (const s of [-1, 1]) b.sph("metal", "#eec56c", w - 0.14, 1.0, s * 0.055, 0.035);
    const g = new THREE.Group(); g.add(b.build()); g.position.set(hor ? x - w / 2 : x, 0, hor ? z : z - w / 2); const ry0 = hor ? 0 : -Math.PI / 2; this.group.add(g); const col = this.solid(x, z, hor ? w : 0.16, hor ? 0.16 : w, 2.1, 0, 0, true); let op = open, k = open ? 1 : 0; col.off = op; col.tag = "door"; this.doors.push({ x, z, col, open: () => { if (!op) { op = true; col.off = true; this.G.audio.sfx("door"); } } });
    this.inter({ id: `door${x}${z}`, label: () => (op ? "Tutup Pintu" : "Buka Pintu"), icon: "door", x, z, y: 1.35, r: 1.35, pr: -0.45, act: () => { const p = this.G.player.pos; if (op && Math.hypot(p.x - x, p.z - z) < 0.62) { this.G.toast("Maju sedikit dulu, ya!", "door"); return; } op = !op; col.off = op; this.G.audio.sfx("door"); this.G.player.anim.play("use"); } });
    this.updates.push((dt) => { k += ((op ? 1 : 0) - k) * Math.min(1, dt * 7); g.rotation.y = ry0 + k * 1.75; });
  }
  exit(x: number, z: number, ry: number, to: string, label: string, c = "#f7a9c3") {
    const b = new Batch(); for (const s of [-1, 1]) { b.box("wood", c, s * 0.42, 0, 0, 0.8, 1.08, 0.13, { r: 0.04 }); b.box("wood", "#fff4f7", s * 0.42, 0.16, 0, 0.55, 0.7, 0.15, { r: 0.02 }); b.sph("metal", "#eec56c", s * 0.1, 0.72, 0.08, 0.05); b.cyl("wood", "#fffaf4", s * 0.92, 0, 0, 0.09, 0.1, 1.3, 14); b.sph("glow", "#fff0b8", s * 0.92, 1.4, 0, 0.13); } b.shape("gloss", "#fff", heartShape(0.13), 0.05, 0, 1.0, 0.07, {}, 0.02);
    const g = b.build(); g.position.set(x, 0, z); g.rotation.y = ry; this.group.add(g); this.solid(x, z, 1.7, 0.16, 1.1, ry, 0); this.b.box("fabric", "#c9b2f0", x + Math.sin(ry) * 0.75, 0.0, z + Math.cos(ry) * 0.75, 1.4, 0.025, 0.8, { ry, r: 0.01 });
    this.inter({ id: "exit" + to, label, icon: "exit", x: x + Math.sin(ry) * 0.3, z: z + Math.cos(ry) * 0.3, y: 1.6, r: 1.6, act: () => { this.G.audio.sfx("door"); this.G.travel(to, this.def.id); } });
  }
  sign(text: string, x: number, y: number, z: number, ry: number, w: number, h: number, bg: string, fg = "#fff") {
    const m = new THREE.MeshStandardMaterial({ map: signTex(text, bg, fg, 512, Math.round((512 * h) / w)), roughness: 0.5 }); m.userData.own = m.userData.ownMap = true; const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); const n = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)); q.position.set(x + n.x * 0.045, y, z + n.z * 0.045); q.rotation.y = ry; this.group.add(q); this.b.box("wood", "#fffaf2", x, y - h / 2 - 0.05, z, w + 0.1, h + 0.1, 0.07, { ry, r: 0.03 });
  }
  building(x: number, z: number, ry: number, o: { w: number; d: number; h: number; c: string; c2: string; roof: "gable" | "dome" | "hip" | "mall"; rc: string; name: string; to: string; label: string; sign: string }) {
    const b = this.b, { w, d, h } = o, F = d / 2; const X = (lx: number, lz: number) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), z - lx * Math.sin(ry) + lz * Math.cos(ry)];
    b.at(x, 0, z, ry, () => {
      b.box("stone", "#ead9e6", 0, 0, 0, w + 0.3, 0.3, d + 0.3, { r: 0.04 }); b.box("plaster", o.c, 0, 0.3, 0, w, h - 0.3, d, { r: 0.05 }); for (const s of [-1, 1]) for (const q of [-1, 1]) b.box("plaster", "#fffaf4", (s * w) / 2, 0.3, (q * d) / 2, 0.34, h - 0.3, 0.34, { r: 0.05 }); b.box("plaster", "#fffaf4", 0, h - 0.12, 0, w + 0.45, 0.26, d + 0.45, { r: 0.06 }); b.box("plaster", "#fffaf4", 0, 2.95, 0, w + 0.16, 0.14, d + 0.16, { r: 0.03 });
      if (o.roof === "gable") { const e = 0.5, rh = w * 0.42; b.prism("roof", o.rc, [[-w / 2 - e, 0], [w / 2 + e, 0], [0.25, rh], [-0.25, rh]], d + 0.9, 0, h + 0.1, 0, {}, 0.05); b.prism("plaster", o.c, [[-w / 2 + 0.3, 0], [w / 2 - 0.3, 0], [0, rh * 0.82]], 0.1, 0, h + 0.14, F + 0.52); b.shape("gloss", o.c2, heartShape(0.42), 0.08, 0, h + rh * 0.36, F + 0.6); for (const s of [-1, 1]) b.sph("metal", "#eec56c", 0, h + rh + 0.24, (s * (d + 0.7)) / 2, 0.13); }
      if (o.roof === "hip") { b.geo("roof", o.rc, new THREE.CylinderGeometry(w * 0.18, w * 0.78, w * 0.4, 4, 1).rotateY(Math.PI / 4), 0, h + 0.1 + w * 0.2, 0, { s: [1, 1, (d + 1) / (w + 1)] }); b.box("plaster", "#fffaf4", 0, h + w * 0.4 + 0.08, 0, w * 0.28, 0.12, d * 0.28); for (const s of [-1, 1]) b.sph("metal", "#eec56c", s * w * 0.1, h + w * 0.4 + 0.3, 0, 0.12); }
      if (o.roof === "dome") { b.cyl("plaster", "#fffaf4", 0, h + 0.1, 0, w * 0.34, w * 0.37, 0.5, 28); b.geo("roof", o.rc, new THREE.SphereGeometry(w * 0.34, 28, 14, 0, 6.2832, 0, 1.5708), 0, h + 0.55, 0, { s: [1, 1.05, 1] }); b.cyl("metal", "#eec56c", 0, h + 0.5 + w * 0.35, 0, 0.03, 0.07, 0.7, 8); b.sph("metal", "#eec56c", 0, h + 1.1 + w * 0.35, 0, 0.13); for (const s of [-1, 1]) { b.cyl("plaster", o.c, (s * w) / 2, h, F - 0.2, 0.55, 0.55, 0.9, 16); b.geo("roof", o.rc, new THREE.ConeGeometry(0.72, 1.3, 16), (s * w) / 2, h + 1.5, F - 0.2); b.sph("metal", "#eec56c", (s * w) / 2, h + 2.2, F - 0.2, 0.09); } }
      if (o.roof === "mall") { b.box("plaster", o.c2, 0, h, 0, w * 0.6, 0.9, d * 0.7, { r: 0.1 }); b.geo("glass", "#bfe7fb", new THREE.CylinderGeometry(1.6, 1.6, w * 0.55, 24, 1, false, 0, 3.1416).rotateZ(1.5708), 0, h + 0.9, 0); for (let i = -3; i <= 3; i++) b.tor("metal", "#fff3df", i * w * 0.09, h + 0.9, 0, 1.62, 0.04, { ry: 1.5708 }, 16, 3.1416); for (const s of [-1, 1]) { b.cyl("plaster", o.c2, s * w * 0.42, 0.3, F, 0.75, 0.75, h + 0.6, 20); b.geo("roof", o.rc, new THREE.ConeGeometry(0.95, 1.5, 20), s * w * 0.42, h + 1.65, F); b.sph("metal", "#eec56c", s * w * 0.42, h + 2.45, F, 0.1); } }
      // pintu
      b.box("plaster", "#fffaf4", 0, 0.28, F, 2.2, 2.62, 0.3, { r: 0.08 }); b.cyl("stone", "#f3e4ee", 0, 0, F + 0.25, 1.35, 1.5, 0.15, 28); b.cyl("stone", "#fbeff6", 0, 0.12, F + 0.2, 1.05, 1.15, 0.14, 28);
      for (const s of [-1, 1]) { b.lathe("gloss", o.c2, [[0, 0], [0.2, 0], [0.28, 0.4], [0.3, 0.42], [0.24, 0.44], [0, 0.4]], s * 1.45, 0.02, F + 0.75, 16); for (let i = 0; i < 6; i++) flower3(b, s * 1.45 + Math.cos(i * 1.05) * 0.16, 0.6 + (i % 2) * 0.1, F + 0.75 + Math.sin(i * 1.05) * 0.16, 0.11, ["#ff9fbd", "#fff", "#ffd98a", "#cbb2f5"][i % 4]); b.sph("fabric", "#97c987", s * 1.45, 0.5, F + 0.75, 0.25, [1, 0.7, 1], 10); b.box("metal", "#eec56c", s * 1.3, 2.0, F + 0.2, 0.05, 0.3, 0.12); b.sph("glow", "#fff0b8", s * 1.3, 1.98, F + 0.32, 0.12); }
      // jendela + kanopi
      const n = Math.max(1, Math.floor((w / 2 - 1.5) / 1.5)); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const wx = s * (2.05 + i * 1.55); b.box("wood", "#fffaf4", wx, 0.95, F, 1.25, 1.5, 0.14, { r: 0.03 }); b.box("gloss", "#a9d9ef", wx, 1.05, F + 0.05, 1.03, 1.28, 0.06, { r: 0 }); b.box("wood", "#fffaf4", wx, 1.05, F + 0.09, 0.05, 1.28, 0.03, { r: 0 }); b.box("wood", o.c2, wx, 0.72, F + 0.2, 1.3, 0.24, 0.3, { r: 0.04 }); for (let k = 0; k < 6; k++) flower3(b, wx - 0.5 + k * 0.2, 1.03 + (k % 2) * 0.05, F + 0.22, 0.1, ["#ff9fbd", "#fff", "#cbb2f5"][(k + i) % 3]); for (let k = 0; k < 6; k++) b.box("fabric", k % 2 ? "#fffaf5" : o.c2, wx - 0.6 + k * 0.24, 2.48, F + 0.35, 0.235, 0.05, 0.8, { rx: 0.38, r: 0.01 }); }
      if (h > 4.6) for (let i = -1; i <= 1; i++) { const wx = i * w * 0.3; b.box("wood", "#fffaf4", wx, 3.45, F, 1.05, 1.3, 0.12, { r: 0.03 }); b.box("gloss", "#b5dff2", wx, 3.55, F + 0.05, 0.84, 1.08, 0.05, { r: 0 }); b.box("wood", "#fffaf4", wx, 3.55, F + 0.09, 0.045, 1.08, 0.02, { r: 0 }); for (const s of [-1, 1]) b.box("wood", o.c2, wx + s * 0.68, 3.45, F + 0.03, 0.26, 1.3, 0.07, { r: 0.02 }); b.box("metal", "#fff0d6", wx, 3.36, F + 0.18, 1.2, 0.05, 0.3); }
    });
    this.solid(x, z, w + 0.2, d + 0.2, h + 1, ry, 0, true); for (const s of [-1, 1]) { const [px, pz] = X(s * 1.45, F + 0.75); this.cyl(px, pz, 0.28, 0.6); }
    const [sx, sz] = X(0, F + 0.17); this.sign(o.name, sx, 3.2 - (h > 4.6 ? 0.02 : 0), sz, ry, Math.min(w * 0.62, 4.4), 0.72, o.sign);
    const leaf = new Batch(); for (const s of [-1, 1]) leaf.box("wood", o.c2, s * 0.44, 0, 0, 0.86, 2.2, 0.08, { r: 0.03 }).box("glass", "#fff3cf", s * 0.44, 0.9, 0, 0.5, 1, 0.1, { r: 0.03 }).sph("metal", "#eec56c", s * 0.1, 1.05, 0.07, 0.05); const g = leaf.build(); const [gx, gz] = X(0, F + 0.17); g.position.set(gx, 0.26, gz); g.rotation.y = ry; this.group.add(g);
    const [ix, iz] = X(0, F + 0.9); this.inter({ id: "in-" + o.to, label: o.label, icon: "door", x: ix, z: iz, y: 1.9, r: 1.9, act: () => { this.G.audio.sfx("door"); this.G.player.anim.play("use"); this.G.travel(o.to, this.def.id); } }); const [px, pz] = X(0, F + 2); this.spawns[o.to] = [px, pz, ry];
  }
  finish(low: boolean) { this.group.add(this.b.build(), this.flora.build(this.fb(), low)); if (this._fb) this.group.add(this._fb.build()); }
  private _fb: Batch | null = null; private fb() { return (this._fb ||= new Batch(18)); }
  destroy() { this.dispose.forEach((f) => f()); this.group.removeFromParent(); disposeTree(this.group); this.group.traverse((o: any) => { if (o.geometry) o.geometry.dispose(); }); }
}
