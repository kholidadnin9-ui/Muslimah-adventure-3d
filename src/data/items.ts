/** Katalog busana. Setiap item punya ID, nama, kategori, slot, warna, motif, model, dan harga koin virtual. */
export type Slot = "hijab" | "gown" | "outer" | "shoes" | "bag" | "head" | "face" | "neck" | "brooch" | "hand";
export type Piece = { id: string; a?: string; b?: string; p?: string };
export type Outfit = Partial<Record<Slot, Piece>>;
export type Item = { id: string; name: string; cat: string; slot: Slot; style: string; a: string; b: string; c?: string; p?: string; price: number; tags: string[]; o?: any };
export const SLOTS: [Slot, string, string][] = [
  ["hijab", "Hijab", "hijab"], ["gown", "Gamis", "dress"], ["outer", "Luaran", "jacket"], ["shoes", "Sepatu", "shoe"], ["bag", "Tas", "bag"],
  ["head", "Hiasan Kepala", "crown"], ["face", "Kacamata", "glasses"], ["neck", "Leher", "headphone"], ["brooch", "Bros", "brooch"], ["hand", "Genggaman", "camera"],
];
export const CATS = ["Hijab Collection", "Dress & Gamis", "Sleepwear", "Outerwear", "Shoes", "Accessories", "Sportwear", "Princess Collection", "School Uniform", "Vacation Collection"];
const I = (id: string, name: string, cat: number, slot: Slot, style: string, a: string, b: string, price: number, tags: string, p?: string, o?: any): Item =>
  ({ id, name, cat: CATS[cat], slot, style, a, b, price, tags: tags.split(" "), p, o });

