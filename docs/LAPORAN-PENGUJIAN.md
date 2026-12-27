# Laporan Pengujian

Hasil akhir: **53 dari 53 PASS**, dijalankan otomatis (Playwright) pada build production `dist/index.html`.

Lingkungan: Chromium headless Linux, render perangkat lunak (SwiftShader), 1100x620. Karena tanpa GPU, simulasi dipercepat dan **FPS perangkat asli tidak diukur**.

| No | Pengujian | Status | Catatan |
|---|---|---|---|
| 1 | Menu utama terbuka | PASS |  |
| 2 | Pilihan karakter: 6 karakter dapat difokus | PASS |  |
| 3 | Main baru + intro | PASS |  |
| 4 | PC: WASD jalan, Shift lari | PASS | walk,run, dz=4.7 |
| 5 | Lompat (Spasi) & mendarat | PASS | 0.82 -> -0.02 |
| 6 | Tidak menembus air mancur & gedung | PASS | (0.0,3.2) (-14.3,-12.5) |
| 7 | Kamera orbit, zoom, collision | PASS | ray=0.33 |
| 8 | Animasi dasar (13 klip) | PASS | 13 pose unik |
| 9 | NPC bergerak mandiri | PASS | 4 NPC |
| 10 | Dialog NPC, ajak jalan, persahabatan | PASS | zara |
| 11 | Bermain bersama: kartu ingatan | PASS |  |
| 12 | Masuk & jelajah: studio | PASS | 12 interaksi |
| 13 | Masuk & jelajah: salon | PASS | 20 interaksi |
| 14 | Masuk & jelajah: house | PASS | 50 interaksi |
| 15 | Masuk & jelajah: mall | PASS | 24 interaksi |
| 16 | Masuk & jelajah: school | PASS | 49 interaksi |
| 17 | Masuk & jelajah: kingdom | PASS | 12 interaksi |
| 18 | Masuk & jelajah: castle | PASS | 12 interaksi |
| 19 | Masuk & jelajah: beach | PASS | 25 interaksi |
| 20 | Masuk & jelajah: beachhouse | PASS | 13 interaksi |
| 21 | Ganti busana + validasi + simpan outfit | PASS | koin cukup |
| 22 | Seluruh busana memenuhi aturan kesopanan | PASS | 70 item; outfit kosong ditolak |
| 23 | Belanja: koin berkurang, item masuk koleksi | PASS | 500>440>410 |
| 24 | Koleksi: filter, favorit, pakai, lepas, ganti nama, hapus | PASS | Gaya Rapi |
| 25 | Pintu, lemari, kulkas terbuka/tertutup | PASS | Buka Pintu > Tutup Pintu |
| 26 | Duduk, bersantai & berdiri | PASS | relax |
| 27 | Memasak sampai matang | PASS |  |
| 28 | Makan, cuci tangan, bak busa, tidur | PASS | siang berganti sore |
| 29 | Bersih-bersih: sapu 5 debu | PASS |  |
| 30 | Berkebun: tanam, siram, panen | PASS | bunga dipanen |
| 31 | Ambil & letakkan mainan | PASS | Boneka Kelinci |
| 32 | Dekorasi: seret, putar, warna, simpan, tambah, wallpaper | PASS | geser 0.9 m |
| 33 | Belajar: Berhitung | PASS |  |
| 34 | Belajar: Susun kata | PASS |  |
| 35 | Belajar: Siapkan tas | PASS |  |
| 36 | Belajar: Puzzle | PASS |  |
| 37 | Belajar: Menggambar | PASS |  |
| 38 | Belajar: Membaca | PASS |  |
| 39 | Ayunan & seluncuran | PASS |  |
| 40 | Salon: parfum & spa | PASS |  |
| 41 | Pesta Putri (menari bersama) | PASS |  |
| 42 | Pantai: istana pasir, kerang, gol | PASS | gol 1 |
| 43 | Foto matahari terbenam tersimpan | PASS |  |
| 44 | Pembuat cerita: buat, simpan, buka & putar | PASS | 2 adegan |
| 45 | Fashion Challenge memberi bintang & hadiah | PASS | 3 bintang |
| 46 | Hadiah harian & misi | PASS | 800>830 |
| 47 | Ganti karakter saat bermain | PASS |  |
| 48 | Pengaturan audio, kualitas, simpan, cadangan, GLB | PASS | GLB 1.2 MB, ber-rig, 9 animasi |
| 49 | Pulihkan cadangan, tolak berkas salah | PASS |  |
| 50 | Reload: Lanjutkan memuat progres & posisi | PASS | 830, castle, 1 |
| 51 | Jeda & kembali ke menu | PASS |  |
| 52 | Tidak ada kebocoran memori GPU saat 10x pindah | PASS | geometri 89>90, tekstur 93>94 |
| 53 | Tanpa galat JavaScript | PASS | 0 galat |

## Uji sentuh (844x390, emulasi Android)

| Pengujian | Status |
|---|---|
| Joystick virtual menggerakkan karakter | PASS |
| Pinch zoom | PASS |
| Geser untuk memutar kamera | PASS |
| Tombol lompat | PASS |

## Belum diuji

- FPS pada ponsel Android kelas menengah dan perangkat nyata lain (target 30/60 FPS belum terverifikasi).
- Kualitas musik dan efek suara lewat speaker (pengaturannya diuji, bunyinya tidak didengarkan).
- Safari/iOS dan Firefox.
