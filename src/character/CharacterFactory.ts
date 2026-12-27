/** Membangun karakter 3D: skeleton 14 tulang, tubuh dasar, wajah, dan slot busana modular. */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rim, disposeTree, card } from "../core/AssetManager";
import { charDef, type Outfit, validateOutfit } from "../data/items";
import { faceTex, type Face } from "./FaceTextures";
import { buildOutfit } from "./ClothingManager";
export const BONES: [string, string | null, [number, number, number]][] = [
  ["hips", null, [0, 0.62, 0]], ["chest", "hips", [0, 0.8, 0]], ["head", "chest", [0, 1.05, 0]],
  ["armL", "chest", [0.145, 0.965, 0]], ["foreL", "armL", [0.145, 0.775, 0]], ["handL", "foreL", [0.145, 0.6, 0]],
  ["armR", "chest", [-0.145, 0.965, 0]], ["foreR", "armR", [-0.145, 0.775, 0]], ["handR", "foreR", [-0.145, 0.6, 0]],
  ["thighL", "hips", [0.082, 0.6, 0]], ["shinL", "thighL", [0.082, 0.34, 0]], ["footL", "shinL", [0.082, 0.075, 0]],
  ["thighR", "hips", [-0.082, 0.6, 0]], ["shinR", "thighR", [-0.082, 0.34, 0]],
];
BONES.push(["footR", "shinR", [-0.082, 0.075, 0]]);
export const BI: Record<string, number> = Object.fromEntries(BONES.map((b, i) => [b[0], i]));
export const HEAD_Y = 1.275, HR = 0.265;
export type Weight = (x: number, y: number, z: number) => [string, number][];
export const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Permukaan parametrik; u keliling, t memanjang */
export function shell(nu: number, nt: number, f: (u: number, t: number) => [number, number, number], closed = true, ru = 3, rt = 3) {
  const p: number[] = [], uv: number[] = [], ix: number[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nt; j++) { p.push(...f(i / nu, j / nt)); uv.push((i / nu) * ru, (1 - j / nt) * rt); }
  const w = nt + 1;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nt; j++) { const a = i * w + j, b = a + 1, c = a + w, d = c + 1; ix.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  if (closed) { const n = g.attributes.normal; for (let j = 0; j <= nt; j++) { const a = j, b = nu * w + j, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
  return g;
}
export function skinGeo(g: THREE.BufferGeometry, w: Weight) {
  const P = g.attributes.position, si: number[] = [], sw: number[] = [];
  for (let i = 0; i < P.count; i++) {
    const l = w(P.getX(i), P.getY(i), P.getZ(i)).filter((q) => q[1] > 0.001).sort((a, b) => b[1] - a[1]).slice(0, 4); const T = l.reduce((a, b) => a + b[1], 0);
    for (let k = 0; k < 4; k++) { si.push(l[k] ? BI[l[k][0]] : 0); sw.push(l[k] ? l[k][1] / T : 0); }
  }
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4)); return g;
}
function headPoint(x: number, y: number, z: number): [number, number, number] {
  const ny = y / HR; let sx = 1.04;
  if (ny < 0) sx += 0.05 * Math.sin(Math.min(1, -ny * 1.6) * 3.14) - 0.16 * ny * ny; // pipi berisi, dagu mengecil
  return [x * sx, y * (ny < 0 ? 0.94 : 1), z * (z > 0 ? 0.95 : 1) + (ny < 0 && z > 0 ? 0.012 * -ny : 0)];
}
const S = (g: THREE.BufferGeometry) => { g.userData.shared = true; return g; };
let headG: THREE.BufferGeometry, faceG: THREE.BufferGeometry, handG: THREE.BufferGeometry, blobG: THREE.PlaneGeometry;
function geos() {
  if (headG) return;
  headG = S(new THREE.SphereGeometry(HR, 32, 24)); let P = headG.attributes.position;
  for (let i = 0; i < P.count; i++) P.setXYZ(i, ...headPoint(P.getX(i), P.getY(i), P.getZ(i))); headG.computeVertexNormals();
  const p: number[] = [], uv: number[] = [], ix: number[] = [], n = 28;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
    const a = (i / n - 0.5) * 2.3, b = 1.0 - (j / n) * 2.15; const x = Math.sin(a) * Math.cos(b) * HR, y = Math.sin(b) * HR, z = Math.cos(a) * Math.cos(b) * HR;
    const q = headPoint(x, y, z); p.push(q[0] * 1.004, q[1] * 1.004, q[2] * 1.006); uv.push(q[0] / 0.5 + 0.5, q[1] / 0.5 + 0.5);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
  faceG = S(new THREE.BufferGeometry()); faceG.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); faceG.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); faceG.setIndex(ix); faceG.computeVertexNormals();
  const parts: THREE.BufferGeometry[] = []; const palm = new THREE.SphereGeometry(0.034, 12, 10); palm.scale(0.72, 1.08, 1); palm.translate(0, -0.034, 0); parts.push(palm);
  for (let i = 0; i < 4; i++) { const c = new THREE.CapsuleGeometry(0.0095, 0.022, 3, 7); c.rotateX((i - 1.5) * -0.1); c.translate(0, -0.074 + Math.abs(i - 1.3) * 0.004, (i - 1.5) * 0.0165); parts.push(c); }
  const th = new THREE.CapsuleGeometry(0.0105, 0.02, 3, 7); th.rotateX(-0.75); th.translate(0, -0.036, 0.038); parts.push(th);
  handG = S(mergeGeometries(parts)); blobG = S(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2)) as any;
}
export class Avatar {
  group = new THREE.Group(); model = new THREE.Group(); b: Record<string, THREE.Bone> = {}; skeleton: THREE.Skeleton; clothes: THREE.Object3D[] = []; outfit: Outfit = {}; face: Face = "smile";
  private faceMat: THREE.MeshStandardMaterial; private skinMat: THREE.MeshStandardMaterial; scale: number;
  constructor(public charId: string, outfit?: Outfit, blob = false) {
    geos(); const d = charDef(charId); this.scale = d.scale || 1;
    const list: THREE.Bone[] = []; const wp: Record<string, number[]> = {};
    for (const [n, par, p] of BONES) { const bn = new THREE.Bone(); bn.name = n; const q = par ? wp[par] : [0, 0, 0]; bn.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); bn.userData.rest = bn.position.clone(); wp[n] = p; this.b[n] = bn; list.push(bn); if (par) this.b[par].add(bn); }
    this.model.add(this.b.hips); this.group.add(this.model); this.group.updateMatrixWorld(true); this.skeleton = new THREE.Skeleton(list);
    this.skinMat = rim(new THREE.MeshStandardMaterial({ color: d.skin, roughness: 0.62, emissive: d.skin, emissiveIntensity: 0.07 }), 0.35); this.skinMat.userData.own = true;
    const head = new THREE.Mesh(headG, this.skinMat); head.name = "head_mesh"; head.position.y = HEAD_Y - 1.05; head.castShadow = true;
    this.faceMat = new THREE.MeshStandardMaterial({ map: faceTex("smile"), transparent: true, depthWrite: false, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }); this.faceMat.userData.own = true;
    const face = new THREE.Mesh(faceG, this.faceMat); face.name = "face"; face.position.copy(head.position); face.renderOrder = 1; this.b.head.add(head, face);
    for (const s of ["L", "R"]) { const h = new THREE.Mesh(handG, this.skinMat); h.name = "hand_" + s; h.position.y = 0.012; h.castShadow = true; this.b["hand" + s].add(h); }
    if (blob) { const m = new THREE.Mesh(blobG, new THREE.MeshBasicMaterial({ map: card("blob", 128), transparent: true, depthWrite: false })); m.material.userData.own = true; m.position.y = 0.012; this.group.add(m); }
    this.group.scale.setScalar(this.scale); this.setOutfit(outfit || d.outfit);
  }
  setFace(f: Face) { if (f !== this.face) { this.face = f; this.faceMat.map = faceTex(f); } }
  /** Bangun busana baru lebih dulu, lalu tukar secara atomik: karakter tidak pernah tampil tanpa pakaian. */
  setOutfit(o: Outfit) {
    const v = validateOutfit(o); let next: THREE.Object3D[];
    next = buildOutfit(this, v.outfit); const old = this.clothes; this.clothes = next; this.outfit = v.outfit;
    const names = new Set(next.map((n) => n.name)); for (const need of ["hijab_hood", "hijab_drape", "gown_top", "gown_skirt", "pants_L", "pants_R", "sleeve_L", "sleeve_R"]) if (!names.has(need)) v.issues.push("Mesh wajib hilang: " + need);
    for (const c of old) { c.removeFromParent(); disposeTree(c); } return v;
  }
  attach(bone: string, o: THREE.Object3D, x: number, y: number, z: number) { const r = BONES[BI[bone]][2]; o.position.set(x - r[0], y - r[1], z - r[2]); this.b[bone].add(o); }
  skinned(g: THREE.BufferGeometry, m: THREE.Material, w: Weight, name: string) { const s = new THREE.SkinnedMesh(skinGeo(g, w), m); s.name = name; s.bind(this.skeleton, new THREE.Matrix4()); s.frustumCulled = false; s.castShadow = s.receiveShadow = true; s.userData.keepSkel = true; this.model.add(s); return s; }
  dispose() { this.group.removeFromParent(); disposeTree(this.group); this.skeleton.dispose(); }
}
