> **Diselaraskan 2026-12-30:** bila dokumen ini berbeda dari `ep02_story_blueprint_final.md` atau `ep02_scene_breakdown.md`, kedua dokumen itu yang berlaku (durasi 11:00, pesan foto baru, Ayah yang menemukan foto, tanpa foto sepia). Nomor adegan lama di bawah tidak sama dengan yang baru.

# EP02 — ENVIRONMENT PLAN
## *DESA YANG TIDAK PERNAH ADA*

- **Project:** YouTube MISTERI (*Cinematic Voxel Mystery*)
- **Repository:** `https://github.com/rohmanaa/yt-mistery` (`main`)
- **Arsitektur Target:** Three.js 0.160.0 (Vanilla JS ES Modules), geometri voxel prosedural (`1 unit = 1 blok arsitektur`), terisolasi di `src/episodes/episode-02-village/`.

---

## 1. Prinsip Arsitektur Environment
- **Berbagi Struktur (Dual-State Village):** **Desa Normal** (`S01–S05`) dan **Desa Rusak** (`S14–S15`) **wajib menggunakan koordinat, tata letak jalan, dan denah bangunan yang 100% identik**.
- **Mekanisme Swap:** Gunakan dua `THREE.Group` terpisah (`villageNormalGroup` & `villageRuinedGroup`, atau *per-building visibility swap*) sehingga transisi saat jendela belakang terbuka pada `S13 → S14` ringan dan tidak menyebabkan *frame drop* maupun duplikasi koordinat.
- **Kompatibilitas Mode `hemat`:** Pencahayaan malam harus tetap terbaca tanpa `bloom`, `DoF`, atau `shadowMap` aktif—mengandalkan kontras warna lampu hangat (`#ff9c42`) vs. cahaya biru bulan dingin (`#4d7fb8`).
- **Komponen Reusable:** Gunakan pembangun dinding, pintu, jendela, lampu, dan furnitur yang sudah ada di `src/components/environment/` (perlu verifikasi signature fungsi secara lokal pada awal `PROMPT 03`).

---

## 2. Peta Hubungan Spasial Antar Lokasi

```text
[ Jalan Utama & Area Mobil (S15) ] ── [ Interior Mobil (S16) ]
              │
              ▼
    [ Gerbang DESA RANCAMAYA (S01) ]
              │
              ▼
    [ Jalan Masuk Desa (S01, S15) ]
              │
              ▼
[ Desa Normal (S02)  <== SWAP ==>  Desa Rusak (S14–S15) ]
              │
              ▼
   [ Rumah Keluarga — Eksterior (S02–S03, S06) ]
              │
      (Pintu Depan Terkunci - S12)
              │
              ▼
   [ Rumah Keluarga — Interior (S04, S07–S08, S11–S13) ]
         │                               │
         ▼                               ▼
[ Jendela Belakang (S05, S06, S14) ]   [ Lorong & Pintu Tersembunyi (S09, S12) ]
                                                 │
                                                 ▼
                                       [ Tangga Basement (S10) ]
                                                 │
                                                 ▼
                                  [ Ruang Bawah Tanah & Simbol (S10) ]
```

---

## 3. Inventaris 12 Environment Episode 2