/* hijab o: front/back/side = tinggi ujung kain (m); point = lancip; wraps = lilitan */
const H = (front: number, back: number, side: number, point = 0.05, wraps = 1, folds = 9) => ({ front, back, side, point, wraps, folds });
/* gown o: sh=siluet, tiers, over, sash, trim, sl=warna lengan, top=warna atasan */
export const ITEMS: Item[] = [
  I("h_pashmina", "Pashmina Lembut", 0, "hijab", "h", "#f48fb4", "#ffd9e6", 0, "garden daily pink", "plain", H(0.74, 0.62, 0.8, 0.05, 2)),
  I("h_square", "Segi Empat Rapi", 0, "hijab", "h", "#f3e3cb", "#fff7ea", 0, "daily school", "plain", H(0.72, 0.72, 0.84, 0.12, 1)),
  I("h_syari", "Hijab Syar'i Panjang", 0, "hijab", "h", "#b9a0e6", "#e8dcff", 0, "eid princess", "plain", H(0.6, 0.42, 0.66, 0.05, 1, 11)),
  I("h_segitiga", "Segitiga Taman", 0, "hijab", "h", "#93a563", "#c9d6a0", 0, "garden vacation", "plain", H(0.62, 0.72, 0.84, 0.22, 1)),
  I("h_sport", "Hijab Sport", 6, "hijab", "h", "#8fb8ea", "#dcebff", 0, "sport vacation", "plain", H(0.8, 0.8, 0.86, 0.02, 0, 6)),
  I("h_mentari", "Hijab Mentari", 0, "hijab", "h", "#f7cd55", "#fff0b8", 0, "garden vacation", "plain", H(0.72, 0.55, 0.78, 0.08, 2)),
  I("h_bunga", "Hijab Kebun Bunga", 0, "hijab", "h", "#ffe4ee", "#f083ad", 60, "garden pink", "floral", H(0.68, 0.62, 0.78, 0.1, 1)),
  I("h_bintang", "Hijab Langit Bintang", 2, "hijab", "h", "#8b8fd8", "#fff0b0", 60, "sleep", "star", H(0.72, 0.66, 0.8, 0.05, 1)),
  I("h_batik", "Hijab Batik Ayu", 0, "hijab", "h", "#e9b99a", "#a55a4a", 80, "eid", "batik", H(0.66, 0.62, 0.78, 0.14, 1)),
  I("h_sekolah", "Hijab Sekolah Putih", 8, "hijab", "h", "#ffffff", "#f1ecff", 0, "school", "plain", H(0.68, 0.7, 0.8, 0.1, 0)),
  I("h_putri", "Hijab Putri Mutiara", 7, "hijab", "h", "#f7e7ff", "#c9a4f0", 150, "princess eid", "plain", H(0.6, 0.34, 0.62, 0.06, 2, 12)),
  I("h_laut", "Hijab Ombak Toska", 9, "hijab", "h", "#74d3cd", "#e2fffa", 70, "vacation", "stripe", H(0.7, 0.64, 0.8, 0.08, 1)),
  I("h_polka", "Hijab Polkadot Ceria", 0, "hijab", "h", "#ffb59b", "#fff6ee", 50, "daily friend", "dots", H(0.72, 0.66, 0.8, 0.08, 1)),

  I("g_mawar", "Gamis Mawar Susun", 1, "gown", "gown", "#f28bb0", "#ffe3ec", 0, "garden pink eid", "plain", { sh: "ball", tiers: 1, over: 1, sash: 1, trim: "lace", sl: "#fff6f3" }),
  I("g_kotak", "Rok Kotak Vintage", 1, "gown", "gown", "#c49a78", "#7e553c", 0, "school daily", "plaid", { sh: "aline", top: "#fdf3e2", sl: "#fdf3e2", trim: "none" }),
  I("g_lavender", "Gamis Putri Lavender", 7, "gown", "gown", "#bb9df0", "#efe4ff", 0, "princess eid", "plain", { sh: "ball", tiers: 0, over: 1, sash: 1, trim: "gold", sl: "#f4ecff" }),
  I("g_sporty", "Setelan Sporty Biru", 6, "gown", "gown", "#ffffff", "#8db4ea", 0, "sport vacation", "plain", { sh: "tunic", pants: "#86aee6", stripe: 1, trim: "none", sl: "#ffffff" }),
  I("g_kebun", "Gamis Kebun Zaitun", 1, "gown", "gown", "#fbf3df", "#e3a06f", 0, "garden vacation daily", "floral", { sh: "aline", tiers: 1, trim: "none", sash: 1 }),
  I("g_peach", "Gamis Bunga Peach", 1, "gown", "gown", "#fff1dc", "#f2988c", 0, "garden daily", "floral", { sh: "ball", tiers: 2, trim: "lace" }),
  I("g_seragam", "Seragam Sekolah", 8, "gown", "gown", "#ffffff", "#8f74d6", 0, "school", "plain", { sh: "aline", top: "#ffffff", skirt: "#8f74d6", sl: "#ffffff", tie: "#8f74d6", trim: "none" }),
  I("g_seragam2", "Seragam Olahraga", 8, "gown", "gown", "#c9b4f2", "#6e57b4", 40, "school sport", "plain", { sh: "tunic", pants: "#6e57b4", stripe: 1, trim: "none" }),
  I("g_piyama", "Piyama Bulan", 2, "gown", "gown", "#a9b4ee", "#fff3bf", 0, "sleep", "moon", { sh: "tunic", pants: "#a9b4ee", pp: 1, trim: "none", buttons: 1 }),
  I("g_piyama2", "Piyama Awan Pink", 2, "gown", "gown", "#ffd3e2", "#ffffff", 50, "sleep pink", "heart", { sh: "tunic", pants: "#ffd3e2", pp: 1, trim: "none", buttons: 1 }),
  I("g_lebaran", "Gamis Lebaran Emas", 1, "gown", "gown", "#fff6e4", "#e2b65a", 120, "eid princess", "batik", { sh: "aline", over: 1, sash: 1, trim: "gold", sl: "#fff6e4" }),
  I("g_zamrud", "Gamis Zamrud", 1, "gown", "gown", "#6fc3ab", "#ecd28a", 110, "eid", "leaf", { sh: "aline", tiers: 1, sash: 1, trim: "gold" }),
  I("g_putri_pink", "Gaun Istana Mawar", 7, "gown", "gown", "#ff9fc4", "#ffe9f2", 220, "princess pink", "plain", { sh: "ball", tiers: 3, over: 1, sash: 1, trim: "gold", sl: "#ffeef5" }),
  I("g_putri_biru", "Gaun Danau Kristal", 7, "gown", "gown", "#8fd0ee", "#eefaff", 220, "princess", "star", { sh: "ball", tiers: 2, over: 1, sash: 1, trim: "gold", sl: "#eefaff" }),
  I("g_pantai", "Gamis Pantai Toska", 9, "gown", "gown", "#d9f7f1", "#55bdb7", 80, "vacation", "leaf", { sh: "aline", tiers: 2, trim: "none", sash: 1 }),
  I("g_tropis", "Tunik Tropis", 9, "gown", "gown", "#ffe1c4", "#f0775f", 70, "vacation sport", "leaf", { sh: "tunic", pants: "#fff3e2", trim: "none" }),
  I("g_polka", "Gamis Polka Sahabat", 1, "gown", "gown", "#ffc2ad", "#fffaf2", 70, "friend daily", "dots", { sh: "aline", tiers: 1, trim: "lace", sash: 1 }),
  I("g_hati", "Gamis Hati Sahabat", 1, "gown", "gown", "#d9c4f7", "#ff8fb6", 70, "friend pink", "heart", { sh: "aline", tiers: 1, trim: "lace", sash: 1 }),

  I("o_varsity", "Jaket Varsity", 3, "outer", "varsity", "#7ea6e2", "#ffffff", 0, "sport school"),
  I("o_rompi", "Rompi Rajut", 3, "outer", "vest", "#b58c67", "#8c6546", 0, "school daily"),
  I("o_kardigan", "Kardigan Krem", 3, "outer", "cardigan", "#f6e2c8", "#d9a978", 50, "daily friend"),
  I("o_blazer", "Blazer Lilac", 3, "outer", "blazer", "#a48be0", "#ffffff", 70, "school"),
  I("o_jubah", "Jubah Putri", 7, "outer", "cape", "#c9a0ee", "#f0cf7a", 140, "princess"),
  I("o_hoodie", "Kimono Tidur", 2, "outer", "robe", "#c4b9f5", "#ffffff", 60, "sleep"),

  I("s_flat", "Flat Pita Pink", 4, "shoes", "flat", "#f583ab", "#fff0f5", 0, "daily pink garden eid"),
  I("s_boots", "Boots Cokelat", 4, "shoes", "boots", "#8d5f43", "#e6c39d", 0, "school garden"),
  I("s_sneaker", "Sneakers Langit", 4, "shoes", "sneaker", "#86aee6", "#ffffff", 0, "sport vacation friend"),
  I("s_putri", "Sepatu Putri Berkilau", 7, "shoes", "flat", "#d9c1ff", "#f0cf7a", 60, "princess eid"),
  I("s_sekolah", "Sepatu Sekolah", 8, "shoes", "mary", "#4c4260", "#ffffff", 0, "school"),
  I("s_kelinci", "Sandal Kelinci", 2, "shoes", "bunny", "#fff3f6", "#ffb3cb", 40, "sleep"),
  I("s_pantai", "Sandal & Kaus Kaki Pantai", 9, "shoes", "sandal", "#54c3ba", "#fff7de", 30, "vacation"),

  I("b_quilt", "Tas Tangan Pita", 5, "bag", "hand", "#fbd3df", "#f07ba6", 0, "pink eid garden"),
  I("b_ransel", "Ransel Petualang", 5, "bag", "back", "#91623f", "#e2b37e", 0, "school"),
  I("b_ransel2", "Ransel Langit", 6, "bag", "back", "#5f77bd", "#cfe0ff", 0, "sport school vacation"),
  I("b_selempang", "Tas Selempang", 5, "bag", "sling", "#d9a595", "#f3d27c", 0, "daily garden vacation"),
  I("b_bintang", "Tas Bintang Mini", 5, "bag", "hand", "#c7b1f6", "#ffe08a", 50, "princess friend"),
  I("b_jerami", "Tas Jerami Pantai", 9, "bag", "hand", "#e8c48b", "#ff9d8a", 45, "vacation"),

  I("a_pita", "Pita Besar", 5, "head", "bow", "#f77fab", "#ffd9e6", 0, "pink garden friend"),
  I("a_baret", "Baret Seniman", 5, "head", "beret", "#c1956f", "#9c714d", 0, "school daily"),
  I("a_tiara", "Tiara Safir", 7, "head", "tiara", "#f3cc6e", "#8c9bff", 0, "princess"),
  I("a_topi", "Topi Sporty", 6, "head", "cap", "#b3cff5", "#6f9be0", 0, "sport"),
  I("a_topipantai", "Topi Jerami Lebar", 9, "head", "sunhat", "#eccb92", "#f7cd55", 0, "vacation garden"),
  I("a_bunga", "Jepit Bunga Taman", 5, "head", "flowerpin", "#fff6e3", "#f0b060", 0, "garden daily"),
  I("a_mahkotabunga", "Mahkota Bunga", 5, "head", "crownflower", "#ffaac6", "#fff3b8", 60, "garden princess friend"),
  I("a_tidur", "Bando Awan", 2, "head", "cloudband", "#ffffff", "#bcc6ff", 35, "sleep"),
  I("a_kacamata", "Kacamata Bulat", 5, "face", "round", "#c8925d", "#ffffff", 0, "school daily"),
  I("a_kacahitam", "Kacamata Hati", 9, "face", "heart", "#ff7fa8", "#ffc7da", 40, "vacation friend"),
  I("a_headphone", "Headphone Awan", 5, "neck", "headphone", "#f3efff", "#c5b5ee", 0, "sport friend"),
  I("a_medali", "Medali Juara", 6, "neck", "medal", "#f3cc6e", "#ff8fb6", 45, "sport"),
  I("r_mutiara", "Bros Mutiara", 5, "brooch", "pearl", "#fff8f0", "#f0cc74", 0, "eid princess"),
  I("r_kupu", "Bros Kupu-kupu", 5, "brooch", "butterfly", "#9fd9ff", "#c99cf4", 30, "garden friend"),
  I("r_bulan", "Bros Bulan Bintang", 5, "brooch", "moon", "#f3cc6e", "#ffffff", 40, "eid sleep"),
  I("r_mawar", "Bros Mawar", 5, "brooch", "rose", "#ff86ab", "#a7cf8f", 30, "garden pink"),
  I("t_kamera", "Kamera Saku", 5, "hand", "camera", "#e9e4ee", "#4d4658", 0, "vacation garden"),
  I("t_palet", "Palet Lukis", 5, "hand", "palette", "#eec795", "#e0637d", 0, "school"),
  I("t_buku", "Buku Cerita", 5, "hand", "book", "#7d5a86", "#f3cc6e", 0, "school"),
  I("t_buket", "Buket Bunga", 5, "hand", "bouquet", "#ff9fbd", "#fff0b0", 30, "garden eid princess"),
];
export const ITEM: Record<string, Item> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

