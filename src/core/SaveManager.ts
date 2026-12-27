/** IndexedDB = progres & foto. localStorage = pengaturan. Memiliki versi schema & migrasi. */
import type { Outfit } from "../data/items";
export const SCHEMA = 2;
export type Placed = { uid: string; id: string; x: number; z: number; ry: number; c?: string };
export type SceneActor = { char: string; x: number; z: number; ry: number; pose: string; face: string };
export type StoryScene = { set: string; actors: SceneActor[]; props: Placed[]; text: string };
export type SaveData = {
  v: number; name: string; charId: string; looks: Record<string, Outfit>; coins: number; stars: number;
  owned: string[]; fav: string[]; outfits: { id: string; name: string; o: Outfit; design?: boolean }[];
  furn: Record<string, number>; layouts: Record<string, Placed[]>; rooms: Record<string, { wall: string; floor: string }>;
  plants: Record<string, number>; friends: Record<string, number>; counts: Record<string, number>; claimed: string[];
  challenges: Record<string, number>; visited: string[]; daily: { last: string; i: number };
  stories: { id: string; name: string; scenes: StoryScene[] }[]; objects: Record<string, any>;
  pos: { area: string; x: number; z: number }; evening: boolean; mode: "free" | "activity"; savedAt: number;
};
export type Photo = { id: string; url: string; at: number };
export const newSave = (): SaveData => ({
  v: SCHEMA, name: "", charId: "aisyah", looks: {}, coins: 150, stars: 0, owned: [], fav: [], outfits: [], furn: {}, layouts: {}, rooms: {}, plants: {},
  friends: {}, counts: {}, claimed: [], challenges: {}, visited: [], daily: { last: "", i: 0 }, stories: [], objects: {},
  pos: { area: "town", x: 0, z: 9 }, evening: false, mode: "free", savedAt: 0,
});
/** Migrasi bertahap: v1 menyimpan satu `outfit`; v2 menyimpan `looks` per karakter. */
export function migrate(d: any): SaveData {
  if (!d || typeof d !== "object" || typeof d.v !== "number" || d.v > SCHEMA) throw new Error("Berkas cadangan tidak dikenali");
  if (d.v < 2) { d.looks = d.outfit ? { [d.charId || "aisyah"]: d.outfit } : {}; delete d.outfit; d.v = 2; }
  const base: any = newSave();
  for (const k of Object.keys(base)) {
    const ok = Array.isArray(base[k]) ? Array.isArray(d[k]) : typeof d[k] === typeof base[k] && d[k] !== null && !Array.isArray(d[k]);
    if (ok) base[k] = d[k];
  }
  base.coins = Math.max(0, Math.floor(base.coins) || 0);
  base.name = String(base.name).slice(0, 14);
  return base;
}
let dbp: Promise<IDBDatabase> | null = null;
function db() {
  return (dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open("muslimah-fashion-adventure", 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("save"); r.result.createObjectStore("photos", { keyPath: "id" }); };
    r.onsuccess = () => res(r.result); r.onerror = () => { dbp = null; rej(r.error); };
  }));
}
async function run<T>(store: string, mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const d = await db();
  return new Promise((res, rej) => { const tx = d.transaction(store, mode); const q = f(tx.objectStore(store)); tx.oncomplete = () => res(q.result); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); });
}
export const saves = {
  load: async () => { const d = await run<any>("save", "readonly", (s) => s.get("main")); return d ? migrate(d) : null; },
  write: (d: SaveData) => run<void>("save", "readwrite", (s) => s.put(JSON.parse(JSON.stringify({ ...d, savedAt: Date.now() })), "main")),
  photos: () => run<Photo[]>("photos", "readonly", (s) => s.getAll()),
  addPhoto: (p: Photo) => run<void>("photos", "readwrite", (s) => s.put(p)),
  delPhoto: (id: string) => run<void>("photos", "readwrite", (s) => s.delete(id)),
};
export type Settings = { mute: boolean; music: number; sfx: number; quality: "auto" | "low" | "medium" | "high"; sens: number; invert: boolean; dist: number; touch: "auto" | "on" | "off" };
const SK = "mfa3d-settings";
export const settings: Settings = { mute: false, music: 0.6, sfx: 0.8, quality: "auto", sens: 1, invert: false, dist: 5, touch: "auto" };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SK) || "{}")); } catch { /* pengaturan bawaan */ }
export const saveSettings = (p: Partial<Settings>) => { Object.assign(settings, p); try { localStorage.setItem(SK, JSON.stringify(settings)); } catch { /* mode privat */ } };
export const isTouch = () => settings.touch === "on" || (settings.touch === "auto" && matchMedia("(pointer: coarse)").matches);
