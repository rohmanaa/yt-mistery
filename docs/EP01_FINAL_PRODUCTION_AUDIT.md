# EP01 — Audit Produksi Final (Stage 01)

Basis: commit `ceed020`, diperiksa 2026-12-29. Tidak ada kode yang diubah pada tahap ini.

**Cara memeriksa:** `npm test`, `produce.mjs --subtitle` (mix audio + SRT), `produce.mjs --preview` (1 frame tiap 4 detik, seluruh episode), frame tambahan di titik tertentu, render uji EV-03 1080p, dan pembacaan kode.

**Yang belum diperiksa:** full playback, pendengaran audio, Windows/BAT, lip-sync, dan leher Lina per frame. Temuan visual berasal dari frame sampel, jadi masalah gerak bisa terlewat.

## 1. Kondisi aktual

| Hal | Hasil |
|---|---|
| Unit test | 131/131 lolos |
| Browser saat preview | tanpa error/warning |
| Durasi timeline | 719 dtk (11:59); batas 12:00, target ±11:45 |
| Audio master | -16,9 LUFS, true peak -0,9 dBFS, LRA 13,6 |
| Voice | 71 file terpakai, tidak ada yang terpotong |
| Subtitle | 74 cue, ID dan EN |
| Render uji EV-03 1080p30 | 1335/1335 frame, QC otomatis lolos, sekitar 15 menit |
| Perkiraan render penuh di mesin cloud ini (2 core, tanpa GPU) | sekitar 4 jam (21.570 frame); bisa dilanjutkan per segmen |

Urutan (detik mulai): EV-00 0 · disclaimer 10 · judul 19 · EV-01 28 · EV-02 92 · EV-03 171 · EV-04 215,5 · EV-05 287,5 · EV-06 427 · EV-07 511 · EV-08 619 · EV-09 661 · penutup 711.

## 2. Sudah benar, pertahankan

- Pintu depan membuka ke lobi; Attendant hanya di lobi; serah-terima kartu 307 tangan ke tangan.
- Perjalanan lift antar lantai terlihat (3, B1, 4) dan keluar ke lorong yang sama.
- Ari dan Lina berjalan menerus dari lift ke lorong EV-04; lukisan pertama dilewati sebelum lukisan kedua.
- Pintu 307 dibuka dan dimasuki secara fisik.
- Buku tamu berupa benda: dibuka, dibalik, memuat "ARI & LINA" bertanggal besok.
- Ceiling Crawler muncul di belakang mereka di plafon tanpa reaksi, terpisah dari Hallway Watcher.
- Pintu 404 tetap tertutup; tiga ketukan.
- Disclaimer setelah hook; judul dan subtitle Indonesia; EN sebagai track terpisah.
- Pipeline `produce.mjs` + `PRODUCE_EP01.bat` (satu jalur saja): mix, segmen, mux, QC.
- Model Ari dan Lina.

## 3. Masalah kritis

| ID | Temuan | Bukti |
|---|---|---|
| C1 | **Tidak ada suara langkah kaki di video hasil produksi.** `footsteps()` hanya dipanggil `app/Bootstrap.js` (aplikasi live); mixer produksi (`harness.js`) tidak memanggilnya. | kode |
| C2 | Register resepsionis dengan nama Ari & Lina (tinta basah) tidak ada. | kode `lobby.js`, frame EV-02 |
| C3 | Brosur tiga lantai (Peta A) tidak ada sebagai benda; Ari tidak membawanya. Info "tiga lantai" hanya lewat dialog. | kode, frame |
| C4 | Celah pintu 404 hanya berupa garis cahaya di bawah pintu; tidak ada siluet di celah. | `story.js` `buildSecret404`, frame EV-07 |
| C5 | Tangga tersembunyi di balik White Door tidak ditampilkan: kilatan putih langsung ke rooftop. | frame EV-08/09 |
| C6 | Full render 1080p dan full playback QC belum pernah dilakukan. | `qc/final-film/REPORT.md` |

## 4. Visual

