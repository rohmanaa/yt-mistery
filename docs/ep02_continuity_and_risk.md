> **Diselaraskan 2026-12-30:** bila dokumen ini berbeda dari `ep02_story_blueprint_final.md` atau `ep02_scene_breakdown.md`, kedua dokumen itu yang berlaku (durasi 11:00, pesan foto baru, Ayah yang menemukan foto, tanpa foto sepia). Nomor adegan lama di bawah tidak sama dengan yang baru.

# EP02 — CONTINUITY & RISK REGISTER
## *DESA YANG TIDAK PERNAH ADA*

Dokumen ini mengunci konsistensi cerita, karakter, lokasi, properti, serta risiko teknis sebelum tahap implementasi scene dan animasi Episode 2 dimulai.

---

## 1. Konsistensi Karakter

| Aspek | Aturan Wajib | Risiko Jika Dilanggar |
| :--- | :--- | :--- |
| **Ari** | Tetap memakai definisi `src/characters/ari/` (skala `≈ 8`, proporsi × `0.25`). Sifat: *curious, brave, logical, meticulous*, impulsif ringan, protektif pada Lina. | Jika model/proporsi diubah di folder episode, kesinambungan seri dengan EP01 dan EP03 rusak. |
| **Lina** | Tetap memakai definisi `src/characters/lina/` (skala `≈ 7`, proporsi × `0.25`). Sifat: *intelligent, cautious, sensitive, intuitive*. | **Batasan indra keenam:** tidak boleh langsung mengetahui seluruh rahasia desa atau asal-usul warga; hanya merasakan kejanggalan arah pintu basement (`S09`) dan ancaman ruang (`S13`). |
| **Ayah & Ibu** | Dibangun dari `src/characters/shared/` dengan proporsi dewasa (`≈ 9` blok karakter, skala `0.25`). Peran pendukung. | Jangan biarkan Ayah/Ibu mengambil alih penemuan kunci basement atau foto *twist* akhir; Ari dan Lina tetap pusat cerita. |
| **Warga Desa** | Ramah namun kaku di `S02`, diam membisu di `S05`, mendesak di `S12`, lenyap di `S14–S15`. | Jangan meniru desain karakter atau ekspresi referensi TikTok secara langsung. |

---

## 2. Konsistensi Lokasi & Ruang
- **Posisi Jendela Belakang:** Harus berada di sisi yang sama sejak peringatan (`S03`), pengintipan/langkah kaki (`S04–S05`), jejak kaki pagi (`S06`), hingga pelarian (`S14`).
- **Hubungan Dua State Desa:** Tata letak jalan dan rumah pada versi rusak (`S14–S15`) harus identik dengan versi ramah (`S01–S02`)—hanya kondisi blok, atap, pintu, dan pencahayaan yang berubah agar penonton langsung sadar itu desa yang sama.
- **Posisi Pintu Bawah Tanah:** Terletak di sudut interior yang terhubung secara logis ke tangga menuju ruang bawah rumah (`S09–S10`) dan terlihat dalam *frame* atau arah pandang saat terbuka sendiri (`S12`).
- **Skala Kabut & Jarak Jalan Utama (`S15`):** Jarak lari dari jendela belakang ke jalan utama tidak perlu terlalu panjang secara geometris; gunakan kabut dan *camera cut* agar terasa mendesak tanpa membuat *scene* terlalu berat.

---

## 3. Kontinuitas Properti & Teks Kunci

| Properti / Teks | Aturan Kontinuitas |
| :--- | :--- |
| **Papan Desa** | Konsisten bertuliskan **`DESA RANCAMAYA`** (`S01`), dan sudah hilang bersama desa saat keluarga menoleh (`S15`). |
| **Foto Lama (Sepia)** | Menampilkan **5 orang** di depan rumah kayu tua dengan teks tepat: **`Tinggal di rumah ini sampai malam ketiga ...`** (`S07`). |
| **Dinding Ruang Bawah Tanah** | Memuat simbol mata bergaris melingkar, cap telapak tangan, dan teks tepat: **`JANGAN BIARKAN MEREKA KELUAR`** (`S10`). |
| **Enam Bayangan** | Keluarga berempat (`4`) berdiri jelas, sedangkan bayangan di dinding **wajib berjumlah enam (`6`)** (`S13`). Jangan sampai *shadow map* asli menumpuk atau membuat jumlah bayangan membingungkan. |
| **Foto Baru (Twist)** | Ditemukan Ari di dalam mobil (`S16`), menampilkan **keluarga mereka berempat** di depan rumah rusak, dengan teks tepat: **`DESA INI MASIH ADA UNTUKMU. KALIAN AKAN SELALU PUNYA TEMPAT DI SINI.`** |
| **Lentera Minyak** | Digunakan Ari saat turun ke ruang bawah tanah (`S10`) dan tetap konsisten dengan pencahayaan *warm point light*. |

