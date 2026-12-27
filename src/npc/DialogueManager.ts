/** Dialog berbasis tombol (tanpa ketik bebas). */
export type Choice = { id: string; text: string; icon: string };
export const HELLO: Record<string, string[]> = {
  aisyah: ["Assalamu'alaikum! Bajumu manis sekali hari ini.", "Senang bertemu denganmu! Mau tampil serasi denganku?"], khadijah: ["Assalamu'alaikum! Aku baru selesai membaca buku seru.", "Tahukah kamu? Lebah menari untuk memberi tahu letak bunga!"],
  fatimah: ["Assalamu'alaikum! Aku sedang mencari ide desain baru.", "Warna lavender dan emas cocok sekali, ya!"], maryam: ["Assalamu'alaikum! Ayo bergerak, hari ini cerah!", "Aku suka sekali menendang bola di pantai."],
  zara: ["Assalamu'alaikum! Cahaya hari ini bagus untuk foto.", "Tadi aku melihat kupu-kupu cantik di taman."], nabila: ["Assalamu'alaikum! Tanamanku mulai berbunga.", "Aku ingin membuat kue bolu pelangi. Mau bantu?"],
  ibu: ["Assalamu'alaikum, Sayang. Ibu senang kamu di rumah.", "Terima kasih sudah membantu Ibu, ya."], guru: ["Assalamu'alaikum! Siap belajar hal baru hari ini?", "Pertanyaanmu bagus. Teruslah ingin tahu!"],
};
export const REPLY: Record<string, string> = { hello: "Halo juga! Aku senang sekali kamu menyapa.", follow: "Ayo! Aku ikut denganmu.", stop: "Seru sekali! Sampai jumpa lagi, ya.", hug: "Terima kasih! Kamu teman yang baik.", family: "Rumah jadi rapi dan hangat kalau kita kompak!" };
export const choices = (id: string, following: boolean): Choice[] => id === "ibu"
  ? [{ id: "hello", text: "Assalamu'alaikum, Bu!", icon: "wave" }, { id: "cook", text: "Ayo memasak bersama!", icon: "pan" }, { id: "read", text: "Bacakan cerita, yuk!", icon: "book" }, { id: "clean", text: "Aku bantu beres-beres!", icon: "broom" }, { id: "family", text: "Makan bersama keluarga", icon: "heart" }, { id: "photo", text: "Foto keluarga", icon: "camera" }]
  : [{ id: "hello", text: "Halo!", icon: "wave" }, { id: "play", text: "Ayo bermain!", icon: "play" }, { id: "read", text: "Mau membaca bersama?", icon: "book" }, { id: "study", text: "Belajar bersama, yuk!", icon: "bulb" }, { id: "cook", text: "Ayo memasak!", icon: "pan" }, { id: "photo", text: "Foto bersama!", icon: "camera" }, following ? { id: "stop", text: "Sampai jumpa!", icon: "wave" } : { id: "follow", text: "Kita jalan-jalan, yuk!", icon: "friends" }, { id: "visit", text: "Main ke rumahku!", icon: "home" }];
