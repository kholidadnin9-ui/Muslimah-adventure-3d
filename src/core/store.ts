/** Jembatan status antara mesin game dan UI React. */
import { useSyncExternalStore } from "react";
import { newSave, saves, type SaveData } from "./SaveManager";
export type Near = { id: string; label: string; icon: string } | null;
export type Panel = { t: string; [k: string]: any } | null;
export type State = {
  screen: "splash" | "menu" | "select" | "intro" | "play"; panel: Panel; near: Near; loading: string | null; toasts: { id: number; text: string; icon: string }[];
  hasSave: boolean; save: SaveData; area: string; carrying: string | null; seated: boolean; busy: string | null; decor: any; photo: any; story: any; paused: boolean; tick: number; fatal: string | null; saveError: boolean;
};
export const S: State = {
  screen: "splash", panel: null, near: null, loading: null, toasts: [], hasSave: false, save: newSave(), area: "town", carrying: null, seated: false, busy: null,
  decor: null, photo: null, story: null, paused: false, tick: 0, fatal: null, saveError: false,
};
const subs = new Set<() => void>();
let snap = { ...S };
export function set(p: Partial<State>) { Object.assign(S, p); snap = { ...S }; subs.forEach((f) => f()); }
export const useS = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => snap);
let saveT: any;
export async function saveNow() {
  clearTimeout(saveT); if (!S.save.name) return;
  try { await saves.write(S.save); if (!S.hasSave || S.saveError) set({ hasSave: true, saveError: false }); }
  catch { set({ saveError: true }); throw new Error("save"); }
}
/** Ubah progres + autosave */
export function mutate(f: (s: SaveData) => void) { f(S.save); set({ save: { ...S.save } }); clearTimeout(saveT); saveT = setTimeout(() => saveNow().catch(() => {}), 700); }
let tid = 0;
export function toast(text: string, icon = "sparkle") {
  const id = ++tid; set({ toasts: [...S.toasts.slice(-2), { id, text, icon }] });
  setTimeout(() => set({ toasts: S.toasts.filter((t) => t.id !== id) }), 3000);
}
