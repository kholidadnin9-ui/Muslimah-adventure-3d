/** Registri area + lazy loading: area lama dibuang sebelum area baru dibuat. */
import { Ctx, type AreaDef } from "./LocationManager";
import * as O from "./areas/outdoor";
import * as I from "./areas/indoor";
const P = Math.PI;
export const AREAS: Record<string, AreaDef> = {
  town: { id: "town", name: "Kota Ceria", song: "town", interior: false, cam: { dist: 5.2, pitch: 0.3, yaw: P }, bounds: [-41, -39, 41, 39], round: 41, build: O.town, npcs: ["zara", "nabila", "maryam", "khadijah"] },
  studio: { id: "studio", name: "Fashion Studio", song: "home", interior: true, cam: { dist: 5, pitch: 0.55, yaw: P }, bounds: [-7.3, -5.4, 7.3, 5.4], build: I.studio, npcs: ["fatimah"] },
  salon: { id: "salon", name: "Salon Hijab", song: "home", interior: true, cam: { dist: 5, pitch: 0.55, yaw: P }, bounds: [-6.3, -5, 6.3, 5], build: I.salon, npcs: ["aisyah", "khadijah"], editable: true },
  house: { id: "house", name: "Rumah Impian", song: "home", interior: true, cam: { dist: 4.8, pitch: 0.68, yaw: P }, bounds: [-8.1, -5.5, 16.3, 5.5], build: I.house, npcs: ["ibu"], editable: true },
  mall: { id: "mall", name: "Shopping Mall", song: "town", interior: true, cam: { dist: 5.4, pitch: 0.62, yaw: P }, bounds: [-9.5, -6.9, 9.5, 6.9], build: I.mall, npcs: ["aisyah", "nabila"] },
  school: { id: "school", name: "Sekolah Ceria", song: "school", interior: true, cam: { dist: 5.2, pitch: 0.62, yaw: P }, bounds: [-9.4, -6.9, 19.3, 5.5], build: I.school, npcs: ["guru", "khadijah", "maryam"] },
  kingdom: { id: "kingdom", name: "Dunia Putri", song: "palace", interior: false, cam: { dist: 5.6, pitch: 0.24, yaw: P }, bounds: [-33, -14, 33, 26.7], round: 33, build: O.kingdom, npcs: ["fatimah", "zara"] },
  castle: { id: "castle", name: "Istana Putri", song: "palace", interior: true, cam: { dist: 5.6, pitch: 0.55, yaw: P }, bounds: [-8.9, -7.9, 12.4, 6.9], build: I.castleIn, npcs: ["fatimah", "aisyah", "nabila"] },
  beach: { id: "beach", name: "Pantai Ceria", song: "beach", interior: false, cam: { dist: 5.6, pitch: 0.27, yaw: P }, bounds: [-34, -39, 34, 24], build: O.beach, npcs: ["maryam", "zara"] },
  beachhouse: { id: "beachhouse", name: "Rumah Pantai", song: "beach", interior: true, cam: { dist: 4.8, pitch: 0.6, yaw: P }, bounds: [-5.4, -4.1, 5.4, 4.1], build: I.beachhouse, npcs: ["zara"] },
  stage: { id: "stage", name: "Panggung", song: "town", interior: false, cam: { dist: 5, pitch: 0.2, yaw: 0 }, bounds: [-5, -5, 5, 5], build: O.stage, npcs: [] },
};
/** Lokasi utama pada peta */
export const PLACES: [string, string, string, string][] = [
  ["town", "Kota Ceria", "town", "#e0609a"], ["studio", "Fashion Studio", "dress", "#d9559a"], ["salon", "Salon Hijab", "hijab", "#8f6bd2"], ["house", "Rumah Impian", "home", "#e07d56"], ["mall", "Shopping Mall", "bag", "#3fa5a0"], ["school", "Sekolah Ceria", "book", "#cf8a1e"], ["kingdom", "Dunia Putri", "castle", "#a565cf"], ["beach", "Pantai Ceria", "sun", "#2f9fc0"],
];
export function buildArea(id: string, G: any, low: boolean) { const c = new Ctx(AREAS[id], G); AREAS[id].build(c); c.finish(low); return c; }