export type CharDef = { id: string; name: string; color: string; dark: string; skin: string; icon: string; traits: [string, string][]; desc: string; outfit: Outfit; pose: string; scale?: number };
const O = (h: string, g: string, s: string, x: Outfit = {}): Outfit => ({ hijab: { id: h }, gown: { id: g }, shoes: { id: s }, ...x });
export const CHARS: CharDef[] = [
  { id: "aisyah", name: "Aisyah", color: "#ee6fa3", dark: "#c23b78", skin: "#ffd3b8", icon: "heart", pose: "heart", desc: "Lembut, penyayang, dan suka fashion.", traits: [["heart", "Lembut"], ["book", "Penyayang"], ["flower", "Suka Fashion"]], outfit: O("h_pashmina", "g_mawar", "s_flat", { bag: { id: "b_quilt" }, head: { id: "a_pita" } }) },
  { id: "khadijah", name: "Khadijah", color: "#b98457", dark: "#8a5a34", skin: "#ffd6bb", icon: "book", pose: "think", desc: "Cerdas, gemar membaca, dan suka belajar.", traits: [["book", "Cerdas"], ["bulb", "Rasa Ingin Tahu"], ["flask", "Suka Belajar"]], outfit: O("h_square", "g_kotak", "s_boots", { outer: { id: "o_rompi" }, bag: { id: "b_ransel" }, head: { id: "a_baret" }, face: { id: "a_kacamata" }, hand: { id: "t_buku" } }) },
  { id: "fatimah", name: "Fatimah", color: "#9a6fd8", dark: "#6d43ad", skin: "#ffd2b6", icon: "crown", pose: "present", desc: "Kreatif, suka mendesain dan mendekorasi.", traits: [["crown", "Kreatif"], ["palette", "Suka Mendesain"], ["gem", "Suka Dekorasi"]], outfit: O("h_syari", "g_lavender", "s_putri", { head: { id: "a_tiara" } }) },
  { id: "maryam", name: "Maryam", color: "#5f97dd", dark: "#326ab3", skin: "#fccfae", icon: "ball", pose: "cheer", desc: "Aktif, energik, dan suka petualangan.", traits: [["ball", "Aktif"], ["run", "Suka Olahraga"], ["mountain", "Suka Petualangan"]], outfit: O("h_sport", "g_sporty", "s_sneaker", { outer: { id: "o_varsity" }, bag: { id: "b_ransel2" }, head: { id: "a_topi" }, neck: { id: "a_headphone" } }) },
  { id: "zara", name: "Zara", color: "#87a045", dark: "#5c7327", skin: "#d99a72", icon: "camera", pose: "camera", desc: "Suka fotografi dan alam.", traits: [["camera", "Suka Fotografi"], ["leaf", "Pecinta Alam"], ["friends", "Mudah Berteman"]], outfit: O("h_segitiga", "g_kebun", "s_boots", { bag: { id: "b_selempang" }, head: { id: "a_bunga" }, hand: { id: "t_kamera" } }) },
  { id: "nabila", name: "Nabila", color: "#e5a02f", dark: "#ad7010", skin: "#fccca6", icon: "palette", pose: "paint", desc: "Suka seni, memasak, dan merawat tanaman.", traits: [["palette", "Seni & Kreatif"], ["cupcake", "Suka Memasak"], ["pot", "Merawat Tanaman"]], outfit: O("h_mentari", "g_peach", "s_flat", { head: { id: "a_topipantai" }, hand: { id: "t_palet" } }) },
];
/** NPC tambahan (tidak dapat dipilih) */
export const EXTRA: CharDef[] = [
  { id: "ibu", name: "Ibu", color: "#c9789c", dark: "#93476a", skin: "#fbcca9", icon: "heart", pose: "idle", desc: "Ibu yang hangat dan sabar.", traits: [], scale: 1.18, outfit: { hijab: { id: "h_syari", a: "#d9a0b8" }, gown: { id: "g_zamrud", a: "#efd9e2", b: "#c98aa6", p: "floral" }, shoes: { id: "s_flat", a: "#c98aa6" } } },
  { id: "guru", name: "Bu Guru", color: "#4fa9a5", dark: "#2c7572", skin: "#f3bd95", icon: "book", pose: "idle", desc: "Bu Guru yang ramah.", traits: [], scale: 1.18, outfit: { hijab: { id: "h_square", a: "#7fcac4" }, gown: { id: "g_kebun", a: "#e9f7f4", b: "#4fa9a5", p: "leaf" }, face: { id: "a_kacamata" }, shoes: { id: "s_sekolah" } } },
];
export const charDef = (id: string) => [...CHARS, ...EXTRA].find((c) => c.id === id) || CHARS[0];

