> **Diselaraskan 2026-12-30:** bila dokumen ini berbeda dari `ep02_story_blueprint_final.md` atau `ep02_scene_breakdown.md`, kedua dokumen itu yang berlaku (durasi 11:00, pesan foto baru, Ayah yang menemukan foto, tanpa foto sepia). Nomor adegan lama di bawah tidak sama dengan yang baru.

# EP02 — ASSET AUDIT & PRODUCTION READINESS
## *DESA YANG TIDAK PERNAH ADA*

> **Status Audit Repositori (`rohmanaa/yt-mistery`, branch `main`, 124 commit):**
> - **Terverifikasi langsung:** Struktur root repositori, daftar 6 subfolder `docs/`, dan seluruh peta arsitektur dari `README.md`.
> - **Perlu Verifikasi Lokal (`BELUM DIVERIFIKASI`):** Isi file di dalam `docs/*`, `src/episodes/episode-01-hotel/`, `src/episodes/episode-02-village/`, `src/characters/`, `src/systems/`, dan `public/assets/audio/` tidak dapat dibuka dari sesi browser audit (`PERMISSION_DENIED`). Seluruh item di bawah dibedakan secara tegas antara yang **terkonfirmasi ada di arsitektur `README.md`** dan yang **harus diverifikasi langsung di clone lokal sebelum PROMPT 02**.

---

## 1. Hasil Audit Arsitektur Repositori

Dari `README.md` dan halaman root `https://github.com/rohmanaa/yt-mistery`:

- **Tech Stack:** HTML5, CSS3, Vanilla JavaScript (ES Modules), **Three.js 0.160.0** (dimuat dari jsDelivr). Tanpa build step / tanpa framework.
- **Pola Aset:** Seluruh model dan tekstur bersifat **prosedural lewat kode** (`src/core/AssetManager.js`) — tidak menggunakan file model 3D eksternal (`.glb`/`.obj`).
- **Sistem Skala:** `1 unit = 1 blok arsitektur`. Karakter dibangun dalam blok karakter (`Ari ≈ 8`, `Lina ≈ 7`, `Petugas ≈ 9`) lalu diskalakan `0.25`.
- **Pola Episode:** Satu engine untuk semua episode; folder `src/episodes/episode-02-village/` **sudah terdaftar** di peta arsitektur `README.md`.
- **Workflow Pratinjau & Rekam:** Fitur **"Layar bersih"** → **"Putar semua shot"** → rekam layar; mode kualitas **hemat** menonaktifkan shadow, bloom, refleksi, dan DoF.

---

## 2. Aset & Sistem yang Terkonfirmasi Tersedia / Dapat Digunakan Kembali

| Kategori | Path / Modul (berdasarkan `README.md`) | Status | Penggunaan di EP02 |
| :--- | :--- | :---: | :--- |
| **Core Engine** | `src/core/Engine.js`, `Camera`, `Lighting`, `SceneManager`, `Scene`, `AssetManager` | Terkonfirmasi | Fondasi render, lighting malam/senja, kamera sinematik |
| **Systems** | `src/systems/AudioManager.js`, `TimelineController.js`, `SixthSenseSystem.js`, `EffectsManager.js` | Terkonfirmasi | Kontrol durasi 8:45, ambien/Foley, intuisi Lina (`S09`), kabut/debu/bloom |
| **Protagonis: Ari** | `src/characters/ari/` | Terkonfirmasi | Dipakai utuh tanpa mengubah proporsi, anatomi, atau identitas |
| **Protagonis: Lina** | `src/characters/lina/` | Terkonfirmasi | Dipakai utuh termasuk `SixthSenseSystem` dengan batasan proyek |
| **Shared Rig & Animasi** | `src/characters/shared/` (builder, rig, animasi) | Terkonfirmasi (isi daftar animasi perlu cek lokal) | Basis animasi jalan, idle, menoleh, lari, dan rig karakter pendukung |
| **Komponen Environment Dasar** | `src/components/environment/` (dinding, pintu, jendela, lampu, furnitur) | Terkonfirmasi | Kerangka rumah baru, pintu depan/basement, jendela belakang, lentera |
| **Folder Episode 02** | `src/episodes/episode-02-village/` | Terkonfirmasi ada di peta | Tempat konfigurasi `episode.config.js` EP02 (isi perlu cek lokal) |
| **Audio Opsional** | `public/assets/audio/` | Terkonfirmasi | Registrasi SFX/ambien khusus EP02 (isi file existing perlu cek lokal) |

---

## 3. Checklist Verifikasi Lokal (Sebelum Memulai PROMPT 02)

Karena subfolder kode & dokumen tidak bisa dibaca penuh dalam audit jarak jauh, lakukan pengecekan lokal terhadap file berikut:
- [ ] `docs/characters/` — Character Bible & Character Abilities (pastikan batasan pasti *indra keenam* Lina dan aturan tidak mengubah proporsi Ari/Lina).
- [ ] `docs/asset-manifest/` — Daftar properti & tekstur prosedural yang sudah ada.
- [ ] `docs/production/WORKFLOW.md` — Standar QA, shot list, dan ekspor produksi.
- [ ] `docs/architecture/` & `docs/cinematic/` — Konvensi kamera, lighting preset, dan penamaan shot.
- [ ] `src/episodes/episode-01-hotel/` — Struktur `episode.config.js` Episode 1 sebagai referensi utama.
- [ ] `src/episodes/episode-02-village/` — Periksa apakah sudah ada konfigurasi placeholder atau kode awal.
- [ ] `src/characters/shared/` — Inventaris pasti animasi yang sudah tersedia (idle, walk, run, look, crouch, door interact, hold item, scared/recoil).