| No | Environment | Adegan | Status | Deskripsi Visual & Fungsi |
| :-: | :--- | :---: | :---: | :--- |
| **1** | **Gerbang Desa Rancamaya** | `S01`, `S15` | `New / Required` | Gerbang kayu tua dengan papan bertuliskan **`DESA RANCAMAYA`** di sisi jalan masuk berkabut. Menghilang total saat dilihat dari jalan utama pada `S15`. |
| **2** | **Jalan Masuk Desa** | `S01`, `S15` | `New / Required` | Jalan tanah berbatu dikelilingi pohon voxel & kabut rendah; menghubungkan gerbang dengan klaster rumah desa. |
| **3** | **Desa Normal (Ramah)** | `S02`, `S05` | `New / Required` | 4–6 rumah kayu voxel sederhana dengan atap utuh, jendela menyala hangat, tiang/gantungan lentera oranye, dan suasana sore menjelang malam. |
| **4** | **Rumah Keluarga — Eksterior** | `S02–S03`, `S06`, `S14` | `New / Required` | Rumah utama keluarga: teras depan, pintu depan, dinding kayu/batu, halaman belakang tempat jejak kaki berhenti di bawah jendela. |
| **5** | **Interior Rumah Keluarga** | `S04`, `S07–S08`, `S11–S13` | `New / Required` | Ruang tengah/utama dengan koper pindahan, meja/kursi dasar, dinding datar bersih di depan untuk proyeksi **enam bayangan (`S13`)**, pintu depan animasi terkunci. |
| **6** | **Jendela Belakang** | `S03`, `S04–S06`, `S14` | `Existing / Needs Mod` | Berada di sisi yang sama sepanjang episode; memiliki **daun jendela yang bisa terbuka sendiri**, tirai untuk disibak Ari (`S05`), dan ambang keluar untuk pelarian (`S14`). |
| **7** | **Lorong & Pintu Tersembunyi** | `S09`, `S12` | `New / Required` | Sudut gelap di interior rumah dengan pintu kayu kecil/berdebu yang menyatu dengan dinding hingga dibuka Lina & Ari (`S09`) dan terbuka sendiri (`S12`). |
| **8** | **Tangga Basement** | `S10` | `New / Required` | Deretan tangga batu/kayu curam dan sempit turun dari balik pintu tersembunyi ke ruang bawah tanah. |
| **9** | **Ruang Bawah Tanah & Simbol** | `S10` | `New / Required` | Ruang batu lembap dan sempit. Satu dinding utama memuat mural simbol mata, cap telapak tangan, dan tulisan **`JANGAN BIARKAN MEREKA KELUAR`**. |
| **10** | **Desa Rusak & Terbengkalai** | `S14–S15` | `New / Required` | Versi rusak dari **layout identik Desa Normal**: atap runtuh, papan miring/bolong, rumput liar, **nol lentera hangat**, diterangi bulan purnama biru berkabut. |
| **11** | **Jalan Utama & Area Mobil** | `S15` | `New / Required` | Jalan luar/aspal gelap tempat mobil keluarga terparkir. Dari titik ini, area desa di belakang harus tampak kosong/hutan berkabut tanpa bangunan (`visibility = false` untuk kedua grup desa). |
| **12** | **Interior Mobil (Twist)** | `S16` | `New / Required` | Set terpisah (*isolated booth*) berupa kabin dalam mobil malam hari: jok depan & belakang, kaca jendela gelap, **dashboard menyala biru redup**, cukup ruang untuk framing Ari memegang foto terakhir bersama Ayah, Ibu, dan Lina. |

---

## 4. Rencana Pencahayaan (Lighting Preset per Waktu)
1. **Senja Kedatangan (`S01–S03`):** Sky biru-oranye redup, kabut sedang, lentera warga oranye hangat (`#ff9c42`).
2. **Malam Pertama (`S04–S05`):** Kontras gelap interior vs. biru bulan dingin (`#4d7fb8`) dari luar jendela.
3. **Pagi Hari (`S06–S07`):** Cahaya alami pagi pucat/mendung agar jejak kaki & foto sepia jelas terbaca.
4. **Malam Kedua & Basement (`S08–S10`):** Interior redup → *warm point light* lentera minyak terfokus pada dinding simbol basement.
5. **Malam Ketiga & Pelarian (`S11–S15`):** Redup total saat sunyi (`S11`) → sinar biru tajam dari luar untuk **6 bayangan** (`S13`) → bulan purnama berkabut di desa rusak (`S14–S15`).
6. **Kabin Mobil (`S16`):** Cahaya dashboard biru dingin redup + *soft key light* pada wajah & foto *twist*.

---

## 5. Catatan Optimasi & Swap Group
- Gunakan **1 fungsi pembangun tata letak** (`layoutDesa`) yang menghasilkan posisi tiap rumah, pohon, dan jalan sekali saja.
- Tempatkan elemen visual versi utuh di `groupNormal` dan versi hancur/kosong di `groupRuined` dengan `matrix` posisi yang sama.
- Pada `S15` saat kamera menoleh ke belakang, sembunyikan keduanya (`visible = false`) agar siluet hutan/lahan kosong muncul instan tanpa artefak.