const itemCols = (c: string) => c;
export const SWATCH = ["#f48fb4", "#ffb9d0", "#e0559c", "#b9a0e6", "#8f74d6", "#8fb8ea", "#74d3cd", "#6fc3ab", "#93a563", "#f7cd55", "#ffb59b", "#f3e3cb", "#c49a78", "#ffffff", "#9b8fa8"].map(itemCols);

/** Item gratis selalu dimiliki */
export const isOwned = (owned: string[], id: string) => !!ITEM[id] && (ITEM[id].price === 0 || owned.includes(id));

/**
 * Validasi keamanan busana. Mengembalikan outfit yang PASTI tertutup:
 * hijab & gamis selalu ada, slot cocok, dan konflik antar-mesh diselesaikan.
 */
export function validateOutfit(o: Outfit): { ok: boolean; issues: string[]; outfit: Outfit } {
  const issues: string[] = []; const out: Outfit = {};
  for (const k of Object.keys(o || {}) as Slot[]) {
    const p = o[k]; if (!p) continue; const it = ITEM[p.id];
    if (!it) { issues.push("Item tidak dikenal: " + p.id); continue; }
    if (it.slot !== k) { issues.push(it.name + " tidak cocok untuk slot " + k); continue; }
    const hex = (c?: string) => (c && /^#[0-9a-f]{6}$/i.test(c) ? c : undefined);
    out[k] = { id: p.id, a: hex(p.a), b: hex(p.b), p: p.p };
  }
  if (!out.hijab) { issues.push("Hijab wajib dipakai"); out.hijab = { id: "h_square" }; }
  const hj = ITEM[out.hijab.id].o;
  if (hj.front > 0.82 || hj.side > 0.88) { issues.push("Hijab harus menutup dada"); out.hijab = { id: "h_square" }; }
  if (!out.gown) { issues.push("Pakaian panjang wajib dipakai"); out.gown = { id: "g_kebun" }; }
  if (!out.shoes) out.shoes = { id: "s_flat" };
  if (out.outer && ITEM[out.outer.id].style === "cape" && out.bag && ITEM[out.bag.id].style === "back") { issues.push("Ransel dilepas agar jubah terpasang rapi"); delete out.bag; }
  return { ok: issues.length === 0, issues, outfit: out };
}
