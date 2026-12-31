# EP02 Stage 05E, fase 1: interaksi lingkungan dan kontinuitas spasial

Lingkup fase ini: pintu depan rumah Ari. Lokasi lain (warung, pos ronda, sawah, sungai, jembatan, hutan, jaringan jalan) dan objek lain belum dikerjakan.

## Yang dibangun

| Berkas | Isi |
|---|---|
| `src/episodes/episode-02-village/environment/interaction/doors.js` | `wrapDoor()`: membungkus pivot pintu house.js menjadi objek `Door` dari `components/environment/builders.js`. Kontrak sama dengan `Interaction.js` (`value`, `target`, `apply`, `frame.pivot`, `handle`, `passable`, `dir`). Sudut buka dapat dikonfigurasi, hook suara (`onEvent`), status collision (`state().blocks`), dan `dispose()`. |
| `…/interaction/registry.js` | `InteractionRegistry`: ID stabil, posisi dunia (dari `Object3D` atau koordinat), orientasi (yaw), jarak jangkau, orientasi wajib, animHook, collision. `nearest()` dan `canUse()` dipanggil saat diminta, bukan tiap frame. |
| `…/interaction/houseDoors.js` | `registerHouseDoors()`: mendaftarkan pintu depan sebagai `ari.pintu-depan` dan menghitung titik berdiri di luar dan di dalam rumah. |
| `src/episodes/episode-02-village/interaction-viewer.js`, `interaction.html` | Showcase: tombol buka, tutup, dan ganti; bidikan luar, dalam, dan jalan; status pintu, jangkauan, dan log hook suara. |
| `tests/scenes/ep02Stage05e.test.mjs` | 15 test. |
| `qc/ep02-stage05e/` | `probe.mjs` (pemeriksaan headless di browser), tiga tangkapan layar, `report.json`. |
| `qc/ep02-acting/serve.mjs` | Parameter halaman opsional (default tetap `acting.html`). |

## Keputusan teknis

- **Pivot:** pivot pintu house.js berada di tengah tinggi daun (`y = h/2`), sehingga gagang ditempatkan di `h*0.46 - h/2` relatif terhadap pivot. Kesalahan awal menaruh gagang di ketinggian sekitar 2,7 m; test sekarang memeriksa tinggi gagang.
- **Jangkauan:** diukur dari gagang (posisi tangan), bukan dari lantai, dengan batas 1,6 m. Titik berdiri di lantai, 0,6 m di depan gagang.
- **Gagang tak terlihat:** pintu depan tidak punya gagang visual di house.js. Fase ini menambahkan titik gagang tanpa mesh agar tidak mengubah model.
- **Tidak ada renderer atau sistem pintu kedua:** kontrak dan kelas `Door` diambil dari komponen bersama. EP01 tidak diubah.

## Verifikasi

- `npm test`: **399/399 lulus** (termasuk test 05A–05D dan EP01 dari origin).
- Mutasi: membuat rotasi pintu nol membuat dua test gagal; setelah dikembalikan, semua lulus.
- Browser sungguhan (Chromium dari paket npm): `interaction.html` dimuat tanpa error. Probe membuka dan menutup pintu, dengan event berurutan `mulai-buka`, `terbuka`, `mulai-tutup`, `tertutup`. Jangkauan dari luar menghadap pintu: `ok` (1,42 m dari gagang). Menghadap arah lain: `arah`.
- Tangkapan layar pintu tertutup dan terbuka sudah saya periksa: daun berayun dari engsel dan memperlihatkan interior.

## Yang belum

- **Jendela, tirai, sakelar lampu, furnitur, objek warung:** belum. Hanya pintu depan yang punya engsel di house.js.
- **Pintu bawah tanah:** belum didaftarkan karena belum punya pivot di house.js.
- **Konektivitas navigasi:** belum diuji dengan `NavGrid` (jalur dari jalan ke pintu dan dari pintu ke interior). Test saat ini hanya memeriksa titik luar dan dalam berada di sisi yang benar.
- **Karakter berjalan melewati pintu:** belum diuji; kamera dan locomotion tidak diubah.
- **Validasi kamera (collision, occlusion, cakupan kamera untuk berbagai bidikan):** belum.
- **Preview spesifikasi (15 kategori) dan video interaksi:** baru tiga tangkapan layar. Belum ada video.
- **Performa:** registry berjalan on-demand. Belum ada profil frame untuk banyak objek.
- **Tangkapan interior:** `03-pintu-dari-dalam.png` dibuat, tetapi belum saya tinjau secara terpisah.

## Masalah terbuka

- Tangkapan layar dirender pada malam hari dan sangat gelap; detail gerbang dan jalan sulit terlihat.
- Titik berdiri luar berada di dalam area teras; apakah itu sesuai dengan layout desa perlu diverifikasi visual.