---

## 4. Logika Cerita & Aturan Format
- **Satu Episode Utuh:** Tidak ada pembagian Part 1 / Part 2 / Part 3.
- **Durasi:** Terkunci di estimasi **`08:45`** (batas maksimal `09:59`). Jika durasi render aktual melebihi `09:15`, pangkas jeda *establishing shot* pada `S01`, `S04`, atau `S15`—**jangan** memotong adegan `S13` (enam bayangan) atau `S16` (twist foto).
- **Minim Dialog:** Informasi kunci disampaikan melalui visual, papan/tulisan/foto, ambien, Foley, dan bahasa tubuh karakter.

---

## 5. Register Risiko Teknis & Mitigasi

| Risiko | Dampak | Tingkat | Mitigasi |
| :--- | :--- | :---: | :--- |
| **1. `shadowMap` asli Three.js mengacaukan jumlah enam bayangan (`S13`)** | Penonton gagal menghitung tepat 6 bayangan. | **Tinggi** | Gunakan *dedicated directional light* atau *silhouette decal/plane* terpisah yang dikontrol penuh untuk `S13` agar tepat 6 bayangan selalu terbaca jelas di semua kualitas (termasuk mode *hemat*). |
| **2. Mode kualitas `hemat` mematikan shadow/bloom/refleksi** | Adegan malam (`S05`, `S10`, `S13`, `S16`) terlalu gelap atau kehilangan *mood*. | **Tinggi** | Pastikan pencahayaan utama tetap terbaca tanpa bloom/DoF; gunakan kontras warna hangat (`#ff9c42`) vs. biru dingin (`#4d7fb8`) dan *fill light* tipis. |
| **3. Performa berat akibat dua versi desa (ramah & rusak) dimuat sekaligus** | Frame drop saat perekaman layar. | **Sedang** | Kelompokkan blok desa dalam dua `THREE.Group` terpisah atau lakukan *swap* saat transisi `S13 → S14` (pintu/jendela menutup sesaat/cut cepat). |
| **4. Detail teks pada foto (`S07`, `S16`) & dinding (`S10`) buram** | Pesan misteri tidak terbaca penonton ponsel. | **Sedang** | Gunakan tekstur kanvas resolusi memadai (min. 1024×1024 px) dan *framing close-up* langsung minimal 4–6 detik. |
| **5. Konflik dengan sistem EP01 & `src/characters/`** | Merusak validasi atau tes otomatis `npm test`. | **Tinggi** | **Dilarang** menyalin atau mengedit `src/characters/ari/`, `src/characters/lina/`, atau `src/episodes/episode-01-hotel/`. Semua konfigurasi khusus EP02 wajib terisolasi di `src/episodes/episode-02-village/`. |
| **6. File audio belum tersedia / path tidak cocok** | Video bisu atau error console saat `Putar semua shot`. | **Sedang** | Pastikan seluruh file audio optional memiliki *graceful fallback* di `AudioManager` dan daftarkan hanya aset yang benar-benar ada di `public/assets/audio/`. |
| **7. Akses subfolder repositori belum diverifikasi penuh dalam audit jarak jauh** | Risiko duplikasi aset prosedural atau ketidakcocokan nama fungsi. | **Sedang** | Jalankan **Checklist Verifikasi Lokal** di `EP02-ASSET-AUDIT.md` sebelum menulis satu baris kode scene pada PROMPT 02. |

---

## 6. Kriteria Validasi Tahap Ini (PROMPT 01)
- [x] Cerita lengkap dari awal (`S01`) → perkembangan (`S04–S10`) → klimaks (`S11–S13`) → resolusi & twist (`S14–S16`).
- [x] Satu episode utuh tanpa pembagian Part 1/2/3.
- [x] Estimasi durasi total `08:45` berada dalam target `8–9 menit` dan di bawah batas `09:59`.
- [x] Enam bayangan (`S13`) dan twist foto terakhir (`S16`) dipertahankan penuh.
- [x] Ari dan Lina tetap menjadi pusat cerita dengan batasan kemampuan yang terjaga.
- [x] Tidak ada perubahan pada kode, Episode 1, model karakter, maupun sistem animasi.
