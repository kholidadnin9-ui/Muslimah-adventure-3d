/** Pembuat mesh busana modular. Semua kain opak dan ter-skin ke skeleton yang sama. */
import * as THREE from "three";
import { clothTex, rim } from "../core/AssetManager";
import { ITEM, type Outfit, type Piece } from "../data/items";
import { Batch, heartShape, starShape } from "../world/Kit";
import { shell, sm, HEAD_Y, type Avatar, type Weight } from "./CharacterFactory";
const mix = (a: number, b: number, t: number) => a + (b - a) * t, TAU = Math.PI * 2;
const tint = (c: string, w: string, t: number) => "#" + new THREE.Color(c).lerp(new THREE.Color(w), t).getHexString();
function fabric(p: string, a: string, b: string, k = 0.45) {
  const m = rim(new THREE.MeshStandardMaterial({ map: clothTex(p || "plain", a, b), roughness: 0.82, side: THREE.DoubleSide }), k); m.userData.own = true; return m;
}
const bodyW: Weight = (x, y) => {
  if (y > 0.62) { const t = sm(0.62, 0.84, y); return [["hips", 1 - t], ["chest", t]]; }
  const k = sm(0.62, 0.47, y) || 1 - sm(0.47, 0.62, y), L = sm(-0.17, 0.17, x), kn = 1 - sm(0.26, 0.42, y);
  return [["hips", (1 - k) * (1 - kn)], ["thighL", k * L * (1 - kn)], ["thighR", k * (1 - L) * (1 - kn)], ["shinL", L * kn], ["shinR", (1 - L) * kn]];
};
/** Radius siluet gamis pada ketinggian y */
function silhouette(sh: string) {
  const [hr, pw, hy] = ({ aline: [0.34, 0.85, 0.045], ball: [0.44, 0.66, 0.045], tunic: [0.235, 0.6, 0.33] } as any)[sh || "aline"];
  const R = (y: number) => {
    if (y >= 0.735) { const pts = [[0.735, 0.146], [0.82, 0.156], [0.9, 0.166], [0.965, 0.15], [1.02, 0.07]]; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], (y - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return 0.07; }
    return mix(0.146, hr, Math.pow((0.735 - y) / (0.735 - hy), pw));
  };
  const zf = (y: number) => mix(0.98, 0.84, sm(0.45, 0.78, y));
  return { R, zf, hy, amp: sh === "ball" ? 0.06 : sh === "tunic" ? 0.025 : 0.05 };
}
export function buildOutfit(av: Avatar, o: Outfit): THREE.Object3D[] {
  const out: THREE.Object3D[] = [], I = (p: Piece) => ITEM[p.id]; let slot = "gown";
  const sk = (g: THREE.BufferGeometry, m: THREE.Material, w: Weight, n: string) => { const s = av.skinned(g, m, w, n); s.userData.slot = slot; out.push(s); return s; };
  const rigid = (bone: string, f: (b: Batch) => void, x = 0, y = 0, z = 0) => { const b = new Batch(); f(b); const g = b.build(); av.attach(bone, g, x, y, z); g.name = "acc"; g.userData.slot = slot; out.push(g); return g; };
  /* ---- gamis ---- */
  const gp = o.gown!, gi = I(gp), go = gi.o, A = gp.a || gi.a, B = gp.b || gi.b, P = gp.p || gi.p || "plain";
  const S = silhouette(go.sh), topC = go.top && !gp.a ? go.top : go.top ? tint(A, "#ffffff", 0.75) : A, slC = go.sl && !gp.a ? go.sl : go.sl ? tint(A, "#ffffff", 0.8) : topC;
  const skirtC = go.skirt && !gp.a ? go.skirt : A;
  const fold = (th: number, y: number) => { const s = Math.max(0, (0.735 - y) / 0.69); return 1 + S.amp * s * (Math.sin(13 * th + Math.sin(3 * th) * 1.3) + 0.4 * Math.sin(29 * th)); };
  const pt = (th: number, y: number, off = 0): [number, number, number] => { const r = S.R(y) * fold(th, y) + off; return [Math.sin(th) * r, y, Math.cos(th) * r * S.zf(y)]; };
  const fT = fabric(go.top || go.skirt ? "plain" : P, topC, B), fS = fabric(P, skirtC, B);
  sk(shell(28, 9, (u, t) => pt(u * TAU, mix(1.02, 0.725, t), 0.002), true, 3, 1.4), fT, bodyW, "gown_top");
  sk(shell(64, 16, (u, t) => pt(u * TAU, mix(0.735, S.hy, t)), true, go.sh === "ball" ? 6 : 5, 2.2), fS, bodyW, "gown_skirt");
  const ruff = (y0: number, y1: number, m: THREE.Material, flare = 0.035) => sk(shell(96, 4, (u, t) => { const th = u * TAU, r = pt(th, mix(y0, y1, t), 0.006 + t * flare + t * 0.016 * Math.sin(30 * th)); r[1] += t * 0.008 * Math.sin(15 * th); return r; }, true, 6, 0.5), m, bodyW, "ruffle");
  const n = go.tiers || 0, tierM = fabric(P === "plain" ? "plain" : P, tint(skirtC, "#ffffff", 0.22), B);
  if (n) { const H = 0.13; for (let k = 0; k < n; k++) { const y = S.hy + 0.005 + H + k * 0.15; ruff(y, y - H, k % 2 ? fS : tierM, 0.03); } }
  if (go.trim === "lace") sk(shell(64, 2, (u, t) => pt(u * TAU, mix(S.hy + (n ? 0.02 : 0.07), S.hy, t), (n ? 0.04 : 0.005)), true, 7, 0.35), fabric("dots", tint(B, "#ffffff", 0.5), tint(A, B, 0.2)), bodyW, "trim");
  if (go.trim === "gold") sk(shell(64, 2, (u, t) => pt(u * TAU, mix(S.hy + 0.055, S.hy, t), n ? 0.044 : 0.006), true, 7, 0.4), fabric("batik", "#f7e3b0", "#d8a545"), bodyW, "trim");
  if (go.over) {
    const hem = (th: number) => 0.17 + 0.42 * Math.pow(Math.max(0, Math.cos(th - 0.45)), 2.2) + 0.012 * Math.sin(8 * th);
    const oc = P === "plain" ? tint(A, "#ffffff", 0.14) : tint(A, "#ffffff", 0.05), flare = 0.028;
    sk(shell(72, 10, (u, t) => { const th = u * TAU, y = mix(0.735, hem(th), t); return pt(th, y, 0.008 + flare * t + 0.012 * t * Math.sin(17 * th)); }, true, 6, 2), fabric(P, oc, B), bodyW, "overskirt");
    const tc = go.trim === "gold" ? "#e9bf62" : tint(B, "#ffffff", 0.35);
    sk(shell(96, 2, (u, t) => { const th = u * TAU, y = hem(th) + 0.018 - t * 0.026; return pt(th, y, 0.014 + flare + 0.012 * Math.sin(17 * th)); }, true, 8, 0.2), fabric("plain", tc, B), bodyW, "overtrim");
  }
  if (go.sash) {
    const sc = go.trim === "gold" ? "#efcb7c" : tint(A, B, 0.45);
    sk(shell(32, 3, (u, t) => pt(u * TAU, mix(0.765, 0.712, t), 0.008 + 0.006 * Math.sin(t * 3.14)), true, 4, 0.4), fabric("plain", sc, B), bodyW, "sash");
    rigid("hips", (b) => { const z = 0.142, y = 0.738; if (go.trim === "gold") { b.sph("metal", "#efc765", 0, y, z, 0.03, [1, 1, 0.5]); b.sph("gloss", B === "#efe4ff" ? "#a58bff" : B, 0, y, z + 0.012, 0.018, [1, 1, 0.6]); } else { for (const s of [-1, 1]) b.sph("fabric", sc, s * 0.034, y, z, 0.034, [1, 0.62, 0.42], 10, { rz: s * 0.3 }); b.sph("fabric", tint(sc, "#fff", 0.3), 0, y, z + 0.008, 0.015); } });
  }
  if (go.tie) rigid("chest", (b) => { for (const s of [-1, 1]) b.sph("fabric", go.tie, s * 0.035, 0.8, 0.145, 0.034, [1, 0.6, 0.4], 10, { rz: s * 0.4 }); });
  if (go.buttons) rigid("chest", (b) => { for (let i = 0; i < 2; i++) b.sph("gloss", "#ffffff", 0, 0.8 - i * 0.055, 0.137, 0.011); });
  /* ---- lengan panjang & celana dasar (selalu ada) ---- */
  const sleeve = (s: number, m: THREE.Material, extra: number, name: string, end = 0.598, cuffM?: THREE.Material) => {
    const LR = s > 0 ? "L" : "R";
    const w: Weight = (_x, y) => { const c = 0.55 * sm(0.93, 0.99, y), f = 1 - sm(0.735, 0.815, y); return [["chest", c], ["arm" + LR, (1 - c) * (1 - f)], ["fore" + LR, f]]; };
    const prof = (t: number) => t < 0.1 ? mix(0.012, 0.056, Math.sin((t / 0.1) * 1.57)) : 0.056 + 0.02 * Math.sin(sm(0.35, 0.95, t) * 3.14) - 0.018 * sm(0.86, 1, t);
    sk(shell(18, 16, (u, t) => { const th = u * TAU, r = prof(t) * (1 + 0.05 * sm(0.5, 0.9, t) * Math.sin(7 * th)) + extra; return [s * 0.145 + Math.sin(th) * r, mix(1.0, end, t), Math.cos(th) * r]; }, true, 1.4, 1.6), m, w, name);
    if (cuffM) sk(shell(16, 3, (u, t) => { const th = u * TAU, r = 0.041 + extra + 0.004 * Math.sin(t * 3.14); return [s * 0.145 + Math.sin(th) * r, mix(end + 0.022, end - 0.008, t), Math.cos(th) * r]; }, true, 1, 0.2), cuffM, w, "cuff");
  };
  const fSl = fabric(go.top || go.sl ? "plain" : P, slC, B), fC = fabric("plain", go.trim === "gold" ? "#efcb7c" : tint(slC, B, 0.45), B);
  const pantsC = go.pants && !gp.b ? go.pants : go.sh === "tunic" ? B : tint(skirtC, "#ffffff", 0.45), fP = fabric(go.pp ? P : "plain", pantsC, go.pp ? B : pantsC), wide = go.sh === "tunic";
  for (const s of [1, -1]) {
    sleeve(s, fSl, 0, s > 0 ? "sleeve_L" : "sleeve_R", 0.598, fC);
    const LR = s > 0 ? "L" : "R", w: Weight = (_x, y) => { const h = sm(0.5, 0.6, y), k = 1 - sm(0.29, 0.39, y); return [["hips", h], ["thigh" + LR, (1 - h) * (1 - k)], ["shin" + LR, k]]; };
    const pr = (t: number) => (wide ? mix(0.082, 0.098, t) : mix(0.076, 0.052, t));
    sk(shell(18, 12, (u, t) => { const th = u * TAU, r = pr(t) * (1 + 0.04 * t * Math.sin(6 * th)); return [s * 0.082 + Math.sin(th) * r, mix(0.62, wide ? 0.035 : 0.07, t), Math.cos(th) * r]; }, true, 1.6, 2), fP, w, "pants_" + LR);
    if (go.stripe) sk(shell(3, 10, (u, t) => { const th = s * 1.57 + (u - 0.5) * 0.42, r = pr(t) + 0.005; return [s * 0.082 + Math.sin(th) * r, mix(0.6, 0.04, t), Math.cos(th) * r]; }, false), fabric("plain", "#ffffff", "#ffffff"), w, "stripe");
  }
  /* ---- luaran ---- */
  let outOff = 0; slot = "outer";
  if (o.outer) {
    const it = I(o.outer), a = o.outer.a || it.a, b = o.outer.b || it.b, st = it.style, m = fabric(o.outer.p || (st === "vest" ? "plaid" : "plain"), a, st === "vest" ? tint(a, b, 0.5) : b), mt = fabric("plain", b, b);
    const yb = ({ vest: 0.64, varsity: 0.6, cardigan: 0.52, blazer: 0.56, robe: 0.36, cape: 0.1 } as any)[st], gap = st === "cape" ? 1.25 : st === "vest" ? 0.18 : 0.42; outOff = 0.02;
    const off = (t: number) => (st === "cape" ? 0.02 + 0.075 * t : 0.018 + 0.012 * t);
    const w: Weight = st === "cape" ? (_x, y) => { const c = sm(0.4, 0.95, y); return [["chest", c], ["hips", 1 - c]]; } : bodyW;
    const P2 = (th: number, t: number, e = 0): [number, number, number] => { const y = mix(1.01, yb, t), r = S.R(y) + off(t) + e + (st === "cape" ? 0.03 * t * Math.sin(9 * th) : 0); return [Math.sin(th) * r, y, Math.cos(th) * r * S.zf(y)]; };
    sk(shell(48, 14, (u, t) => P2(mix(gap, TAU - gap, u), t), false, 4, 2), m, w, "outer");
    if (st !== "cape") sk(shell(48, 1, (u, t) => P2(mix(gap, TAU - gap, u), 0.93 + t * 0.075, 0.004), false), mt, w, "outer_hem");
    for (const s of [0, 1]) sk(shell(2, 14, (u, t) => P2((s ? TAU - gap : gap) + (u - 0.5) * 0.12, t, 0.004), false), mt, w, "outer_edge");
    if (st !== "cape" && st !== "vest") for (const s of [1, -1]) sleeve(s, st === "varsity" ? fabric("plain", tint(a, "#ffffff", 0.18), b) : m, 0.011, "outer_sleeve", 0.615, mt);
  }
  /* ---- hijab: penutup kepala + penutup dada (permanen) ---- */
  slot = "hijab"; const hp = o.hijab!, hi = I(hp), ho = hi.o, ha = hp.a || hi.a, hb = hp.b || hi.b, hm = fabric(hp.p || hi.p || "plain", ha, hb, 0.55);
  const a0 = (su: number) => (su > 0 ? mix(1.03, 0.93, su) : mix(1.03, 1.15, -su));
  const hood = (rx: number, ry: number, rz: number, da: number, v1: number, wr: number) => (u: number, t: number): [number, number, number] => {
    const q = u * TAU, su = Math.sin(q), v = Math.pow(t, 1.35) * v1, al = mix(a0(su) - da, Math.PI, v), k = mix(0.945, 1, sm(0, 0.07, v)) + 0.018 * Math.exp(-Math.pow((v - 0.05) / 0.035, 2)) + wr * Math.sin(q * 4 + v * 11) * sm(0.05, 0.3, v) * (1 - v);
    return [Math.sin(al) * Math.cos(q) * rx * k, HEAD_Y + Math.sin(al) * su * ry * k, Math.cos(al) * rz * k];
  };
  const hw: Weight = () => [["head", 1]];
  sk(shell(44, 18, hood(0.301, 0.295, 0.293, 0, 1, 0.006), true, 3, 3), hm, hw, "hijab_hood");
  sk(shell(40, 5, hood(0.289, 0.279, 0.272, 0.085, 0.16, 0), true, 2, 0.4), fabric("plain", hb, hb), hw, "hijab_inner");
  const long = o.outer ? 0.016 : 0;
  const drape = (u: number, t: number): [number, number, number] => {
    const th = u * TAU, c = Math.cos(th), fr = (1 + c) / 2, yT = mix(1.25, 1.032, sm(0.35, 0.95, fr)), dy = (yT - HEAD_Y) / 0.295, rr = Math.sqrt(1 - dy * dy) * 1.0;
    const yH = (fr > 0.5 ? mix(ho.side, ho.front, sm(0.5, 0.95, fr)) : mix(ho.side, ho.back, sm(0.5, 0.05, fr) || 1 - sm(0.05, 0.5, fr))) - ho.point * Math.pow(Math.max(0, c), 10);
    const gr = S.R(yH) + 0.045 + outOff + long, hx = Math.max(0.285, gr), hzF = Math.max(0.215 + outOff, gr * S.zf(yH)), hzB = Math.max(0.225 + outOff, gr * S.zf(yH));
    const bz = (p: number, q: number, r: number) => (1 - t) * (1 - t) * p + 2 * t * (1 - t) * q + t * t * r;
    const cz = c > 0 ? 0.2 + outOff : 0.175 + outOff, rx = bz(0.301 * rr, 0.215, hx), rz = bz(0.293 * rr, cz, c > 0 ? hzF : hzB);
    const f = 1 + t * t * 0.1 * (0.6 + Math.sin(ho.folds * th + 1.6 * Math.sin(2 * th) + t * 1.5)) + 0.03 * Math.sin(t * 3.14) * Math.sin(5 * th + t * 7);
    return [Math.sin(th) * rx * f, bz(yT, 1.0, yH), c * rz * f];
  };
  const dw: Weight = (x, y) => { const h = sm(1.0, 1.14, y), ar = 0.42 * sm(0.14, 0.27, Math.abs(x)) * (1 - h) * sm(0.55, 0.75, y), hip = (1 - sm(0.5, 0.72, y)) * 0.6; return [["head", h], [x > 0 ? "armL" : "armR", ar], ["hips", hip], ["chest", Math.max(0, 1 - h - ar - hip)]]; };
  sk(shell(72, 18, drape, true, 5, 2.4), hm, dw, "hijab_drape");
  sk(shell(72, 1, (u, t) => { const p = drape(u, 0.972 + t * 0.03); return [p[0] * 1.012, p[1], p[2] * 1.012]; }, true, 5, 0.1), fabric("plain", tint(ha, "#ffffff", 0.45), hb), dw, "hijab_edge");
  for (let i = 0; i < ho.wraps; i++) sk(shell(48, 10, (u, t) => {
    const th = u * TAU, f = t * TAU, c = Math.cos(th), r = 0.03 + 0.005 * Math.sin(f * 4 + th * 3) + 0.008 * Math.sin(th * 2 + i), x = 0.228 - i * 0.012, z = c > 0 ? 0.178 - i * 0.008 : 0.212, y = 1.0 + i * 0.03 + 0.032 * Math.cos(th + 0.9 - i * 1.8) - 0.012 * c;
    const R = 1 + (Math.sin(f) * r) / x; return [Math.sin(th) * x * R, y + Math.cos(f) * r * 1.25, c * z * (1 + (Math.sin(f) * r) / z)];
  }, true, 5, 0.5), hm, dw, "hijab_wrap");
  /* ---- sepatu + kaus kaki ---- */
  slot = "shoes"; const si = I(o.shoes!), sa = o.shoes!.a || si.a, sb = o.shoes!.b || si.b, ss = si.style;
  for (const s of [1, -1]) rigid(s > 0 ? "footL" : "footR", (b) => b.at(s * 0.082, 0, 0, s * 0.12, () => {
    b.sph("fabric", "#fffaf5", 0, 0.075, -0.005, 0.045, [1, 1.1, 1]);
    b.sph("gloss", ss === "sneaker" ? sb : tint(sa, "#5a3050", 0.35), 0, 0.012, 0.04, 0.1, [0.6, 0.14, 1.06]);
    const body = ss === "sandal" ? "#fffaf5" : sa;
    b.sph(ss === "bunny" ? "fabric" : "gloss", body, 0, 0.032, 0.045, 0.092, [0.6, 0.46, 1.03], 18);
    if (ss === "boots") { b.cyl("gloss", sa, 0, 0.03, -0.012, 0.054, 0.05, 0.12, 16); b.tor("fabric", sb, 0, 0.15, -0.012, 0.05, 0.012, { rx: 1.57 }); }
    if (ss === "flat") { for (const q of [-1, 1]) b.sph("gloss", sb, q * 0.019, 0.074, 0.075, 0.02, [1, 0.6, 0.6], 8, { rz: q * 0.4 }); b.sph("metal", "#f0c869", 0, 0.076, 0.08, 0.009); }
    if (ss === "mary") b.box("gloss", sa, 0, 0.066, 0.03, 0.1, 0.012, 0.022);
    if (ss === "sneaker") { for (let i = 0; i < 3; i++) b.box("fabric", "#ffffff", 0, 0.065 + i * 0.006, 0.075 - i * 0.022, 0.056, 0.01, 0.009, { r: 0 }); b.cyl("fabric", sa, 0, 0.05, -0.012, 0.05, 0.05, 0.05, 14); }
    if (ss === "bunny") { for (const q of [-1, 1]) b.sph("fabric", sa, q * 0.02, 0.095, 0.07, 0.034, [0.35, 1, 0.3], 8, { rz: -q * 0.2 }); b.sph("gloss", sb, 0, 0.062, 0.13, 0.01); }
    if (ss === "sandal") for (const z of [0.03, 0.09]) b.tor("gloss", sa, 0, 0.032, z, 0.052, 0.011, { s: [1.08, 0.9, 1.6] }, 16);
  }));
  /* ---- tas ---- */
  slot = "bag"; if (o.bag) {
    const it = I(o.bag), a = o.bag.a || it.a, b2 = o.bag.b || it.b, st = it.style;
    if (st === "back") rigid("chest", (b) => { const z = -0.29 - outOff; b.box("fabric", a, 0, 0.62, z, 0.27, 0.32, 0.13, { r: 0.05 }); b.box("fabric", tint(a, "#402030", 0.18), 0, 0.64, z - 0.075, 0.19, 0.14, 0.05, { r: 0.022 }); b.box("fabric", tint(a, "#ffffff", 0.12), 0, 0.84, z - 0.03, 0.275, 0.1, 0.12, { r: 0.045 }); b.box("metal", b2, 0, 0.75, z - 0.104, 0.03, 0.04, 0.012); b.tor("fabric", b2, 0, 0.95, z, 0.035, 0.009); for (const s of [-1, 1]) b.tube("fabric", tint(a, "#402030", 0.15), [[s * 0.11, 0.9, z + 0.05], [s * 0.15, 1.02, -0.1], [s * 0.15, 1.0, 0.13], [s * 0.18, 0.82, 0.2], [s * 0.2, 0.68, 0.06], [s * 0.13, 0.66, z + 0.05]], 0.014); });
    else {
      const x = go.sh === "ball" ? 0.31 : 0.27; rigid("hips", (b) => {
        b.at(x, 0, 0.06, 0.9, () => {
          b.box("fabric", a, 0, 0.45, 0, 0.2, 0.15, 0.075, { r: 0.032 }); b.box("fabric", tint(a, "#ffffff", 0.25), 0, 0.52, 0.012, 0.205, 0.085, 0.075, { r: 0.03 });
          if (st === "hand") { b.tor("metal", "#eec468", 0, 0.6, 0, 0.065, 0.007, {}, 20, 3.1416); if (it.id === "b_bintang") b.shape("metal", b2, starShape(0.03), 0.01, 0, 0.535, 0.056); else { for (const q of [-1, 1]) b.sph("gloss", b2, q * 0.027, 0.54, 0.056, 0.03, [1, 0.62, 0.4], 10, { rz: q * 0.3 }); b.sph("gloss", tint(b2, "#fff", 0.3), 0, 0.54, 0.066, 0.012); } }
          else b.box("metal", b2, 0, 0.52, 0.054, 0.034, 0.028, 0.008);
        });
        b.tube(st === "hand" ? "metal" : "fabric", st === "hand" ? "#f1d9a0" : tint(a, "#5a3040", 0.2), [[x - 0.03, 0.6, 0.12], [x * 0.55, 0.82, 0.215 + outOff], [-0.08, 0.97, 0.21 + outOff], [-0.17, 1.03, 0.02], [-0.05, 0.92, -0.23 - outOff], [x * 0.6, 0.74, -0.2 - outOff], [x, 0.6, -0.02]], 0.008, 40);
      });
    }
  }
  /* ---- kepala ---- */
  const flw = (b: Batch, x: number, y: number, z: number, r: number, c: string, m: string, ry = 0) => b.at(x, y, z, ry, () => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; b.sph("fabric", c, Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0, r * 0.5, [1, 1, 0.45], 8); } b.sph("gloss", m, 0, 0, r * 0.2, r * 0.3, [1, 1, 0.7], 8); });
  slot = "head"; if (o.head) {
    const it = I(o.head), a = o.head.a || it.a, c = o.head.b || it.b; rigid("head", (b) => {
      const st = it.style;
      if (st === "bow") b.at(0.215, 1.44, 0.13, 0.75, () => { for (const s of [-1, 1]) { b.sph("fabric", a, s * 0.066, 0.005, 0, 0.068, [1, 0.78, 0.42], 14, { rz: s * 0.35 }); b.sph("fabric", tint(a, "#7a2050", 0.18), s * 0.06, 0.005, 0.018, 0.034, [1, 0.7, 0.4], 10, { rz: s * 0.35 }); b.sph("fabric", a, s * 0.035, -0.07, -0.005, 0.05, [0.5, 1, 0.22], 10, { rz: s * 0.4 }); } b.sph("fabric", tint(a, "#ffffff", 0.35), 0, 0.005, 0.02, 0.026); });
      if (st === "beret") { b.sph("fabric", a, 0.035, 1.5, -0.035, 0.31, [1.04, 0.36, 1.02], 24, { rz: -0.16, rx: -0.1 }); b.cyl("fabric", c, 0.055, 1.6, -0.03, 0.008, 0.013, 0.05, 8); }
      if (st === "tiara") { const T = (an: number, y: number, r = 0.302): [number, number, number] => { const h = (y - HEAD_Y) / 0.3, q = Math.sqrt(Math.max(0, 1 - h * h)); return [Math.sin(an) * r * q, y, Math.cos(an) * r * q]; }; b.tube("metal", a, [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((q) => T(q, 1.475, 0.312)), 0.009); b.tube("metal", a, [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((q) => { const p = T(q, 1.475, 0.312); p[1] += 0.05 * Math.cos(q * 1.25) + 0.012 * Math.cos(q * 8); return p; }), 0.007, 40); for (let i = -3; i <= 3; i++) { const q = i * 0.33, p = T(q, 1.475, 0.314), h = 0.075 - Math.abs(i) * 0.013; b.geo("metal", a, new THREE.ConeGeometry(0.013, h, 6), p[0], p[1] + h / 2, p[2]); b.sph("gloss", i % 2 ? "#ffffff" : c, p[0], p[1] + h, p[2], i ? 0.011 : 0.016, [1, 1, 1], 8); b.sph("gloss", i % 2 ? c : "#ff9fc4", p[0] * 1.02, p[1], p[2] * 1.03, 0.011, [1, 1, 1], 8); } flw(b, 0.27, 1.4, 0.13, 0.05, tint(c, "#ffffff", 0.5), a, 1.1); }
      if (st === "cap") { b.geo("fabric", a, new THREE.SphereGeometry(0.318, 26, 12, 0, TAU, 0, 1.38), 0, HEAD_Y + 0.045, -0.01, { rx: -0.12 }); b.sph("fabric", c, 0, 1.425, 0.29, 0.2, [1.05, 0.09, 0.85], 20, { rx: 0.16 }); b.tor("fabric", c, 0, 1.372, -0.02, 0.305, 0.014, { rx: 1.45 }); b.sph("fabric", c, 0, 1.642, -0.04, 0.018); b.shape("gloss", "#f3cc6e", starShape(0.035), 0.01, 0, 1.51, 0.262, { rx: -0.42 }); }
      if (st === "sunhat") { b.lathe("fabric", a, [[0.0, 0.2], [0.13, 0.19], [0.22, 0.13], [0.27, 0.02], [0.3, 0.0], [0.42, -0.03], [0.53, -0.055], [0.535, -0.045], [0.42, -0.015], [0.3, 0.018]], 0, 1.415, -0.03, 40, { rx: -0.2, s: [1.08, 1.05, 1.08] }); b.tor("fabric", c, 0, 1.455, -0.035, 0.292, 0.022, { rx: 1.37, s: [1, 1, 1.4] }, 36); for (const s of [-1, 1]) b.sph("fabric", c, 0.29 + s * 0.02, 1.455 + s * 0.035, 0.1, 0.05, [0.5, 1, 0.5], 10, { rz: s * 0.5 }); }
      if (st === "flowerpin") { flw(b, 0.245, 1.4, 0.155, 0.045, a, c, 1.0); flw(b, 0.262, 1.335, 0.14, 0.03, tint(a, c, 0.35), "#fff", 1.05); b.sph("fabric", "#9db36c", 0.25, 1.45, 0.13, 0.03, [0.4, 1, 0.3], 8); }
      if (st === "crownflower") for (let i = 0; i < 12; i++) { const q = (i / 12) * TAU, r = 0.262; b.at(Math.sin(q) * r, 1.475, Math.cos(q) * r - 0.01, q, () => { flw(b, 0, 0, 0.012, i % 2 ? 0.05 : 0.038, i % 3 ? (i % 2 ? a : "#ffffff") : c, "#ffe08a"); b.sph("fabric", "#93b87c", 0.05, -0.012, 0, 0.026, [1, 0.45, 0.4], 6); }); }
      if (st === "cloudband") { b.tor("fabric", c, 0, HEAD_Y + 0.02, 0.05, 0.31, 0.013, {}, 30, 3.1416); for (const s of [-1, 1]) for (const [x, y, r] of [[0, 0, 0.05], [0.045, -0.01, 0.036], [-0.045, -0.012, 0.036], [0.012, 0.03, 0.034]]) b.sph("fabric", a, s * 0.17 + x, 1.575 + y, 0.05, r, [1, 1, 0.8], 10); }
    });
  }
  slot = "face"; if (o.face) { const it = I(o.face), a = o.face.a || it.a, c = o.face.b || it.b; rigid("head", (b) => { for (const s of [-1, 1]) { if (it.style === "heart") { b.shape("gloss", a, heartShape(0.06), 0.012, s * 0.1, 1.262, 0.262, { ry: s * 0.24 }); b.shape("glass", c, heartShape(0.045), 0.016, s * 0.1, 1.264, 0.264, { ry: s * 0.24 }); } else b.tor("metal", a, s * 0.099, 1.268, 0.262, 0.071, 0.0055, { ry: s * 0.26 }, 30); b.tube("metal", a, [[s * 0.165, 1.272, 0.24], [s * 0.215, 1.276, 0.19], [s * 0.245, 1.28, 0.12]], 0.005, 8); } b.tube("metal", a, [[-0.03, 1.275, 0.272], [0, 1.284, 0.276], [0.03, 1.275, 0.272]], 0.005, 8); }); }
  slot = "neck"; if (o.neck) { const it = I(o.neck), a = o.neck.a || it.a, c = o.neck.b || it.b; rigid("chest", (b) => { const k = outOff; if (it.style === "headphone") { b.tor("gloss", a, 0, 0.985, 0.03, 0.235, 0.017, { rx: -1.5 }, 30, 3.1416); for (const s of [-1, 1]) { b.cyl("gloss", a, s * 0.125, 0.86, 0.255 + k, 0.056, 0.056, 0.05, 18, { rx: 1.4, rz: s * -0.3 }); b.cyl("fabric", c, s * 0.12, 0.862, 0.232 + k, 0.046, 0.046, 0.05, 16, { rx: 1.4, rz: s * -0.3 }); b.tube("gloss", a, [[s * 0.234, 0.975, 0.04], [s * 0.2, 0.93, 0.19], [s * 0.135, 0.9, 0.26 + k]], 0.014, 10); } } else { b.tube("fabric", c, [[-0.13, 1.0, 0.17], [-0.07, 0.88, 0.245 + k], [0, 0.8, 0.258 + k], [0.07, 0.88, 0.245 + k], [0.13, 1.0, 0.17]], 0.012); b.cyl("metal", a, 0, 0.74, 0.268 + k, 0.042, 0.042, 0.014, 20, { rx: 1.57 }); b.shape("gloss", "#fff3cc", starShape(0.022), 0.008, 0, 0.747, 0.28 + k); } }); }
  slot = "brooch"; if (o.brooch) { const it = I(o.brooch), a = o.brooch.a || it.a, c = o.brooch.b || it.b, k = outOff; rigid("chest", (b) => b.at(0.085, 0.95, 0.212 + k, 0.35, () => { if (it.style === "pearl") { for (let i = 0; i < 6; i++) b.sph("gloss", a, Math.cos(i * 1.047) * 0.024, Math.sin(i * 1.047) * 0.024, 0, 0.0115, [1, 1, 1], 8); b.sph("metal", c, 0, 0, 0.006, 0.014); } if (it.style === "butterfly") { for (const s of [-1, 1]) { b.sph("gloss", a, s * 0.026, 0.014, 0, 0.028, [1, 0.8, 0.25], 10, { rz: s * 0.6 }); b.sph("gloss", c, s * 0.02, -0.017, 0, 0.02, [1, 0.8, 0.25], 10, { rz: -s * 0.6 }); } b.sph("metal", "#f0c869", 0, 0, 0.005, 0.02, [0.3, 1, 0.4], 8); } if (it.style === "moon") { b.tor("metal", a, 0, 0, 0, 0.027, 0.009, { rz: 0.9 }, 20, 4.4); b.shape("metal", a, starShape(0.017), 0.006, 0.01, 0.004, 0.004); } if (it.style === "rose") { flw(b, 0, 0, 0, 0.034, a, tint(a, "#ffffff", 0.4)); for (const s of [-1, 1]) b.sph("fabric", c, s * 0.038, -0.018, -0.004, 0.02, [1, 0.5, 0.4], 8, { rz: s * 0.5 }); } })); }
  slot = "hand"; if (o.hand) {
    const it = I(o.hand), a = o.hand.a || it.a, c = o.hand.b || it.b, st = it.style; rigid("handR", (b) => b.at(-0.145, 0.53, 0.03, 0, () => {
      if (st === "book") { b.box("fabric", a, 0.0, -0.09, 0.03, 0.04, 0.2, 0.15, { r: 0.008 }); b.box("matte", "#fff8ea", 0.0, -0.082, 0.035, 0.03, 0.184, 0.147, { r: 0 }); b.shape("metal", c, starShape(0.03), 0.004, -0.022, 0.01, 0.03, { ry: 1.57 }); }
      if (st === "camera") b.geo("fabric", "#4d4658", new THREE.TorusGeometry(0.05, 0.005, 5, 16), 0.06, 0.05, 0, { ry: 1.57 }).m.multiply(new THREE.Matrix4().makeRotationX(1.57)); if (st === "camera") { b.box("gloss", a, 0, -0.05, 0.03, 0.15, 0.095, 0.05, { r: 0.016 }); b.box("gloss", c, 0, -0.035, 0.031, 0.153, 0.05, 0.05, { r: 0.012 }); b.cyl("gloss", "#33303c", 0, -0.035, 0.07, 0.036, 0.036, 0.045, 20, { rx: 1.57 }); b.sph("gloss", "#7d94c9", 0, -0.012, 0.09, 0.026, [1, 1, 0.4]); b.box("gloss", a, 0, 0.04, 0.03, 0.05, 0.022, 0.04, { r: 0.008 }); b.cyl("gloss", "#ff7f9f", 0.052, 0.044, 0.03, 0.01, 0.01, 0.012, 10); }
      if (st === "palette") { b.cyl("wood", a, 0, -0.03, 0.06, 0.13, 0.13, 0.014, 28, { s: [1.15, 1, 0.88] }); const C = ["#f0607c", "#ffc94f", "#74c98f", "#6fa8ec", "#a67fe0", "#ffffff"]; C.forEach((k, i) => { const q = i * 0.8 + 0.3; b.sph("gloss", k, Math.cos(q) * 0.095, -0.034, 0.06 + Math.sin(q) * 0.072, 0.022, [1, 0.5, 1], 8); }); }
      if (st === "bouquet") { b.geo("fabric", "#fff1f6", new THREE.ConeGeometry(0.075, 0.18, 14, 1, true), 0, 0.02, 0.04, { rx: 3.1416 }); for (let i = 0; i < 8; i++) { const q = i * 2.4, r = 0.02 * Math.sqrt(i) + 0.005; flw(b, Math.cos(q) * r * 1.2, 0.125 + (8 - i) * 0.004, 0.04 + Math.sin(q) * r * 1.2, 0.034, [a, "#ffffff", c, "#cbb2f5"][i % 4], "#ffdf7e"); } }
    }));
  }
  return out;
}
