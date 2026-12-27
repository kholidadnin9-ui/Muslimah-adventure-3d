/** Resolusi adaptif & tingkat kualitas. */
import * as THREE from "three";
import { settings } from "../core/SaveManager";
export class PerformanceManager {
  fps = 60; private acc = 0; private n = 0; scale = 1; level: "low" | "medium" | "high" = "medium"; private wait = 3;
  constructor(public r: THREE.WebGLRenderer) { this.pick(); }
  pick() { const q = settings.quality; if (q !== "auto") this.level = q; else { const mob = matchMedia("(pointer: coarse)").matches, mem = (navigator as any).deviceMemory || 4, cpu = navigator.hardwareConcurrency || 4; this.level = mob ? (mem <= 3 || cpu <= 4 ? "low" : "medium") : cpu >= 8 ? "high" : "medium"; } this.scale = 1; this.apply(); }
  get max() { return Math.min(devicePixelRatio || 1, { low: 1, medium: 1.5, high: 2 }[this.level]); }
  apply() { this.r.setPixelRatio(Math.max(0.5, this.max * this.scale)); }
  tick(dt: number) { this.acc += dt; this.n++; if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.acc = 0; this.n = 0; } return; } if (this.acc < 2) return; this.fps = this.n / this.acc; this.acc = this.n = 0; const old = this.scale; if (this.fps < 28) this.scale = Math.max(0.5, this.scale - 0.15); else if (this.fps < 40) this.scale = Math.max(0.6, this.scale - 0.07); else if (this.fps > 56) this.scale = Math.min(1, this.scale + 0.05); if (Math.abs(old - this.scale) > 0.01) { this.apply(); } }
  hold(s = 2.5) { this.wait = s; }
}
