> **Diselaraskan 2026-12-30:** bila dokumen ini berbeda dari `ep02_story_blueprint_final.md` atau `ep02_scene_breakdown.md`, kedua dokumen itu yang berlaku (durasi 11:00, pesan foto baru, Ayah yang menemukan foto, tanpa foto sepia). Nomor adegan lama di bawah tidak sama dengan yang baru.

# EP02 — ANIMATION REUSE MAP
## *DESA YANG TIDAK PERNAH ADA*

- **Repository:** `https://github.com/rohmanaa/yt-mistery` (`main`)
- **Lokasi Sistem Terkonfirmasi (`README.md`):** `src/characters/shared/` (builder, rig, animasi)

> **Pemberitahuan Kejujuran Verifikasi:**
> Subfolder `src/characters/shared/` tidak dapat dibaca secara langsung dalam sesi audit jarak jauh (`PERMISSION_DENIED`). Sesuai aturan proyek untuk **tidak mengarang nama fungsi animasi yang belum diverifikasi**, kolom *Nama Fungsi/Animasi Aktual* diberi penanda **`[PERLU VERIFIKASI LOKAL]`**. Lakukan pencocokan satu kali di repositori lokal sebelum `PROMPT 03`, dan **prioritaskan reuse** animasi yang sudah ada.

---

## 1. Inventaris 14 Kebutuhan Animasi Minimum

| Kategori Animasi | Nama Fungsi / Key Aktual | Path File untuk Dicek | Karakter Pengguna | Status Kesiapan | Catatan Penyesuaian EP02 |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **Idle** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Ari, Lina, Ayah, Ibu, Warga Tua, Warga Desa | Perlu Cek | Untuk **Warga Desa** (`S02`, `S05`), kurangi amplitudo napas/gerak agar terasa sedikit kaku. |
| **Walk** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Semua karakter | Perlu Cek | *Warga Tua* menggunakan kecepatan lebih lambat + kemiringan torso sedikit bungkuk. |
| **Run** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Ari, Lina, Ayah, Ibu | Perlu Cek | Digunakan untuk pelarian intens dari desa rusak ke jalan utama (`S14–S15`). |
| **Turn** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Semua karakter | Perlu Cek | Dapat dicapai dengan interpolasi rotasi `rotation.y` pada `TimelineController` jika tidak ada klip khusus. |
| **Look** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Semua karakter | Perlu Cek | Penting untuk gerak kepala Ari/Lina mengamati sekitar (`S01`, `S05`, `S10`, `S15`). |
| **Point** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Ari, Ayah, Warga Tua | Perlu Cek | Warga Tua menunjuk belakang rumah (`S03`); Ari menunjuk jejak kaki (`S06`). |
| **Surprise** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Ari, Lina, Ayah, Ibu | Perlu Cek | Reaksi saat siluet muncul (`S05`), pintu terbuka (`S12`), desa rusak (`S14`), foto terakhir (`S16`). |
| **Scared / Recoil** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Ari, Lina, Ayah, Ibu | Perlu Cek | Mundur setengah langkah saat melihat **enam bayangan** (`S13`). |
| **Crouch** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Ari, Ayah, Lina | Perlu Cek | Memeriksa jejak kaki bawah jendela (`S06`) dan celah pintu tersembunyi (`S09`). |
| **Door Interaction** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Ari, Lina, Ayah | Perlu Cek | Membuka pintu basement (`S09`) dan mencoba menarik pintu depan terkunci (`S12`). |
| **Window Interaction** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Ari, Lina, Ayah, Ibu | Perlu Cek | Menyibak tirai (`S05`) dan memanjat keluar jendela belakang (`S14`). Jika klip memanjat tidak ada, gunakan *transition cut* cepat. |
| **Hold Item** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Ibu, Ari | Perlu Cek | Ibu memegang foto lama (`S07`); Ari mengangkat foto baru di mobil (`S16`). |
| **Carry Lantern** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Ari, Warga Tua, Warga Desa | Perlu Cek | Menahan posisi lengan kanan/kiri memegang lentera saat berjalan (`S02`, `S03`, `S10`). |
| **Group Movement** | `[PERLU VERIFIKASI LOKAL]` | `src/characters/shared/` | Keluarga (4) / Warga (3–5) | Perlu Cek | Orkestrasi posisi lewat `TimelineController` + variasi *phase offset* agar langkah keluarga tidak identik seperti robot (sebaliknya, *phase* dibuat hampir serempak untuk Warga Desa). |

---

## 2. Pemetaan Animasi ke Adegan (`S01`–`S16`)

| Kode | Adegan | Animasi Utama yang Dipakai |
| :--- | :--- | :--- |
| `S01` | Gerbang Desa Rancamaya | `Walk`, `Look`, `Turn`, `Group Movement` |
| `S02` | Sambutan Warga | `Idle` (kaku untuk warga), `Walk`, `Carry Lantern`, `Look` |
| `S03` | Peringatan Warga Tua | `Idle` (bungkuk), `Point`, `Carry Lantern`, `Turn`, `Look` |
| `S04` | Malam Pertama: Langkah Kaki | `Idle`, `Turn`, `Look`, `Surprise` (ringan) |
| `S05` | Sosok di Luar Jendela | `Walk`, `Window Interaction` (sibak tirai), `Look`, `Surprise`, `Idle` (siluet warga) |
| `S06` | Jejak Kaki Pagi Hari | `Walk`, `Crouch`, `Point`, `Look` |
| `S07` | Foto Penghuni Lama | `Idle`, `Hold Item`, `Look` |
| `S08` | Malam Kedua: Ketukan | `Idle`, `Look`, `Turn`, `Surprise`, `Scared / Recoil` (ringan) |
| `S09` | Pintu Tersembunyi | `Walk`, `Crouch`, `Door Interaction`, `Look` (+ trigger `SixthSenseSystem`) |
| `S10` | Ruang Bawah Tanah | `Walk` (turun tangga), `Carry Lantern`, `Look`, `Turn`, `Surprise` |
| `S11` | Malam Ketiga: Sunyi Total | `Idle` (tegang), `Look`, `Group Movement` (berkumpul) |
| `S12` | Pintu Terbuka & Kepungan | `Turn`, `Door Interaction` (tarik pintu terkunci), `Surprise`, `Scared / Recoil` |
| `S13` | Enam Bayangan di Dinding | `Idle` (membeku), `Look`, `Surprise`, `Scared / Recoil`, `Group Movement` |
| `S14` | Jendela Terbuka & Desa Rusak | `Surprise`, `Window Interaction`, `Turn`, `Look`, `Run` (mulai) |
| `S15` | Pelarian & Desa Menghilang | `Run`, `Group Movement`, `Turn`, `Look`, `Surprise` |
| `S16` | Twist Terakhir di Mobil | `Idle` (duduk/kabin), `Hold Item`, `Look`, `Surprise` (tertahan) |

---

## 3. Prinsip Reuse Tanpa Mengubah Sistem Global
- **Dilarang** memodifikasi file animasi global di `src/characters/shared/` hanya demi satu shot EP02.
- Jika ada gestur kecil yang belum tersedia (misalnya *panjat jendela* di `S14` atau *duduk di mobil* di `S16`), selesaikan melalui **pose override lokal di `episode-02-village/`** atau **framing kamera / cut cepat** pada `TimelineController`.