- V1: Close-up panel basement (EV-06 ±64 dtk) terlalu gelap; empat sakelar hampir tidak terbaca, hanya label "404".
- V2: Peta 307 (Peta B) hanya dipandang; tidak ada jari menelusuri atau perbandingan dengan brosur.
- V3: Hujan di shot medium EV-01 berupa garis terang tebal; percikan di teras tidak terlihat pada sampel.
- V4: Pantulan lantai lobi menampilkan teks papan terbalik yang tampak seperti watermark.
- V5: Kotak putih di langit (bulan voxel, `exterior.js`) tampak seperti aset hilang.
- V6: Sosok berpendar tepi putih di rooftop akhir terlihat seperti outline efek; perlu dicek saat bergerak.
- V7: Halaman buku tamu terbaca miring/menyamping di beberapa shot.
- V8: Thumbnail masih berbahasa Inggris.

## 5. Animasi

- A1: Beberapa close-up Lina (mis. EV-07 ±49 dtk) menampilkan kepala menutupi leher/bahu secara janggal. Perlu pemeriksaan per frame sebelum diubah.
- A2: Sampul buku tamu tidak dipegang dengan IK; tangan hanya menekan titik dekat buku.
- A3: Lip-sync berbasis suara tidak ditemukan. Gerak mulut yang ada milik state sense/napas. Tidak ditambahkan tanpa keputusan.
- A4: Banyak close-up memotong kepala atau memenuhi frame dengan punggung/ransel (mis. masuk 307, lift). Perlu daftar shot di Stage 04.

## 6. Cerita dan kontinuitas

- S1: C2–C5 di atas adalah story lock yang belum terpenuhi.
- S2: Baris "four steps" sudah diganti di commit `88e9f43`; isi `ev05_08_ari.mp3` belum diverifikasi dengan pendengaran.
- S3: Tidak ditemukan kertas tak beralasan di dekat pintu 404 pada kode maupun frame sampel.
- S4: Lorong/kamar 307 belum berada di dalam massa bangunan eksterior; White Door dan 307→basement belum menyatu sebagai geometri (`docs/continuity`).
- S5: `docs/production/PRODUCTION-EP01.md` usang (menyebut belum ada voice).

## 7. Audio

- AU1: Tidak ada foley langkah (C1).
- AU2: Tidak ada SFX kunci/kartu khusus (dipakai `door-handle` volume 0,2) dan tidak ada bunyi sakelar basement.
- AU3: Dua tumpang tindih voice: `sense_pintu-404-dekat_lina` (538,9 dtk) menimpa `ev07_02_ari` (542,0); `sense_other_lina` (565,5) menimpa `ev07_04_ari` (569,0).
- AU4: Ducking aktif (0,45; attack 0,9 dtk; release 0,3 dtk); belum dinilai dengan pendengaran.
- AU5: Sebagian file sumber 24 kHz (SFX lift); mix 48 kHz.
- AU6: `audio/_cadangan` memuat file berlisensi belum jelas; tidak dipakai film.

## 8. Editing

- E1: Durasi 11:59 hanya menyisakan 1 detik. Setiap tambahan shot harus dikompensasi.
- E2: Transisi White Door memakai kilatan putih tanpa gerak naik tangga (lihat C5).
- E3: Ritme, J/L-cut, dan cut on action belum bisa dinilai tanpa playback.

## 9. Rendering

- R1: Render penuh belum pernah diselesaikan; `PRODUCE_EP01.bat` belum diuji di Windows.
- R2: Motion blur tidak ada di pipeline; tidak ditambahkan.
- R3: QC otomatis memeriksa codec, frame, durasi, loudness, puncak, error browser; bukan kualitas gambar atau cerita.

## 10. Rencana perbaikan berurutan

| Stage | Isi |
|---|---|
| 02 | C2 register, C3 brosur, V2 telusur peta, C4 siluet celah 404, C5 tangga White Door; jaga durasi ≤12:00 |
| 03 | A1 Lina, A2 pegang buku |
| 04 | A4 framing, V7 buku terbaca |
| 05 | V1 panel, V3 hujan, V4 pantulan, V5 bulan |
| 06 | V6 sosok rooftop; cek crawler saat bergerak |
| 07 | C1 langkah, AU2 kunci/sakelar, AU3 tumpang tindih |
| 08 | pacing, S5 dokumen, V8 thumbnail |
| 09–11 | render penuh, QC playback, paket rilis |

**Keputusan yang tidak diambil sepihak:** tidak ada aset dihapus, cerita tidak diubah, model Ari/Lina tidak didesain ulang.