---

## 4. Aset & Kebutuhan Baru untuk Episode 02

### A. Karakter Pendukung (Prioritas P0 — Tinggi)
Gunakan `src/characters/shared/` builder dan skala `0.25` (setara `Petugas ≈ 9` blok untuk dewasa) agar konsisten dengan Ari (`≈ 8`) dan Lina (`≈ 7`).
1. **Model Ayah** — Dewasa, jaket panjang krem/cokelat, janggut tipis, ekspresi tenang/tegang.
2. **Model Ibu** — Dewasa, hijab merah maroon, pakaian cokelat gelap hangat.
3. **Model Warga Tua (1 varian utama)** — Postur sedikit bungkuk, pakaian gelap tradisional desa, lentera opsional.
4. **Model Warga Desa (3–5 varian recolor/siluet)** — Untuk sambutan (`S02`) dan siluet luar jendela (`S05`); bisa memakai *shared base mesh* + variasi warna agar ringan.
5. **Efek / Proxy Enam Bayangan (`S13`)** — 4 bayangan berasal dari rig keluarga + **2 shadow/silhouette proxy** tambahan di dinding (hemat performa).

### B. Environment Baru (Prioritas P0 — Tinggi)
1. **Gerbang & Papan Kayu "DESA RANCAMAYA"** (`S01`, `S15`).
2. **Eksterior Desa — State Normal/Ramah** (`S01–S03`, `S05`): 4–6 rumah voxel sederhana, jalan tanah berkabut, lentera oranye hangat.
3. **Eksterior Desa — State Rusak/Kosong** (`S14–S15`): Versi bobrok/runtuh dari rumah yang sama (atau toggle visibilitas/swap blok atap, papan miring, tanpa lentera).
4. **Interior Rumah Keluarga** (`S04–S09`, `S11–S14`): Ruang tengah, pintu depan (animasi terkunci/goyang), **jendela belakang** (bisa dibuka otomatis + tirai), sudut pintu tersembunyi.
5. **Ruang Bawah Tanah / Basement** (`S10`, `S12`): Tangga batu/kayu turun, ruang sempit lembap, dinding khusus simbol.
6. **Jalan Utama & Interior Mobil** (`S15–S16`): Jalan aspal/tanah malam berkabut + interior kabin mobil untuk adegan *twist* terakhir (bisa menggunakan kotak kabin voxel sederhana + *dashboard glow* biru).

### C. Properti Baru (Prioritas P1 — Sedang)
1. **Foto Penghuni Lama (Sepia)** (`S07`) — Tekstur kanvas prosedural / gambar khusus menampilkan 5 orang + teks: *"Tinggal di rumah ini sampai malam ketiga ..."*.
2. **Foto Baru Keluarga (Twist)** (`S16`) — Tekstur kanvas/gambar menampilkan Ari, Lina, Ayah, Ibu di depan rumah rusak + teks: *"DESA INI MASIH ADA UNTUKMU. KALIAN AKAN SELALU PUNYA TEMPAT DI SINI."*.
3. **Decal / Tekstur Dinding Basement** (`S10`) — Simbol mata melingkar, cap telapak tangan, tulisan *"JANGAN BIARKAN MEREKA KELUAR"*.
4. **Jejak Kaki Berlumpur** (`S06`) — Decal/blok datar tipis di bawah jendela belakang.
5. **Lentera Minyak Genggam** (`S02`, `S10`) — Cek apakah sudah ada di `src/characters/ari/` atau `src/components/environment/`.
6. **Ransel Ari & Lina** (`S01`, `S15`) — Verifikasi dari `gear` existing di `src/characters/`.

### D. Audio & Ambien (Prioritas P1 — Sedang)
Didaftarkan di `public/assets/audio/` dan konfigurasi `audio` Episode 2:
- Ambien desa senja / angin lembut (`S01–S03`).
- Langkah kaki mengelilingi rumah di atas tanah/kerikil (`S04`).
- Ketukan kayu/kaca yang berevolusi makin dekat (`S08`).
- *Sting* rendah / dengung tipis untuk `SixthSenseSystem` Lina (`S09`).
- **Silence drop** total (`S11`).
- Derit pintu basement & pintu depan terkunci (`S12`).
- *Sub-bass* menahan napas saat **enam bayangan** muncul (`S13`).
- Suara angin kencang / jendela terbuka & napas lari (`S14–S15`).
- Dengung mesin mobil dingin + *final sting* (`S16`).

---

## 5. Urutan Prioritas Produksi (Rekomendasi PROMPT 02+)
1. **P0 (Blocker Visual & Cerita):** Karakter Ayah & Ibu, warga siluet, rumah + jendela belakang + pintu basement, dua state desa (normal vs. rusak), dua tekstur foto kunci, mural dinding basement, dan proxy **enam bayangan**.
2. **P1 (Atmosfer & Kontinuitas):** Gerbang *"DESA RANCAMAYA"*, jejak kaki lumpur, interior mobil, preset lighting (senja hangat / malam biru dingin / basement lentera), dan daftar audio/Foley.
3. **P2 (Polish):** Debu halus saat ketukan, animasi tirai bergoyang, kabut berlapis (*volumetric feel*), variasi properti minor desa.
