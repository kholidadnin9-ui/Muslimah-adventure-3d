/** Tekstur & material prosedural: seluruh aset dibuat lokal saat runtime, tanpa URL eksternal. */
import * as THREE from "three";

export const shared = { uTime: { value: 0 } };
export type MatKey =
  | "matte" | "wood" | "stone" | "tile" | "fabric" | "plaster" | "gloss" | "metal" | "glass" | "glow" | "grass" | "sand" | "brick" | "roof" | `cl:${string}`;

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Ctx = CanvasRenderingContext2D;
export function makeCanvas(w: number, h: number, draw: (c: Ctx, w: number, h: number) => void) {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  draw(cv.getContext("2d", { willReadFrequently: false })!, w, h);
  return cv;
}
export function canvasTex(w: number, h: number, draw: (c: Ctx, w: number, h: number) => void, repeat = true) {
  const t = new THREE.CanvasTexture(makeCanvas(w, h, draw));
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

const g = (v: number) => `rgb(${v},${v},${v})`;
function noise(c: Ctx, w: number, h: number, n: number, a: number, size: number, seed = 3) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    c.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(90,60,110,${a})`;
    const s = size * (0.4 + r());
    c.beginPath(); c.arc(r() * w, r() * h, s, 0, 7); c.fill();
  }
}

const TEX: Record<string, () => THREE.Texture> = {
  matte: () => canvasTex(64, 64, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 64, 64); }),
  wood: () => canvasTex(512, 512, (c, w, h) => {
    const r = rng(8);
    for (let i = 0; i < 4; i++) {
      const y = (i * h) / 4;
      c.fillStyle = g(228 + Math.floor(r() * 26)); c.fillRect(0, y, w, h / 4);
      c.lineWidth = 1.6;
      for (let k = 0; k < 11; k++) {
        c.strokeStyle = `rgba(110,60,40,${0.06 + r() * 0.12})`;
        const yy = y + r() * (h / 4), am = 2 + r() * 5;
        c.beginPath();
        for (let x = 0; x <= w; x += 16) c.lineTo(x, yy + Math.sin((x / w) * Math.PI * 2 + k) * am);
        c.stroke();
      }
      c.fillStyle = "rgba(90,45,40,.4)"; c.fillRect(0, y, w, 3);
      const jx = (i * 0.37 + 0.1) * w % w;
      c.fillRect(jx, y, 3, h / 4);
    }
  }),
  stone: () => canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = g(196); c.fillRect(0, 0, w, h);
    const r = rng(5); const n = 6, s = w / n;
    for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) {
      const x = i * s + (j % 2 ? s / 2 : 0), y = j * s;
      c.fillStyle = g(226 + Math.floor(r() * 29));
      for (const ox of [0, w]) { c.beginPath(); c.roundRect(x + ox + 3, y + 3, s - 6, s - 6, 16); c.fill(); }
    }
    noise(c, w, h, 500, 0.05, 5);
  }),
  brick: () => canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = g(255); c.fillRect(0, 0, w, h); const r = rng(7);
    for (let j = 0; j < 6; j++) for (let i = -1; i < 3; i++) {
      c.fillStyle = g(228 + Math.floor(r() * 18));
      c.beginPath(); c.roundRect(i * 85.3 + (j % 2 ? 42 : 0) + 2, j * 42.6 + 2, 81, 38, 6); c.fill();
    }
  }),
  roof: () => canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = g(190); c.fillRect(0, 0, w, h);
    for (let j = 7; j >= -1; j--) for (let i = -1; i < 7; i++) {
      const gr = c.createLinearGradient(0, j * 32, 0, j * 32 + 46);
      gr.addColorStop(0, g(205)); gr.addColorStop(1, g(255));
      c.fillStyle = gr; c.strokeStyle = "rgba(100,40,90,.22)"; c.lineWidth = 2;
      c.beginPath(); c.roundRect(i * 42.6 + (j % 2 ? 21.3 : 0), j * 32, 41, 46, [0, 0, 20, 20]); c.fill(); c.stroke();
    }
  }),
  tile: () => canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = g(214); c.fillRect(0, 0, w, h);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const gr = c.createLinearGradient(i * 128, j * 128, i * 128 + 128, j * 128 + 128);
      gr.addColorStop(0, "#fff"); gr.addColorStop(1, (i + j) % 2 ? g(244) : g(232));
      c.fillStyle = gr; c.beginPath(); c.roundRect(i * 128 + 2, j * 128 + 2, 124, 124, 6); c.fill();
    }
  }),
  fabric: () => canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = g(248); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 128; i += 4) {
      c.fillStyle = "rgba(100,60,120,.07)"; c.fillRect(i, 0, 1.5, h); c.fillRect(0, i, w, 1.5);
    }
  }),
  plaster: () => canvasTex(256, 256, (c, w, h) => { c.fillStyle = g(250); c.fillRect(0, 0, w, h); noise(c, w, h, 260, 0.035, 14); }),
  grass: () => canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = g(232); c.fillRect(0, 0, w, h); noise(c, w, h, 200, 0.05, 38, 4);
    const r = rng(12);
    for (let i = 0; i < 2600; i++) {
      c.strokeStyle = r() > 0.5 ? "rgba(255,255,220,.3)" : "rgba(40,110,60,.17)"; c.lineWidth = 1.6;
      const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r() * 6 - 3, y - 5 - r() * 7); c.stroke();
    }
  }),
  sand: () => canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = g(244); c.fillRect(0, 0, w, h); noise(c, w, h, 2600, 0.09, 1.6, 9);
    for (let i = 0; i < 12; i++) {
      c.strokeStyle = "rgba(170,110,70,.09)"; c.lineWidth = 7; c.beginPath();
      for (let x = 0; x <= w; x += 16) c.lineTo(x, i * 42.6 + 20 + Math.sin((x / w) * 12.566 + i) * 8); c.stroke();
    }
  }),
};
const texCache = new Map<string, THREE.Texture>();
export function tex(k: string) {
  let t = texCache.get(k);
  if (!t) { t = (TEX[k] || TEX.matte)(); texCache.set(k, t); }
  return t;
}
/** Skala UV dunia per material */
export const UVS: Record<string, number> = { wood: 0.5, stone: 0.34, tile: 0.8, fabric: 3, plaster: 0.4, grass: 0.16, sand: 0.2, brick: 0.9, roof: 0.75 };

export function rim<T extends THREE.Material>(m: T, k = 0.4): T {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float rimF = pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), 2.6);
       outgoingLight += rimF * diffuseColor.rgb * ${k.toFixed(2)};
       #include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => "rim" + k;
  return m;
}

const mats = new Map<string, THREE.Material>();
export function mat(k: MatKey): THREE.Material {
  let m = mats.get(k);
  if (m) return m;
  const base = { vertexColors: true, map: tex(k in UVS ? k : "matte") } as any;
  if (k.startsWith("cl:")) { const [, p, a, b] = k.split(":"); m = new THREE.MeshStandardMaterial({ map: clothTex(p, a, b), roughness: 0.9, vertexColors: true }); m.name = k; mats.set(k, m); return m; }
  switch (k) {
    case "gloss": m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.28, metalness: 0.02 }); break;
    case "metal": m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.26, metalness: 0.75, envMapIntensity: 1.6 }); break;
    case "glass": m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.42, depthWrite: false }); break;
    case "glow": m = new THREE.MeshBasicMaterial({ ...base, toneMapped: false }); break;
    case "tile": m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.35 }); break;
    case "wood": m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.62 }); break;
    case "fabric": m = rim(new THREE.MeshStandardMaterial({ ...base, roughness: 0.95 }), 0.3); break;
    default: m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.88 });
  }
  m.name = k;
  mats.set(k, m);
  return m;
}

/* ---------- Pola kain ---------- */
export const PATTERNS: [string, string][] = [
  ["plain", "Polos"], ["floral", "Bunga"], ["dots", "Polkadot"], ["plaid", "Kotak"], ["stripe", "Garis"],
  ["star", "Bintang"], ["heart", "Hati"], ["batik", "Batik"], ["leaf", "Daun"], ["moon", "Bulan"],
];
function flower(c: Ctx, x: number, y: number, r: number, col: string, mid = "#ffe9a8") {
  c.fillStyle = col;
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + x; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, 0, 7); c.fill(); }
  c.fillStyle = mid; c.beginPath(); c.arc(x, y, r * 0.32, 0, 7); c.fill();
}
function star(c: Ctx, x: number, y: number, r: number) {
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 - 1.57, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill();
}
function heart(c: Ctx, x: number, y: number, r: number) {
  c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r); c.fill();
}
export function drawPattern(c: Ctx, S: number, p: string, a: string, b: string) {
  c.fillStyle = a; c.fillRect(0, 0, S, S);
  const wrap = (x: number, y: number, f: (x: number, y: number) => void) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) f(x + dx, y + dy); };
  const r = rng(21);
  c.fillStyle = b; c.strokeStyle = b;
  if (p === "floral") for (let i = 0; i < 9; i++) {
    const x = ((i % 3) + 0.5 + (r() - 0.5) * 0.6) * S / 3, y = (Math.floor(i / 3) + 0.5 + (r() - 0.5) * 0.6) * S / 3, q = S * (0.045 + r() * 0.045);
    wrap(x, y, (X, Y) => {
      c.fillStyle = "#8fae76";
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(X + s * q * 1.3, Y + q * 0.7, q * 0.7, q * 0.28, s * 0.7, 0, 7); c.fill(); }
      flower(c, X, Y, q, i % 3 === 1 ? "#ffffff" : b, i % 3 === 1 ? b : "#ffe9a8");
    });
  }
  if (p === "dots") for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(((i + (j % 2) / 2) * S) / 4 + S / 16, (j * S) / 4 + S / 8, S * 0.035, 0, 7); c.fill(); }
  if (p === "plaid") {
    c.globalAlpha = 0.38; for (let i = 0; i < 2; i++) { c.fillRect((i * S) / 2, 0, S / 4, S); c.fillRect(0, (i * S) / 2, S, S / 4); }
    c.globalAlpha = 0.75; c.fillStyle = "#fff6ea"; for (let i = 0; i < 2; i++) { c.fillRect((i * S) / 2 + S * 0.37, 0, 3, S); c.fillRect(0, (i * S) / 2 + S * 0.37, S, 3); }
    c.globalAlpha = 1;
  }
  if (p === "stripe") for (let i = 0; i < 6; i++) c.fillRect((i * S) / 6, 0, S / 18, S);
  if (p === "star") for (let i = 0; i < 8; i++) { const x = r() * S, y = ((i + 0.5) * S) / 8, q = S * (0.03 + r() * 0.03); wrap(x, y, (X, Y) => star(c, X, Y, q)); }
  if (p === "heart") for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const x = ((i + (j % 2) / 2 + 0.25) * S) / 3, y = ((j + 0.5) * S) / 4; wrap(x, y, (X, Y) => heart(c, X, Y, S * 0.035)); }
  if (p === "moon") for (let i = 0; i < 6; i++) {
    const x = r() * S, y = ((i + 0.5) * S) / 6;
    wrap(x, y, (X, Y) => { c.fillStyle = b; c.beginPath(); c.arc(X, Y, S * 0.05, 0, 7); c.fill(); c.fillStyle = a; c.beginPath(); c.arc(X + S * 0.024, Y - S * 0.012, S * 0.042, 0, 7); c.fill(); c.fillStyle = b; star(c, X + S * 0.09, Y + S * 0.05, S * 0.02); });
  }
  if (p === "leaf") for (let i = 0; i < 14; i++) { const x = r() * S, y = ((i + 0.5) * S) / 14, a0 = r() * 6; wrap(x, y, (X, Y) => { c.beginPath(); c.ellipse(X, Y, S * 0.05, S * 0.017, a0, 0, 7); c.fill(); c.beginPath(); c.ellipse(X + S * 0.05, Y + S * 0.03, S * 0.035, S * 0.013, a0 + 1, 0, 7); c.fill(); }); }
  if (p === "batik") {
    c.lineWidth = S * 0.014; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = ((i + 0.5) * S) / 2, y = ((j + 0.5) * S) / 2;
      for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + Math.cos((k * Math.PI) / 2) * S * 0.12, y + Math.sin((k * Math.PI) / 2) * S * 0.12, S * 0.11, S * 0.055, (k * Math.PI) / 2, 0, 7); c.stroke(); }
      flower(c, x, y, S * 0.04, b); c.fillStyle = b; c.beginPath(); c.arc(i * S / 2, j * S / 2, S * 0.02, 0, 7); c.fill();
    }
  }
  // tenun halus
  c.fillStyle = "rgba(255,255,255,.018)"; for (let i = 0; i < S; i += 4) c.fillRect(0, i, S, 2);
}
const cloth = new Map<string, THREE.Texture>();
export function clothTex(p: string, a: string, b: string) {
  const k = p + a + b; let t = cloth.get(k);
  if (t) { cloth.delete(k); cloth.set(k, t); return t; }
  t = canvasTex(256, 256, (c) => drawPattern(c, 256, p, a, b));
  cloth.set(k, t);
  if (cloth.size > 90) { const [k0, t0] = cloth.entries().next().value!; t0.dispose(); cloth.delete(k0); }
  return t;
}

/* ---------- Kartu daun, bunga, awan, partikel ---------- */
const cards: Record<string, (c: Ctx, w: number, h: number) => void> = {
  leaf: (c, w, h) => { const r = rng(2); for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * w * 0.37, v = 200 + r() * 55; c.fillStyle = `rgb(${v},${v},${v * 0.92})`; c.beginPath(); c.ellipse(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, w * 0.1, w * 0.052, r() * 6, 0, 7); c.fill(); } },
  blossom: (c, w, h) => { const r = rng(4); for (let i = 0; i < 24; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * w * 0.36, v = Math.floor(215 + r() * 40); flower(c, w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, w * (0.07 + r() * 0.035), `rgb(${v},${v},${v})`, "#ffd9e6"); } },
  tuft: (c, w, h) => { const r = rng(6); for (let i = 0; i < 26; i++) { const x = w * (0.2 + r() * 0.6), v = 190 + r() * 65; c.fillStyle = `rgb(${v},${v},${v * 0.85})`; const tx = x + (r() - 0.5) * w * 0.5; c.beginPath(); c.moveTo(x - 6, h); c.quadraticCurveTo(x - 4, h * 0.5, tx, h * (0.05 + r() * 0.4)); c.quadraticCurveTo(x + 5, h * 0.5, x + 6, h); c.fill(); } },
  cloud: (c, w, h) => { const r = rng(11); for (let i = 0; i < 26; i++) { const x = w * (0.18 + r() * 0.64), y = h * (0.62 - Math.sin(((x / w - 0.18) / 0.64) * 3.14) * 0.3 * r()), q = w * (0.05 + r() * 0.08); const gr = c.createRadialGradient(x, y - q * 0.2, 0, x, y, q); gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(0.6, "rgba(255,250,253,.75)"); gr.addColorStop(1, "rgba(255,240,250,0)"); c.fillStyle = gr; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } },
  sparkle: (c, w) => { const m = w / 2; c.fillStyle = "#fff"; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, q = i % 2 ? w * 0.09 : w * 0.46; c.lineTo(m + Math.cos(a) * q, m + Math.sin(a) * q); } c.fill(); const gr = c.createRadialGradient(m, m, 0, m, m, m); gr.addColorStop(0, "rgba(255,255,255,.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, w); },
  petal: (c, w) => { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(w / 2, w / 2, w * 0.36, w * 0.2, 0.6, 0, 7); c.fill(); },
  blob: (c, w) => { const m = w / 2; const gr = c.createRadialGradient(m, m, 0, m, m, m); gr.addColorStop(0, "rgba(70,30,80,.5)"); gr.addColorStop(1, "rgba(70,30,80,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, w); },
  heartP: (c, w) => { c.fillStyle = "#fff"; heart(c, w / 2, w / 2, w * 0.34); },
};
export function card(k: string, w = 256, h = w) {
  const key = "card:" + k; let t = texCache.get(key);
  if (!t) { t = canvasTex(w, h, cards[k], false); texCache.set(key, t); }
  return t;
}

/** Papan nama 3D dengan teks */
export function signTex(text: string, bg: string, fg = "#fff", w = 512, h = 128) {
  return canvasTex(w, h, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 7; c.beginPath(); c.roundRect(10, 10, w - 20, h - 20, 26); c.stroke();
    c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
    let fs = 66; do { c.font = `800 ${fs}px "Baloo 2", sans-serif`; fs -= 3; } while (c.measureText(text).width > w - 70 && fs > 16);
    c.fillText(text, w / 2, h / 2 + 6);
  }, false);
}

export function disposeTree(o: THREE.Object3D) {
  o.traverse((n: any) => {
    if (n.geometry && !n.geometry.userData.shared) n.geometry.dispose();
    if (n.isInstancedMesh) n.dispose();
    if (n.isSkinnedMesh && !n.userData.keepSkel) n.skeleton?.dispose?.();
    const ms = n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : [];
    for (const m of ms) if (m.userData.own) { if (m.userData.ownMap) m.map?.dispose(); m.dispose(); }
  });
}
