> **Diselaraskan 2026-12-30:** bila dokumen ini berbeda dari `ep02_story_blueprint_final.md` atau `ep02_scene_breakdown.md`, kedua dokumen itu yang berlaku (durasi 11:00, pesan foto baru, Ayah yang menemukan foto, tanpa foto sepia). Nomor adegan lama di bawah tidak sama dengan yang baru.

# EP02 — PRODUCTION ASSET MANIFEST
## *DESA YANG TIDAK PERNAH ADA*

- **Project:** YouTube MISTERI (*Cinematic Voxel Mystery*)
- **Repository:** `https://github.com/rohmanaa/yt-mistery` (`main`)
- **Tujuan:** Daftar master seluruh kebutuhan aset Episode 2 untuk persiapan `PROMPT 03 — Scene & Environment Production`.
- **Aturan Prioritas:**
  - **P0 (Wajib / Blocker Cerita):** Harus selesai agar alur inti, klimaks enam bayangan, dan twist foto berjalan.
  - **P1 (Atmosfer & Transisi):** Mendukung kualitas sinematik, pencahayaan, dan audio.
  - **P2 (Polish):** Sentuhan tambahan yang aman ditunda atau disederhanakan pada mode `hemat`.

---

## 1. Existing / Reusable (Terkonfirmasi di `README.md`)

| ID | Aset / Sistem | Path Referensi | Prioritas | Keterangan |
| :--- | :--- | :--- | :---: | :--- |
| `EX-01` | Core Engine & Renderer | `src/core/Engine.js`, `Scene`, `SceneManager` | **P0** | Dipakai langsung tanpa modifikasi core. |
| `EX-02` | Camera, Lighting, AssetManager | `src/core/` | **P0** | Dasar pencahayaan sinematik & pembuatan tekstur prosedural. |
| `EX-03` | TimelineController & EffectsManager | `src/systems/` | **P0** | Mengatur durasi `08:45` dan efek kabut/debu/bloom. |
| `EX-04` | AudioManager | `src/systems/AudioManager.js` | **P1** | Memuat audio opsional dari `public/assets/audio/`. |
| `EX-05` | SixthSenseSystem | `src/systems/SixthSenseSystem.js` | **P0** | Dipakai khusus untuk kepekaan Lina (`S09`, `S13`) sesuai batasan proyek. |
| `EX-06` | Karakter Ari | `src/characters/ari/` | **P0** | Dipakai 100% asli (jangan diubah/disalin). |
| `EX-07` | Karakter Lina | `src/characters/lina/` | **P0** | Dipakai 100% asli termasuk syal merah (jangan diubah/disalin). |
| `EX-08` | Shared Character Builder & Animasi | `src/characters/shared/` | **P0** | Basis pembuatan Ayah, Ibu, Warga & reuse animasi (cek nama fungsi aktual secara lokal). |
| `EX-09` | Komponen Environment Dasar | `src/components/environment/` | **P0** | Dinding, pintu, jendela, lampu, furnitur dasar. |
| `EX-10` | Folder Episode 02 | `src/episodes/episode-02-village/` | **P0** | Lokasi isolasi seluruh kode/konfigurasi khusus EP02. |

---

## 2. Existing / Needs Modification (Konfigurasi Lokal EP02 — Tanpa Ubah Global)

| ID | Aset / Komponen | Basis Existing | Prioritas | Modifikasi Lokal yang Diperlukan |
| :--- | :--- | :--- | :---: | :--- |
| `MD-01` | **Jendela Belakang** | Komponen jendela existing | **P0** | Tambahkan daun jendela berengsel untuk terbuka otomatis (`S14`) dan *mount point* tirai (`S05`). |
| `MD-02` | **Pintu Basement** | Komponen pintu existing | **P0** | Skala lebih kecil, tekstur berdebu/tersembunyi, engsel terbuka sendiri (`S12`). |
| `MD-03` | **Lentera Minyak / Desa** | Komponen lampu existing | **P0** | Tambahkan pegangan karakter & konfigurasi *warm point light* (`#ff9c42`). |
| `MD-04` | **Pintu Depan Rumah** | Komponen pintu existing | **P0** | Animasi *jiggle/shake* terkunci saat dicoba Ayah (`S12`). |

---

## 3. New / Required (Dibangun Prosedural di `src/episodes/episode-02-village/`)

