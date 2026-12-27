/** Ekspresi wajah digambar ke tekstur dan diproyeksikan ke permukaan kepala 3D. */
import * as THREE from "three";
import { makeCanvas } from "../core/AssetManager";
export type Face = "smile" | "blink" | "happy" | "joy" | "wink" | "wow";
export const FACES: [Face, string][] = [["smile", "Senyum"], ["joy", "Gembira"], ["happy", "Tertawa"], ["wink", "Kedip"], ["wow", "Kagum"], ["blink", "Tenang"]];
const cache = new Map<string, THREE.Texture>();
function openEye(c: CanvasRenderingContext2D, s: number, wide = 1) {
  c.save(); c.scale(s, 1); // s=-1 kiri layar
  c.save(); c.beginPath(); c.ellipse(0, 0, 90, 108 * wide, 0, 0, 7); c.clip();
  let g = c.createLinearGradient(0, -110, 0, 110); g.addColorStop(0, "#dccfe0"); g.addColorStop(0.35, "#fffdfc"); c.fillStyle = g; c.fillRect(-120, -130, 240, 260);
  g = c.createLinearGradient(0, -95, 0, 100); g.addColorStop(0, "#1f0d0b"); g.addColorStop(0.45, "#54291a"); g.addColorStop(0.8, "#a4602f"); g.addColorStop(1, "#d99a55");
  c.fillStyle = g; c.beginPath(); c.ellipse(-6, 2, 74, 92, 0, 0, 7); c.fill();
  c.strokeStyle = "rgba(30,10,10,.55)"; c.lineWidth = 7; c.stroke();
  c.fillStyle = "#170807"; c.beginPath(); c.ellipse(-6, -4, 38, 50, 0, 0, 7); c.fill();
  c.fillStyle = "rgba(255,205,140,.45)"; c.beginPath(); c.ellipse(-6, 58, 44, 22, 0, 0, 7); c.fill();
  c.fillStyle = "rgba(20,5,15,.32)"; c.beginPath(); c.ellipse(0, -112, 110, 48, 0, 0, 7); c.fill();
  c.restore();
  c.scale(s, 1); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-26 , -38, 25, 29, 0.3, 0, 7); c.fill();
  c.globalAlpha = 0.85; c.beginPath(); c.ellipse(26, 40, 11, 12, 0, 0, 7); c.fill(); c.globalAlpha = 1; c.scale(s, 1);
  c.fillStyle = "#2a120f"; c.beginPath(); c.moveTo(-94, -28); c.bezierCurveTo(-78, -122 * wide, 62, -138 * wide, 100, -30); // bulu mata atas
  c.lineTo(128, -56); c.bezierCurveTo(118, -26, 108, -8, 96, 4); c.bezierCurveTo(70, -100 * wide, -62, -104 * wide, -94, -28); c.fill();
  for (const [x, y, dx, dy] of [[88, -52, 34, -30], [70, -80, 26, -34], [46, -98, 14, -32]]) { c.beginPath(); c.moveTo(x - 9, y); c.quadraticCurveTo(x + dx * 0.4, y + dy * 0.4, x + dx, y + dy); c.quadraticCurveTo(x + dx * 0.7, y + dy * 0.1, x + 10, y + 8); c.fill(); }
  c.strokeStyle = "rgba(120,60,45,.5)"; c.lineWidth = 5; c.beginPath(); c.arc(0, 6, 103, 0.7, 2.1); c.stroke();
  c.restore();
}
function closedEye(c: CanvasRenderingContext2D, s: number, up: boolean) {
  c.save(); c.scale(s, 1); c.strokeStyle = "#2a120f"; c.lineWidth = 15; c.lineCap = "round"; c.beginPath();
  if (up) { c.moveTo(-84, 34); c.quadraticCurveTo(0, -78, 88, 30); } else { c.moveTo(-84, 8); c.quadraticCurveTo(0, 74, 88, 4); }
  c.stroke(); c.lineWidth = 9;
  const L = up ? [[88, 28, 116, 14], [70, 6, 96, -16]] : [[86, 8, 116, 14], [66, 24, 92, 44], [40, 36, 54, 62]];
  for (const [a, b, d, e] of L) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
  c.restore();
}
export function faceTex(f: Face) {
  let t = cache.get(f); if (t) return t;
  const cv = makeCanvas(1024, 1024, (c) => {
    const ex = 208, ey = 548, K = 1.24;
    for (const s of [-1, 1]) {
      const g = c.createRadialGradient(512 + s * 318, 695, 0, 512 + s * 318, 695, 105); g.addColorStop(0, "rgba(255,95,110,.46)"); g.addColorStop(1, "rgba(255,110,120,0)"); c.fillStyle = g; c.fillRect(512 + s * 318 - 120, 575, 240, 240);
      c.save(); c.translate(512 + s * ex, ey); c.scale(K, K);
      if (f === "blink") closedEye(c, s, false); else if (f === "happy" || (f === "wink" && s === -1)) closedEye(c, s, true); else openEye(c, s, f === "wow" ? 1.08 : 1);
      c.restore();
      c.save(); c.translate(512 + s * ex, ey - 205 - (f === "wow" || f === "joy" ? 14 : 0)); c.scale(s, 1); c.fillStyle = "rgba(94,50,38,.92)"; c.beginPath(); c.moveTo(-74, 12); c.quadraticCurveTo(0, -42, 84, 10); c.quadraticCurveTo(4, -14, -74, 26); c.fill(); c.restore();
    }
    c.strokeStyle = "rgba(200,95,80,.5)"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.arc(512, 652, 17, 0.4, 2.74); c.stroke();
    const my = 752, open = f === "joy" || f === "happy" || f === "wink" ? 1 : f === "smile" ? 0.62 : 0;
    if (open) {
      const w = 60 + open * 26, h = 78 * open;
      c.beginPath(); c.moveTo(512 - w, my - 8); c.quadraticCurveTo(512, my + 14, 512 + w, my - 8); c.bezierCurveTo(512 + w * 0.8, my + h, 512 - w * 0.8, my + h, 512 - w, my - 8);
      c.fillStyle = "#8f2438"; c.fill(); c.save(); c.clip(); c.fillStyle = "#ff8b93"; c.beginPath(); c.ellipse(512, my + h * 0.92, w * 0.62, h * 0.42, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.roundRect(512 - w * 0.62, my - 8, w * 1.24, 21, 9); c.fill(); c.restore();
      c.strokeStyle = "#b24650"; c.lineWidth = 7; c.beginPath(); c.moveTo(512 - w - 5, my - 13); c.quadraticCurveTo(512, my + 14, 512 + w + 5, my - 13); c.stroke();
    } else if (f === "wow") { c.fillStyle = "#8f2438"; c.beginPath(); c.ellipse(512, my + 12, 30, 38, 0, 0, 7); c.fill(); c.fillStyle = "#ff8b93"; c.beginPath(); c.ellipse(512, my + 32, 19, 14, 0, 0, 7); c.fill(); }
    else { c.strokeStyle = "#b24650"; c.lineWidth = 10; c.beginPath(); c.moveTo(455, my - 4); c.quadraticCurveTo(512, my + 34, 569, my - 4); c.stroke(); }
  });
  t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cache.set(f, t); return t;
}
