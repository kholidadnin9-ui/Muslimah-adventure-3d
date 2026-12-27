/** Langit, cahaya, vegetasi instanced, air, dan partikel. */
import * as THREE from "three";
import { card, rng, shared, canvasTex } from "../core/AssetManager";
import { Batch } from "./Kit";
const wind = (m: THREE.Material, amt: number, h: string) => {
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = shared.uTime; s.vertexShader = "uniform float uTime;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      { vec3 ip = instanceMatrix[3].xyz; float w = sin(uTime*1.4 + ip.x*.7 + ip.z*.9 + position.y*1.7)*${amt.toFixed(3)}*${h}; transformed.x += w; transformed.z += w*.6; }`);
    s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n#ifdef USE_MAP\n diffuseColor.rgb /= max(sampledDiffuseColor.a, 0.05);\n#endif");
  }; m.customProgramCacheKey = () => "wind" + amt + h; return m;
};
const lm = (map: string, amt: number, h: string, vc = false) => wind(new THREE.MeshLambertMaterial({ map: card(map), alphaTest: 0.45, side: THREE.DoubleSide, vertexColors: vc }), amt, h);
let leafM: THREE.Material, blossomM: THREE.Material, tuftM: THREE.Material, flowM: THREE.Material;
const PETAL = new THREE.CircleGeometry(0.041, 7).rotateX(-Math.PI / 2);
const mats = () => { leafM ||= lm("leaf", 0.05, "1.0"); blossomM ||= lm("blossom", 0.05, "1.0"); tuftM ||= lm("tuft", 0.12, "position.y"); flowM ||= wind(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.16, "position.y"); };
/** Mahkota pohon dari kartu daun dengan normal bola */
function crown(blobs: number[][], n: number, size: number, seed: number) {
  const r = rng(seed), p: number[] = [], nn: number[] = [], uv: number[] = [], c: number[] = [], ix: number[] = []; const tot = blobs.reduce((a, b) => a + b[3] * b[3], 0), q = new THREE.Quaternion(), v = new THREE.Vector3(), d = new THREE.Vector3(), e = new THREE.Euler();
  let k = 0; for (const [bx, by, bz, br] of blobs) for (let i = 0; i < (n * br * br) / tot; i++) {
    d.set(r() * 2 - 1, r() * 1.7 - 0.7, r() * 2 - 1).normalize(); const cx = bx + d.x * br * (0.72 + r() * 0.3), cy = by + d.y * br * 0.85, cz = bz + d.z * br * (0.72 + r() * 0.3), s = size * (0.7 + r() * 0.6); q.setFromEuler(e.set(r() * 3, r() * 6, r() * 3));
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(x * s, y * s, 0).applyQuaternion(q); p.push(cx + v.x, cy + v.y, cz + v.z); nn.push(d.x, d.y * 0.9 + 0.35, d.z); uv.push((x + 1) / 2, (y + 1) / 2); const l = 0.8 + 0.2 * (d.y * 0.5 + 0.5) + r() * 0.06; c.push(l, l, l); }
    ix.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
export type TreeKind = "oak" | "blossom" | "cypress" | "bush" | "palm";
type Inst = { x: number; y: number; z: number; s: number; ry: number; c: string };
export class Flora {
  t: Record<string, Inst[]> = {}; r = rng(77);
  add(k: string, x: number, z: number, s = 1, c = "", y = 0) { (this.t[k] ||= []).push({ x, y, z, s, ry: this.r() * 6.28, c }); }
  flowers(x: number, z: number, w: number, d: number, n: number, cols: string[]) { for (let i = 0; i < n; i++) this.add("flower", x + (this.r() - 0.5) * w, z + (this.r() - 0.5) * d, 0.7 + this.r() * 0.6, cols[Math.floor(this.r() * cols.length)]); }
  build(b: Batch, low: boolean) {
    mats(); const G = new THREE.Group(), n = low ? 0.55 : 1;
    const mk = (g: THREE.BufferGeometry, m: THREE.Material, L: Inst[], sh = true) => { const im = new THREE.InstancedMesh(g, m, L.length), o = new THREE.Object3D(), c = new THREE.Color(); L.forEach((i, k) => { o.position.set(i.x, i.y, i.z); o.rotation.y = i.ry; o.scale.setScalar(i.s); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k, c.set(i.c || "#ffffff")); }); im.castShadow = sh; im.receiveShadow = !sh; im.computeBoundingSphere(); G.add(im); };
    const T = this.t;
    if (T.oak) { mk(crown([[0, 2.5, 0, 0.95], [0.7, 2.2, 0.2, 0.7], [-0.65, 2.25, 0.25, 0.7], [0.1, 2.3, -0.7, 0.7], [0.1, 3.15, 0, 0.7]], 190 * n, 0.42 / Math.sqrt(n), 5), leafM, T.oak); }
    if (T.blossom) mk(crown([[0, 2.45, 0, 0.9], [0.85, 2.25, 0.1, 0.68], [-0.8, 2.3, 0.2, 0.72], [0.1, 2.35, -0.75, 0.7], [0.15, 2.4, 0.75, 0.62], [0, 3.05, 0, 0.66]], 210 * n, 0.4 / Math.sqrt(n), 6), blossomM, T.blossom);
    if (T.cypress) mk(crown([[0, 0.7, 0, 0.5], [0, 1.4, 0, 0.44], [0, 2.1, 0, 0.35], [0, 2.7, 0, 0.23], [0, 3.1, 0, 0.12]], 130 * n, 0.28 / Math.sqrt(n), 8), leafM, T.cypress);
    if (T.bush) mk(crown([[0, 0.35, 0, 0.45], [0.35, 0.28, 0.1, 0.33], [-0.35, 0.3, -0.05, 0.35]], 70 * n, 0.25 / Math.sqrt(n), 9), leafM, T.bush);
    if (T.tuft) { const p = [], u = [], nn = [], ix = []; for (let i = 0; i < 2; i++) { const a = i * 1.57, c = Math.cos(a) * 0.2, s = Math.sin(a) * 0.2; p.push(-c, 0, -s, c, 0, s, c, 0.27, s, -c, 0.27, -s); u.push(0, 0, 1, 0, 1, 1, 0, 1); for (let j = 0; j < 4; j++) nn.push(0, 1, 0); const k = i * 4; ix.push(k, k + 1, k + 2, k, k + 2, k + 3); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nn, 3)); g.setIndex(ix); mk(g, tuftM, T.tuft, false); }
    if (T.flower) { const q = new Batch(); for (let i = 0; i < 3; i++) { const a = i * 2.1, x = Math.cos(a) * 0.09, z = Math.sin(a) * 0.09, h = 0.24 + i * 0.05; q.cyl("matte", "#7fb765", x * 0.8, 0, z * 0.8, 0.008, 0.01, h, 4); for (let k = 0; k < 5; k++) q.geo("matte", "#ffffff", PETAL, x + Math.cos(k * 1.2566) * 0.045, h + 0.008, z + Math.sin(k * 1.2566) * 0.045, { ry: -k * 1.2566, rz: 0.35 }); q.sph("matte", "#ffe38c", x, h + 0.012, z, 0.025, [1, 0.7, 1], 5); q.geo("matte", "#8cc26f", PETAL, x * 1.8, 0.08, z * 1.8, { ry: i * 2.1, rz: 0.5, s: [1.7, 1, 0.9] }); } const g = (q.build().children[0] as THREE.Mesh).geometry; mk(g, flowM, T.flower, false); }
    for (const i of [...(T.oak || []), ...(T.blossom || [])]) b.at(i.x, i.y, i.z, i.ry, () => { b.tube("wood", "#b98a74", [[0, -0.05, 0], [0.04, 0.8, 0.02], [-0.03, 1.5, 0], [0, 2.3, 0]], 0.115, 6); b.tube("wood", "#b98a74", [[0, 1.2, 0], [0.35, 1.7, 0.1], [0.6, 2.1, 0.15]], 0.06, 4); b.tube("wood", "#b98a74", [[0, 1.35, 0], [-0.3, 1.8, 0.05], [-0.55, 2.2, 0.2]], 0.055, 4); b.cyl("wood", "#b98a74", 0, 0, 0, 0.12, 0.23, 0.3, 8); }, i.s);
    for (const i of T.palm || []) b.at(i.x, i.y, i.z, i.ry, () => { b.tube("wood", "#cfa178", [[0, 0, 0], [0.15, 1.1, 0], [0.45, 2.3, 0], [0.95, 3.4, 0]], 0.12, 12); for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283, g = new THREE.PlaneGeometry(1.9, 0.5, 8, 2), P = g.attributes.position; for (let j = 0; j < P.count; j++) { const x = P.getX(j) + 0.95, w = P.getY(j) * Math.sin(Math.min(1, x / 1.9 + 0.08) * 3.05); P.setXYZ(j, x, 0.35 * Math.sin(x * 1.3) - x * x * 0.3 - Math.abs(w) * 0.5, w); } g.computeVertexNormals(); const G2 = g.clone(); const I2 = Array.from(G2.index!.array); for (let q = 0; q < I2.length; q += 3) [I2[q], I2[q + 1]] = [I2[q + 1], I2[q]]; G2.setIndex(I2); G2.computeVertexNormals(); for (const h of [g, G2]) b.geo("matte", k % 2 ? "#7cc28a" : "#95d196", h, 0.95, 3.4, 0, { ry: a }); } for (let k = 0; k < 3; k++) b.sph("wood", "#a9765a", 0.95 + Math.cos(k * 2.1) * 0.13, 3.28, Math.sin(k * 2.1) * 0.13, 0.11); }, i.s);
    return G;
  }
}
/* ---- langit ---- */
export type Tod = "day" | "evening";
export const SKY = { day: ["#7fc4f2", "#cfe8fb", "#ffe9f3", "#dff0f6"], evening: ["#8f83d6", "#f5a9bd", "#ffd9a0", "#f7cdbf"] };
export function makeSky(tod: Tod, interior: boolean) {
  const G = new THREE.Group(); const c = interior ? (tod === "day" ? ["#e9d8fb", "#fbe6f3", "#fff3ec", "#fbe6f3"] : ["#a493dc", "#eab6d3", "#ffdfc4", "#eab6d3"]) : SKY[tod];
  const m = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(c[0]) }, b: { value: new THREE.Color(c[1]) }, c: { value: new THREE.Color(c[2]) }, s: { value: new THREE.Vector3(0.35, tod === "day" ? 0.55 : 0.12, -0.75).normalize() } }, vertexShader: "varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec3 v; uniform vec3 a,b,c,s; void main(){ float h=v.y; vec3 q=mix(c,b,smoothstep(-.02,.22,h)); q=mix(q,a,smoothstep(.15,.75,h)); float d=max(0.,dot(normalize(v),s)); q+=vec3(1.,.86,.62)*(pow(d,420.)*1.2+pow(d,14.)*.16); gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n }" }));
  (m.material as any).userData.own = true; m.renderOrder = -10; G.add(m);
  if (!interior) { const cm = new THREE.SpriteMaterial({ map: card("cloud", 512, 256), transparent: true, opacity: 0.9, depthWrite: false, fog: false, color: tod === "day" ? "#ffffff" : "#ffd9dc" }); cm.userData.own = true; const r = rng(5); for (let i = 0; i < 13; i++) { const s = new THREE.Sprite(cm), a = (i / 13) * 6.28 + r() * 0.3, q = 28 + r() * 26; s.position.set(Math.sin(a) * 120, 24 + r() * 34, Math.cos(a) * 120); s.scale.set(q * 1.5, q * 0.72, 1); s.renderOrder = -9; G.add(s); } G.userData.spin = 0.0025; }
  return { G, fog: new THREE.Color(c[3]) };
}
/* ---- air ---- */
export function water(w: number, d: number, deep: string, light: string, round = false, amp = 0.05) {
  const g = round ? new THREE.CircleGeometry(w / 2, 48) : new THREE.PlaneGeometry(w, d, 40, 40); g.rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { uTime: shared.uTime, a: { value: new THREE.Color(deep) }, b: { value: new THREE.Color(light) } }, vertexShader: `uniform float uTime; varying vec3 w; varying vec3 vv; void main(){ vec4 p = modelMatrix*vec4(position,1.); p.y += (sin(p.x*.6+uTime*1.1)+sin(p.z*.8+uTime*.9))*${amp.toFixed(3)}; w=p.xyz; vv = cameraPosition-p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `uniform float uTime; uniform vec3 a,b; varying vec3 w; varying vec3 vv; float c(vec2 p){ float t=uTime*.7; vec2 i=p; float s=1.; for(int n=0;n<3;n++){ i = p + vec2(cos(t-i.x)+sin(t+i.y), sin(t-i.y)+cos(t+i.x)); s += 1./length(vec2(p.x/(sin(i.x+t)/.012), p.y/(cos(i.y+t)/.012))); } return clamp(pow(abs(1.17-pow(s/3.,1.4)),6.),0.,1.); }
    void main(){ vec2 q = mod(w.xz*.9,6.2832)-250.; float k=c(q); float f=pow(1.-max(0.,normalize(vv).y),2.5); vec3 col=mix(a,b,.25+f*.6)+k*.35; float g=step(.992,fract(sin(dot(floor(w.xz*7.+uTime*.6),vec2(12.9,78.2)))*43758.5)); col+=g*.5*f; gl_FragColor=vec4(col,.9);\n#include <colorspace_fragment>\n }` });
  m.userData.own = true; return new THREE.Mesh(g, m);
}
/* ---- partikel ---- */
export class Particles {
  pts: THREE.Points; private life: number[] = []; private vel: number[] = []; private i = 0; private grav: number[] = [];
  constructor(public n: number, map: string, size: number) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(-999), 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ map: card(map, 64), size, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true })); this.pts.frustumCulled = false; for (let k = 0; k < n; k++) { this.life.push(0); this.grav.push(0); this.vel.push(0, 0, 0); }
  }
  emit(p: THREE.Vector3, n: number, cols: string[], sp = 1.2, up = 1.2, spread = 0.3, grav = -1.5, life = 1.1) {
    const P = this.pts.geometry.attributes.position as any, C = this.pts.geometry.attributes.color as any, c = new THREE.Color();
    for (let k = 0; k < n; k++) { const i = (this.i = (this.i + 1) % this.n), a = Math.random() * 6.28; P.setXYZ(i, p.x + Math.cos(a) * spread * Math.random(), p.y + (Math.random() - 0.5) * spread * 2, p.z + Math.sin(a) * spread * Math.random()); this.vel[i * 3] = Math.cos(a) * sp * Math.random(); this.vel[i * 3 + 1] = up * (0.4 + Math.random()); this.vel[i * 3 + 2] = Math.sin(a) * sp * Math.random(); this.life[i] = life * (0.6 + Math.random() * 0.6); this.grav[i] = grav; c.set(cols[k % cols.length]); C.setXYZ(i, c.r, c.g, c.b); } C.needsUpdate = true;
  }
  update(dt: number) { const P = this.pts.geometry.attributes.position as any; for (let i = 0; i < this.n; i++) if (this.life[i] > 0) { this.life[i] -= dt; if (this.life[i] <= 0) { P.setXYZ(i, 0, -999, 0); continue; } this.vel[i * 3 + 1] += this.grav[i] * dt; P.setXYZ(i, P.getX(i) + this.vel[i * 3] * dt, P.getY(i) + this.vel[i * 3 + 1] * dt, P.getZ(i) + this.vel[i * 3 + 2] * dt); } P.needsUpdate = true; }
}
/** Permukaan tanah dengan jalur batu yang dilukis (peta tunggal, 1 draw call) */
export function groundMap(size: number, base: string, paint: (c: CanvasRenderingContext2D, S: (v: number) => number, k: number) => void, res = 1024) {
  const k = res / size, t = canvasTex(res, res, (c) => { c.fillStyle = base; c.fillRect(0, 0, res, res); const r = rng(31); for (let i = 0; i < 260; i++) { c.fillStyle = r() > 0.5 ? "rgba(255,255,235,.13)" : "rgba(215,150,100,.05)"; c.beginPath(); c.arc(r() * res, r() * res, 14 + r() * 50, 0, 7); c.fill(); } paint(c, (v) => (v + size / 2) * k, k); for (let i = 0; i < 9000; i++) { c.fillStyle = r() > 0.5 ? "rgba(255,255,230,.10)" : "rgba(70,90,80,.06)"; c.fillRect(r() * res, r() * res, 2, 2); } }, false);
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); m.userData.own = m.userData.ownMap = true; t.anisotropy = 8;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), m); p.receiveShadow = true; return p;
}