| ID | Aset Baru | Kategori | Adegan | Prioritas | Catatan |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `NW-01` | **Model Ayah** | Karakter | `S01–S03`, `S06`, `S08`, `S11–S16` | **P0** | Shared rig, skala dewasa `≈ 9 × 0.25`, pakaian cokelat/krem. |
| `NW-02` | **Model Ibu** | Karakter | `S01–S03`, `S07–S08`, `S11–S16` | **P0** | Shared rig, hijab maroon, pakaian cokelat gelap. |
| `NW-03` | **Model Warga Tua** | Karakter | `S03`, `S05` (ops) | **P0** | Shared rig, postur agak bungkuk, bawa lentera. |
| `NW-04` | **Warga Desa (3–5 Varian)** | Karakter | `S02`, `S05`, `S12` | **P0** | 1 *base mesh* shared + variasi warna/aksesori. |
| `NW-05` | **Proxy Enam Bayangan (`+2`)** | Efek / Visual | `S13` | **P0** | 2 siluet datar tambahan bersama 4 bayangan keluarga = tepat **6 bayangan**. Tanpa desain final entitas. |
| `NW-06` | **Gerbang & Papan `DESA RANCAMAYA`** | Environment/Prop | `S01`, `S15` | **P0** | `CanvasTexture` resolusi tinggi, hilang saat ditoleh di `S15`. |
| `NW-07` | **Layout Desa Normal (`groupNormal`)** | Environment | `S01–S05` | **P0** | 4–6 rumah voxel utuh, jalan tanah, lentera hangat. |
| `NW-08` | **Layout Desa Rusak (`groupRuined`)** | Environment | `S14–S15` | **P0** | Koordinat **identik** dengan `groupNormal`, kondisi bobrok & tanpa lentera. |
| `NW-09` | **Interior & Eksterior Rumah Keluarga** | Environment | `S02–S09`, `S11–S14` | **P0** | Teras, halaman belakang, dinding bersih untuk `S13`, sudut pintu basement. |
| `NW-10` | **Tangga & Ruang Bawah Tanah** | Environment/Prop | `S10`, `S12` | **P0** | Balok tangga batu + ruang lembap sempit. |
| `NW-11` | **Mural Dinding Basement** | Prop / Decal | `S10` | **P0** | Simbol mata, cap telapak tangan, tulisan **`JANGAN BIARKAN MEREKA KELUAR`**. |
| `NW-12` | **Foto Penghuni Lama (Sepia)** | Prop / Texture | `S07` | **P0** | ≥ `1024×1024 px`, 5 orang + **`Tinggal di rumah ini sampai malam ketiga ...`**. |
| `NW-13` | **Foto Keluarga (Twist Akhir)** | Prop / Texture | `S16` | **P0** | ≥ `1024×1024 px`, keluarga berempat di depan rumah rusak + **`DESA INI MASIH ADA UNTUKMU. KALIAN AKAN SELALU PUNYA TEMPAT DI SINI.`**. |
| `NW-14` | **Jejak Kaki Berlumpur** | Prop / Decal | `S06` | **P0** | Berhenti tepat di bawah jendela belakang. |
| `NW-15` | **Tirai Jendela** | Prop | `S04–S05`, `S14` | **P1** | Panel kain tipis yang dapat disibak & tertiup angin. |
| `NW-16` | **Jalan Utama & Mobil Keluarga** | Environment/Prop | `S15` | **P1** | Area titik kabur & *reveal* desa menghilang. |
| `NW-17` | **Interior Mobil & Dashboard** | Environment/Prop | `S16` | **P1** | Set kabin tertutup + cahaya biru dashboard. |
| `NW-18` | **Paket Audio & Foley EP02** | Audio | `S01–S16` | **P1** | Langkah kaki, ketukan, derit pintu, *silence drop*, *sting* basement/bayangan/twist. |

---

## 4. Optional / Polish (`P2`)

| ID | Aset / Efek | Adegan | Keterangan |
| :--- | :--- | :---: | :--- |
| `PL-01` | **Koper & Barang Pindahan** | `S02–S04`, `S07` | 2–3 kotak/koper voxel untuk memperkaya konteks pindahan. |
| `PL-02` | **Partikel Debu Halus** | `S08`, `S10`, `S14` | Debu jatuh saat ketukan dinding & melayang di cahaya lentera basement. |
| `PL-03` | **Kabut Berlapis Tipis** | `S01–S02`, `S05`, `S14–S15` | Meningkatkan kedalaman sinematik (dinonaktifkan aman di mode `hemat`). |
| `PL-04` | **Variasi Pohon/Semak Kering** | `S01`, `S14–S15` | Mengisi bingkai tepi agar hutan desa terasa luas. |

---

## 5. Checklist Kesiapan Sebelum `PROMPT 03`
- [x] Semua karakter pendukung direncanakan lewat `src/characters/shared/`.
- [x] Ari dan Lina tidak dimodifikasi, diduplikasi, atau diganti.
- [x] Desa Normal dan Desa Rusak berbagi satu koordinat/layout geografis.
- [x] Dua teks foto & satu mural dinding terkunci tepat dan memiliki standar resolusi tinggi.
- [x] Identitas dua entitas tambahan pada `S13` tetap dirahasiakan (tanpa desain final).
- [ ] **Verifikasi lokal nama fungsi animasi & eksport modul** di `src/characters/shared/`, `src/components/environment/`, dan `src/episodes/episode-01-hotel/` saat memulai `PROMPT 03`.