**Batas:** QC playback di sini hanya bisa lewat pemeriksaan frame; audio tidak bisa saya dengarkan, jadi penilaian suara akhir perlu didengar oleh manusia.

## Progres Stage 02 (bagian 1)

- C2: register resepsionis "ARI & LINA / KAMAR 307" ditambahkan di meja, dengan insert di EV-02 (±40 dtk). Diperiksa lewat frame.
- C3 (sebagian): brosur tiga lantai ada di meja dengan insert (±48 dtk). Belum dibawa Ari dan belum dibandingkan dengan peta 307.
- C4: sesudah ketukan, shot rendah memperlihatkan celah 404 bercahaya dan dua bayangan lewat; pintu tetap tertutup (`scripts/doorGap.js`). Diperiksa lewat frame.
- Durasi timeline tidak berubah.
- Sisa Stage 02: C3 (dibawa dan dibandingkan), V2 (telusur peta), C5 (tangga White Door).

## Perbaikan sesudah audit (2026-12-29)

- **C1 / AU1 selesai:** `production/harness.js` kini memanggil `footsteps()`. Dibuktikan dengan membandingkan dua master audio: langkah tiap ±0,5 dtk, puncak median sekitar -17 dBFS.
- **AU3 selesai:** jeda hening di dalam `sense_pintu-404-dekat_lina` dan `sense_other_lina` dipendekkan (5,04→3,76 dan 5,85→4,26 dtk), dan dua baris Ari di EV-07 dimundurkan 0,75 dtk. Durasi film tetap 719 dtk.
- Belum dinilai dengan pendengaran: kekerasan langkah dan tempo dua baris indra keenam yang jedanya dipendekkan.

## Progres Stage 02 (bagian 2)

- C3: brosur diambil Ari, dibawa di saku, dibandingkan dengan peta 307 (EV-05).
- V2: telusur garis pada peta dengan tangan.
- C5: EV-08 kini memperlihatkan mereka masuk dan menaiki tangga sebelum kilatan putih (`scripts/whiteStairs.js`); dialog penutup maju 4 dtk.
- Durasi timeline tidak berubah. Tes 133/133. EV-02, EV-05, EV-08 diputar di aplikasi tanpa error konsol.
- Belum diperiksa: full playback video dan pendengaran audio.

## Progres Stage 03

- A1: bahu Lina tidak lagi terangkat setinggi pipi (angkatan bahu dikurangi, leher sedikit lebih tinggi, batas tunduk 0,3→0,2). Tampak samping: kepala tidak menembus badan; sisa tumpang tindih dagu–bahu berasal dari proporsi chibi dan sudut kamera. Postur bahu tidak diubah karena membuat tangan menembus pintu (tes).
- A2: tangan Ari mengikuti busur sampul dan lembar buku (`trace`), bukan hanya menekan satu titik.
- A3: lip-sync berbasis audio tidak ada di sistem; tidak ditambahkan. Mulut bergerak mengikuti durasi teks.
- Gambar: `qc/stage-03/`.

## Progres Stage 04 (dari 178 frame sampel `--preview`)

- Kepala tokoh tidak lagi memenuhi/menembus lensa di: tombol lift, shot pintu kedua 307, tangga White Door.
- V7: sisipan buku tamu menjadi sudut pandang Ari (badannya tidak digambar selama 4 dtk), tulisan tegak; halaman diredupkan dan lembar teks dipersempit agar tidak bertumpuk.
- V5: bulan kubus diganti cakram voxel.
- Belum: beberapa close-up lift masih menampilkan punggung/kepala dominan; ritme potongan belum dinilai dengan playback.

## Perbaikan framing (tinjauan frame diam)

- EV-05 buku tamu: Ari tidak lagi menutupi buku (sudut dari seberang meja, reaksi Lina, dua-tokoh).
- EV-04: pintu 307 dilihat dari sisi gagang.
- EV-01: akhir mundur; awal EV-02 mengikuti titik kamera yang sama.
- EV-08: dua sudut yang berulang diselingi reaksi Lina dan sisipan celah pintu.
- EV-06→07: indikator lift tidak lagi 4→3→4.
- Sambungan antar-event diperiksa dari frame akhir/awal; belum dengan playback.
