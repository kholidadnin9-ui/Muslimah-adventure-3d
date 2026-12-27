import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { set, useS } from "./core/store";
import { saves } from "./core/SaveManager";
import { game } from "./core/Game";
import MainMenu, { CharacterSelect, Intro, Splash } from "./ui/MainMenu";
import HUD from "./ui/HUD";
import Wardrobe, { Inventory, Shop } from "./ui/WardrobeUI";
import { Challenge, Daily, Gallery, MapPanel, Pause, Profile, Quests, SettingsUI, Talk } from "./ui/Panels";
import * as M from "./ui/MiniGames";
import { DecorUI, PhotoUI, Stories, StoryEdit } from "./ui/Creative";
import { Btn } from "./ui/common";
import Icon from "./ui/Icon";
class Guard extends Component<{ children: ReactNode }, { e: boolean }> { state = { e: false }; static getDerivedStateFromError() { return { e: true }; } componentDidCatch(e: unknown) { console.error(e); } render() { return this.state.e ? <div className="absolute inset-0 z-50 grid place-items-center bg-lilac/80"><div className="card p-6 text-center"><p className="mb-3 text-xl font-bold">Panel ini tersandung sebentar.</p><Btn onClick={() => { game.close(); this.setState({ e: false }); }}>Kembali bermain</Btn></div></div> : this.props.children; } }
function Panels() {
  const { panel, screen } = useS(); if (!panel || screen === "select") return null; const p = panel;
  switch (p.t) { case "wardrobe": return <Wardrobe key={p.challenge || "w"} />; case "designer": return <Wardrobe design />; case "shop": return <Shop key={p.cat} cat={p.cat} />; case "inventory": return <Inventory />; case "map": return <MapPanel />; case "profile": return <Profile />; case "daily": return <Daily />; case "quests": return <Quests />; case "challenge": return <Challenge />; case "talk": return <Talk npc={p.npc} />; case "gallery": return <Gallery />; case "settings": return <SettingsUI />; case "read": return <M.Read />; case "study": return <M.StudyMenu />; case "cook": return <M.Cook />; case "quiz": return <M.Quiz />; case "words": return <M.Words />; case "draw": return <M.Draw />; case "puzzle": return <M.Puzzle />; case "pack": return <M.Pack />; case "memory": return <M.Memory npc={p.npc} />; case "perfume": return <M.Perfume />; case "spa": return <M.Spa />; case "piano": return <M.Piano />; case "fridge": return <M.Fridge />; case "stories": return <Stories />; case "storyedit": return <StoryEdit key={p.s.id} />; } return null;
}
let booted = false;
export default function App() {
  const s = useS(), host = useRef<HTMLDivElement>(null), fade = useRef<HTMLDivElement>(null), [port, setPort] = useState(false), [skip, setSkip] = useState(false);
  useEffect(() => { game.fadeEl = fade.current; const o = () => setPort(innerHeight > innerWidth * 1.05); o(); addEventListener("resize", o); if (!booted) { booted = true; (async () => { try { const d = await saves.load(); if (d?.name) set({ save: d, hasSave: true }); } catch (e) { console.warn("Penyimpanan tidak tersedia", e); set({ saveError: true }); } try { await Promise.race([Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 40px "Baloo 2"`))), new Promise((r) => setTimeout(r, 1500))]); } catch { /* pakai font sistem */ } await new Promise((r) => setTimeout(r, 60)); try { await game.init(host.current!); setTimeout(() => set({ screen: "menu" }), 500); } catch (e) { console.error(e); set({ fatal: "webgl" }); } })(); } return () => removeEventListener("resize", o); }, []);
  return <main className="relative h-full w-full overflow-hidden"><div ref={host} className="absolute inset-0" />{s.screen === "play" && s.save.evening && <span className="sr-only">Waktu sore</span>}
    <Guard>{s.screen === "splash" && <Splash />}{s.screen === "menu" && !s.panel && <MainMenu />}{s.screen === "select" && <CharacterSelect />}{s.screen === "intro" && <Intro />}{s.screen === "play" && !s.photo && !s.decor && <HUD />}{s.photo && <PhotoUI />}{s.decor && <DecorUI />}<Panels />{s.paused && s.screen === "play" && <Pause />}</Guard>
    <div ref={fade} className="pointer-events-none absolute inset-0 z-40 bg-lilac opacity-0 transition-opacity duration-300" />
    {s.loading && <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-3" role="status"><span className="animate-bounce"><Icon n="map" s={6} /></span><p className="text-3xl font-extrabold">Menuju {s.loading}...</p></div>}
    <div className={`${["wardrobe", "designer", "shop", "inventory"].includes(s.panel?.t ?? "") ? "left-[23%]" : "left-1/2"} pointer-events-none absolute top-3 z-[60] flex -translate-x-1/2 flex-col items-center gap-2`} role="status">{s.toasts.map((t) => <div key={t.id} className="card pop flex items-center gap-2 max-w-[80vw] rounded-full px-5 py-1.5 text-lg font-bold leading-tight"><Icon n={t.icon} s={1.7} />{t.text}</div>)}</div>
    {port && !skip && <div className="absolute inset-0 z-[70] flex flex-col items-center justify-center gap-4 bg-lilac p-6 text-center"><Icon n="rotate" s={6} cls="text-pink" /><p className="text-3xl font-extrabold">Putar perangkatmu, yuk!</p><p className="text-xl font-semibold">Game ini paling seru dalam posisi mendatar.</p><Btn v="white" onClick={() => setSkip(true)}>Tetap main tegak</Btn></div>}
    {s.fatal && <div className="absolute inset-0 z-[80] grid place-items-center bg-lilac p-6 text-center"><div className="card max-w-lg p-6"><h2 className="text-2xl font-extrabold">{s.fatal === "webgl" ? "Tampilan 3D belum bisa dibuka" : "Game perlu dimuat ulang"}</h2><p className="my-3 text-lg font-semibold">{s.fatal === "webgl" ? "Peramban ini belum mendukung WebGL 2. Coba Chrome, Edge, atau Firefox versi terbaru." : "Progres terakhirmu sudah tersimpan di perangkat ini."}</p><Btn icon="rotate" onClick={() => location.reload()}>Muat ulang</Btn></div></div>}
  </main>;
}
