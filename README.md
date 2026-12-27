# Muslimah Fashion Adventure 3D
Create Your Style, Explore Your World! Created by: widodo guru sd

## Instalasi, menjalankan, dan build
Butuh Node.js 20 atau lebih baru.

    npm install
    npm run dev       # mode pengembangan
    npm run build     # hasil: dist/index.html
    npm run preview   # mencoba hasil build

`dist/index.html` adalah satu berkas mandiri (kode, font, dan pembuat aset ada di dalamnya). Unggah ke hosting statis mana pun. Setelah halaman termuat, permainan tidak memerlukan internet.

## Kontrol
| Aksi | PC | Android / tablet |
|---|---|---|
| Bergerak | WASD / panah, atau klik tanah | Joystick, atau ketuk tanah |
| Lari | Shift | Tombol lari, atau dorong joystick melewati tepi |
| Lompat | Spasi | Tombol lompat |
| Interaksi | E, atau klik objek | Tombol interaksi, atau ketuk objek |
| Kamera | Geser mouse, roda untuk zoom, C untuk reset | Geser layar, cubit untuk zoom |
| Foto / Peta / Jeda | P / M / Esc | Tombol di layar |
| Pindahkan mainan & perabot | Seret | Seret |

## Sistem penyimpanan
- IndexedDB `muslimah-fashion-adventure`: store `save` (progres, koin, koleksi, outfit, layout rumah, cerita) dan `photos` (album).
- localStorage `mfa3d-settings`: audio, kamera, kualitas grafik, dan kontrol.
- Autosave berjalan setelah setiap perubahan dan saat halaman ditutup. Simpan manual ada di menu Jeda dan Pengaturan.
- Cadangan berupa berkas JSON. Foto album tidak ikut dalam cadangan.
- Skema memiliki versi (`SCHEMA` di `src/core/SaveManager.ts`); `migrate()` menaikkan data lama dan menolak berkas yang tidak dikenal.

## Struktur
- `src/core`: loop, scene, aset, audio, penyimpanan
- `src/character`: skeleton, busana, animasi, kontrol
- `src/world`: toolkit geometri, furnitur, lingkungan, dan 10 area
- `src/interaction`, `src/npc`, `src/gameplay`, `src/camera`, `src/systems` (termasuk `Pathfinding.ts`: peta navigasi A* untuk NPC dan tap-to-move)
- `src/ui`: antarmuka React
- `src/data/items.ts`: katalog busana, karakter, dan validasi kesopanan

## Aset
Semua model, tekstur, musik, dan ikon dibuat oleh kode proyek ini, sehingga folder `public/assets` tidak diperlukan. Font Baloo 2 berlisensi SIL OFL. Karakter dapat diekspor ke GLB (skeleton dan 9 animasi) dari Pengaturan untuk disunting di Blender. Pemuatan GLB buatan luar ke dalam game belum tersedia.

## Menambah busana
Tambahkan satu baris di `ITEMS` (`src/data/items.ts`). Siluet baru dibuat di `src/character/ClothingManager.ts`. `validateOutfit()` selalu memastikan hijab dan gamis terpasang.
