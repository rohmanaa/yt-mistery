# EP01 — Audit Dead Air, Idle Shot, dan Pacing

Tanggal: 2026-12-30 · Basis: `main` @ `14eb04d` · Mode: AUDIT SAJA. Tidak ada kode, timeline, animasi, audio, kamera, atau pengaturan render yang diubah. Berkas ini tidak di-commit.

## 1. Executive Summary

**Ya, film ini punya terlalu banyak shot tidak aktif.** Sebagian besar bukan suspense: tokoh berjalan lama tanpa informasi baru, close-up reaksi diam, dan dialog yang menyebut benda tanpa memperlihatkannya.

- Perkiraan yang bisa dipangkas: **104–144 detik** dari 712.1 detik (penilaian editorial, bukan hasil ukur).
- Paling bermasalah: **EV-05, EV-06, EV-04, EV-07**.
- Dua cacat kontinuitas (P0): **EV-02-S02** (memanggil "Ada orang?" saat petugas sudah terlihat) dan **EV-07-S11** (dialog "aku periksa celah bawahnya" tanpa aksinya).
- Playback penuh **tidak** dilakukan. Audit berdasar kode sumber, data runtime per frame, dan gambar diam.

## 2. Audit Scope

Sepuluh kejadian timeline (EV-00 sampai EV-09), 162 shot. Kartu disclaimer (9 dtk), judul (9 dtk), dan penutup (8 dtk) hanya dicek durasinya; visualnya tidak diperiksa.

## 3. Verified Architecture and Timeline Sources

Semua path di bawah `src/episodes/episode-01-hotel/`.

| Peran | Berkas |
|---|---|
| Timeline aktif | `scripts/timeline.js` (dipasang lewat `episode.config.js`) |
| Ekspansi adegan | `scripts/expansion.js`, `scripts/bridges.js` |
| Sutradara per event | EV-01/02 `entrance.js`, `keyHandoff.js`; EV-03 `liftSequence.js`; EV-04 `corridorEntry.js`, `hallwayWatcher.js`, `ceilingCrawler.js`; EV-05 `room307Lina.js`, `guestBookScene.js`, `doorEntry.js`; EV-06/07 `liftTrips.js`, `doorGap.js`; EV-08 `whiteStairs.js`; EV-09 `silhouette.js`; lintas event `propTrail.js` |
| Meja sunting (diterapkan terakhir) | `scripts/finalCut.js` |
| Eksekusi langkah dan kamera | `src/systems/StoryDirector.js`, `StoryPlayer (src/cinematic/StoryPlayer.js)` |
| Animasi/idle | `src/characters/shared/AnimationController.js` |
| Audio | `audio/cues.js`, `audio/manifest.js` |
| Urutan produksi | `production/config/episode01.edit.json`, `production/harness.js` |

Timeline tidak punya shot ID. ID di laporan ini (`EV-xx-Snn`) adalah urutan langkah `shot` pada timeline hasil akhir.

## 4. Methodology

1. Timeline akhir dimuat di aplikasi asli (Chromium headless, SwiftShader) dan dimajukan per frame 30 fps.
2. Tiap frame direkam: posisi dan pose tokoh, kamera, teks dialog.
3. Gambar diambil tiap ±1 detik dan sesudah tiap cut, lalu diperiksa lewat lembar kontak (sampel tampilan ±2 detik).
4. Waktu dialog memakai durasi berkas voice; waktu global memakai `marks` dari mix terakhir (712,1 dtk).
5. Definisi: *berjalan* = posisi tokoh berubah; *gestur* = pose/arah berubah di atas ambang (napas idle tidak dihitung); *diam* = tanpa jalan, gestur, dan dialog. Ambang ini heuristik saya.

Referensi QC lama di repo: `qc/editing/`, `qc/continuity/`. Lembar kontak audit ini berkas sementara di luar repo.

## 5. Event-by-Event Findings

| Event | Mulai global | Durasi | Dialog | Berjalan | Diam | Bisa dipangkas |
|---|---|---|---|---|---|---|
| EV-00 Cold open | 00:00.0 | 10.0 | 4.1 | 0.0 | 5.4 | 0–0 |
| EV-01 Eksterior | 00:28.0 | 64.0 | 20.9 | 20.6 | 20.4 | 6–10 |
| EV-02 Lobi/resepsionis | 01:32.0 | 77.3 | 22.2 | 27.2 | 22.6 | 11–16 |
| EV-03 Lift | 02:49.3 | 44.5 | 8.7 | 15.1 | 14.3 | 6–8 |
| EV-04 Koridor berulang | 03:33.8 | 72.0 | 15.5 | 24.1 | 25.1 | 15–21 |
| EV-05 Kamar 307 | 04:45.8 | 142.1 | 48.3 | 34.7 | 47.2 | 20–27 |
| EV-06 Basement | 07:07.9 | 78.6 | 12.8 | 29.5 | 32.6 | 18–24 |
| EV-07 Pintu 404 | 08:26.5 | 105.6 | 34.6 | 39.1 | 23.4 | 18–25 |
| EV-08 Pintu putih | 10:12.1 | 42.0 | 12.8 | 13.8 | 13.9 | 5–6 |
| EV-09 Atap | 10:54.1 | 50.0 | 7.2 | 0.0 | 41.3 | 5–7 |

### EV-00 Cold open

Hook 10 dtk. Gambar pintu 404 tidak berubah 8 dtk, dan buku yang disebut Lina tidak pernah terlihat.

### EV-01 Eksterior

Establishing dan bayangan jendela efektif. Lalu ±33 dtk berdiri di teras (S04–S11) dan ±16 dtk prosesi masuk (S12–S15), disambung lagi oleh EV-02. Hujan aktif dan terlihat.

### EV-02 Lobi/resepsionis

Reveal nama, register, dan brosur kuat. Masalah: panggilan "Ada orang?" bertentangan dengan petugas yang tampak, petugas tidak ditunjukkan saat Lina membicarakannya, petugas berjalan lama (S15), dan serah-terima tertutup badan.

### EV-03 Lift

Perjalanan lift punya perkembangan (indikator, sosok di belakang). Boros di awal (S01 9 dtk, S06 6 dtk); tombol dan wajah sering tertutup.

### EV-04 Koridor berulang

Sosok di plafon dan Watcher memberi ketegangan. Bagian akhir (S15–S18, ±16 dtk) hanya close-up bergantian dengan dua baris pendek.

### EV-05 Kamar 307

Prioritas tinggi. Petunjuk inti (halaman buku, garis denah) kuat. Tetapi pintu baru muncul di luar layar lalu ditampilkan lewat wide 14 dtk, engsel dan nomor buku tidak diperlihatkan, denah diulang, dan S18–S20 hening tanpa hal baru. Keluar kamar hanya sekali.

### EV-06 Basement

Perjalanan lift 23,6 dtk tanpa dialog, lalu enam close-up membahas panel yang baru terlihat di detik 57,9. Kembali ke lift berjalan lagi.

### EV-07 Pintu 404

Prioritas tinggi. Ketukan, celah cahaya, mata Lina, dan cahaya di ujung layak dipertahankan. Tetapi OTS 17 dtk statis, aksi memeriksa celah tidak ada, dan 72–80 dtk Lina diam. Tidak ada tiga ketukan yang bisa saya verifikasi di audio karena tidak saya dengarkan.

### EV-08 Pintu putih

Alur ke tangga bersambung. Pintu sudah renggang sejak frame pertama sehingga reveal lemah; close-up "kita jalan bersama" tertutup.

### EV-09 Atap

Penutup (fasad, jendela merah, sosok) layak ditahan. Yang terlalu lama adalah S02: 8,4 dtk berdiri tanpa perkembangan.

## 6. Complete Shot Audit Table

Waktu `Start`/`End` = detik sejak awal event. Memuat shot yang dicurigai, termasuk yang akhirnya dipertahankan.

| Event | Shot ID | Start | End | Duration | Observed Activity (framing · tokoh · audio) | Problem | Justified? | Recommendation | Priority |
|---|---|---|---|---|---|---|---|---|---|
| EV-00 | EV-00-S02 | 1.8 | 10.0 | 8.2 | Close-up statis pintu 404 · jalan 0.0s, gestur 0.0s, diam 4.1s · dialog 4.1s | Dialog "nama kita di buku itu" tanpa buku; kartu halaman tersaring dari timeline, gambar tidak berubah 8 dtk | Sebagian: hook boleh diam | REFRAME | P1 |
| EV-01 | EV-01-S03 | 6.0 | 15.4 | 9.4 | Wide teras; tokoh kecil, lalu berdiri · jalan 3.3s, gestur 0.8s, diam 2.3s · dialog 5.7s | Framing tidak berubah 9,4 dtk | Sebagian: dua baris dialog | SHORTEN | P2 |
| EV-01 | EV-01-S07 | 25.4 | 32.4 | 7.0 | Close Lina di latar gelap kosong · jalan 0.0s, gestur 0.4s, diam 3.7s · dialog 3.2s | 7 dtk satu framing; bagian dari 33 dtk dialog berdiri di teras (S04–S11) | Sebagian | REFRAME | P2 |
| EV-01 | EV-01-S08 | 32.4 | 38.8 | 6.4 | Two-shot; Ari tangan di mulut · jalan 0.0s, gestur 0.6s, diam 2.3s · dialog 4.0s; sfx wind-gust | Pose berdiri yang sama 6,4 dtk | Sebagian | SHORTEN | P3 |
| EV-01 | EV-01-S09 | 38.8 | 40.9 | 2.1 | Insert jendela lantai tiga, sudah kosong · jalan 0.0s, gestur 0.0s, diam 0.0s · dialog 2.1s | — | Ya: bayangan sudah hilang | KEEP — SUSPENSE | P3 |
| EV-01 | EV-01-S15 | 58.6 | 64.0 | 5.4 | Koridor masuk, berjalan menjauh · jalan 5.4s, gestur 0.5s, diam 0.0s · tanpa dialog; sfx door-handle | Jalan masuk berlanjut ke EV-02 S01–S02; total ±19 dtk (S14 + S15 + EV-02 S01–S02) | Lemah | SHORTEN | P2 |
| EV-02 | EV-02-S02 | 6.0 | 13.3 | 7.3 | Wide lobi; tokoh tidak terlihat/hanya di tepi bawah · jalan 6.7s, gestur 1.3s, diam 0.0s · dialog 2.1s; sfx door-handle | "Halo? Ada orang?" diucapkan padahal petugas sudah tampak di meja sejak S01; si penanya sendiri hampir tidak terlihat | Tidak | RESTRUCTURE | P0 |
| EV-02 | EV-02-S03 | 13.3 | 21.7 | 8.4 | Two-shot statis Ari & Lina · jalan 0.0s, gestur 0.2s, diam 5.0s · dialog 3.2s | Lina berkata petugas memperhatikan, petugas tidak ditunjukkan; ±5 dtk tanpa suara/gerak | Tidak | REFRAME | P1 |
| EV-02 | EV-02-S08 | 31.7 | 37.2 | 5.5 | Petugas diam di belakang meja, kartu 307 · jalan 0.0s, gestur 1.0s, diam 1.6s · dialog 3.6s | — | Ya: reveal nama | KEEP — SUSPENSE | P3 |
| EV-02 | EV-02-S10 | 38.5 | 41.7 | 3.2 | Insert register "Ari & Lina" · jalan 0.0s, gestur 0.2s, diam 1.9s · dialog 1.3s | — | Ya: petunjuk | KEEP | P3 |
| EV-02 | EV-02-S15 | 47.9 | 56.7 | 8.8 | Wide meja; petugas berjalan memutar · jalan 8.5s, gestur 1.8s, diam 0.0s · tanpa dialog | 8,8 dtk satu framing; awalnya petugas tidak tampak di frame | Lemah | SHORTEN | P2 |
| EV-02 | EV-02-S17 | 58.5 | 61.5 | 3.0 | Sangat dekat; punggung/lengan menutupi serah-terima · jalan 0.8s, gestur 2.5s, diam 0.0s · tanpa dialog; sfx door-handle | Objek yang diserahkan sulit terbaca | — | REFRAME | P2 |
| EV-02 | EV-02-S19 | 61.7 | 67.1 | 5.4 | Ari dekat lampu yang terlalu terang · jalan 4.3s, gestur 2.9s, diam 0.0s · tanpa dialog | 5,4 dtk, lampu mendominasi frame | Lemah | SHORTEN | P3 |
| EV-02 | EV-02-S21 | 68.7 | 74.2 | 5.5 | Close Ari berdiri · jalan 0.0s, gestur 0.9s, diam 1.4s · dialog 3.3s | "Kenapa nomornya berulang?" tanpa memperlihatkan nomor yang berulang | Tidak | REFRAME | P1 |
| EV-02 | EV-02-S22 | 74.2 | 77.3 | 3.1 | Lina diam tanpa dialog · jalan 0.0s, gestur 0.0s, diam 3.1s · tanpa dialog | Reaksi setelah info sudah dipahami | Sebagian | SHORTEN | P3 |
| EV-03 | EV-03-S01 | 0.0 | 9.0 | 9.0 | Wide lobi ke lift, berjalan · jalan 8.4s, gestur 0.8s, diam 0.0s · tanpa dialog | 9 dtk berjalan tanpa dialog atau info baru | Lemah | SHORTEN | P2 |
| EV-03 | EV-03-S02 | 9.0 | 11.0 | 2.0 | Kepala Ari menutupi tombol · jalan 0.4s, gestur 1.6s, diam 0.1s · tanpa dialog; sfx lift-motor | Aksi menekan tidak terlihat | — | REFRAME | P1 |
| EV-03 | EV-03-S06 | 19.0 | 25.0 | 6.0 | Dari dalam kabin, keduanya masuk · jalan 5.8s, gestur 0.9s, diam 0.0s · tanpa dialog | 6 dtk hanya masuk | Lemah | SHORTEN | P2 |
| EV-03 | EV-03-S07 | 25.0 | 29.0 | 4.0 | Punggung keduanya · jalan 0.0s, gestur 1.5s, diam 1.1s · dialog 1.7s | Wajah tidak terlihat saat Lina bertanya | — | REFRAME | P2 |
| EV-03 | EV-03-S08 | 29.0 | 33.2 | 4.2 | Dari atas kepala Ari, panel tombol · jalan 0.0s, gestur 1.6s, diam 0.2s · dialog 2.8s | Kepala mendominasi frame | — | REFRAME | P2 |
| EV-03 | EV-03-S10 | 36.0 | 40.0 | 4.0 | Dua wajah; sosok muncul di belakang · jalan 0.0s, gestur 0.0s, diam 1.8s · dialog 2.2s; sfx lift-motor | — | Ya: ancaman tak disadari tokoh | KEEP — SUSPENSE | P3 |
| EV-03 | EV-03-S11 | 40.0 | 44.5 | 4.5 | Indikator 1→2→3 · jalan 0.0s, gestur 0.0s, diam 4.5s · tanpa dialog; sfx lift-ding/lift-door | — | Ya, tapi bisa sedikit pendek | SHORTEN | P3 |
| EV-04 | EV-04-S04 | 8.5 | 15.5 | 7.0 | Depan; keduanya berjalan, sosok di plafon · jalan 7.0s, gestur 0.0s, diam 0.0s · tanpa dialog | 7 dtk berjalan; sosok plafon sangat mencolok di tengah frame (niatnya halus) | Sebagian: ancaman terlihat | SHORTEN | P2 |
| EV-04 | EV-04-S05 | 15.5 | 18.2 | 2.7 | Koridor kosong ke arah lift · jalan 2.4s, gestur 0.6s, diam 0.0s · tanpa dialog | 2,7 dtk tanpa tokoh atau peristiwa, padahal mereka sedang berjalan di luar frame | Tidak | CUT | P1 |
| EV-04 | EV-04-S07 | 21.3 | 23.3 | 2.0 | POV lorong, sosok berdiri · jalan 0.0s, gestur 0.6s, diam 1.4s · tanpa dialog | — | Ya | KEEP — SUSPENSE | P3 |
| EV-04 | EV-04-S13 | 32.9 | 39.9 | 7.0 | Two-shot statis · jalan 0.0s, gestur 1.4s, diam 2.3s · dialog 4.0s | 7 dtk pose sama, "udaranya berubah" tanpa perubahan visual | Sebagian | SHORTEN | P2 |
| EV-04 | EV-04-S14 | 39.9 | 43.9 | 4.0 | POV lorong kosong, "aku senteri ujungnya" · jalan 0.0s, gestur 0.4s, diam 2.8s · dialog 1.1s | Sorot senter tidak tampak pada frame | Sebagian | REFRAME | P2 |
| EV-04 | EV-04-S15 | 43.9 | 47.9 | 4.0 | Close Ari, tangan di wajah · jalan 0.0s, gestur 0.0s, diam 1.5s · dialog 2.5s | Pose berpikir tanpa info baru | Lemah | SHORTEN | P2 |
| EV-04 | EV-04-S16 | 47.9 | 50.9 | 3.0 | Close Lina tanpa dialog · jalan 0.0s, gestur 0.2s, diam 2.8s · tanpa dialog | Reaksi diam 2,8 dtk mengulang S12–S13 | Tidak | CUT | P1 |
| EV-04 | EV-04-S17 | 50.9 | 55.4 | 4.5 | Close Lina dari atas · jalan 0.0s, gestur 0.0s, diam 3.4s · dialog 1.1s | 4,5 dtk, satu baris pendek dari Ari | Lemah | SHORTEN | P1 |
| EV-04 | EV-04-S18 | 55.4 | 60.0 | 4.6 | Close Ari, pose sama dengan S15 · jalan 0.0s, gestur 0.0s, diam 2.8s · dialog 1.8s | Komposisi berulang, 4,6 dtk | Lemah | SHORTEN | P1 |
| EV-04 | EV-04-S21 | 65.8 | 72.0 | 6.2 | Ari menutupi pintu saat membuka · jalan 2.2s, gestur 2.1s, diam 2.4s · tanpa dialog; sfx door-creak/door-handle | Aksi buka pintu kurang terbaca | — | REFRAME | P2 |
| EV-05 | EV-05-S06 | 16.0 | 18.8 | 2.8 | Close Lina · jalan 0.1s, gestur 0.5s, diam 2.3s · tanpa dialog | Reaksi sebelum ada yang ditemukan | Lemah | SHORTEN | P3 |
| EV-05 | EV-05-S07 | 18.8 | 22.6 | 3.8 | Wide kamar statis · jalan 0.0s, gestur 0.0s, diam 0.3s · dialog 3.5s | "Buku nomor 307" tetapi sampul/nomor buku tidak diperlihatkan dekat | Tidak | REFRAME | P1 |
| EV-05 | EV-05-S09 | 24.5 | 29.4 | 4.9 | Close Lina merasakan sesuatu · jalan 0.6s, gestur 2.1s, diam 1.2s · dialog 1.2s; sfx door-creak/senseWhisper/stinger | Pintu baru dimunculkan (25,5 dtk) saat kamera tidak melihatnya | Indra Lina: ya; reveal hilang: tidak | RESTRUCTURE | P1 |
| EV-05 | EV-05-S12 | 36.0 | 50.4 | 14.4 | Wide statis, pintu baru; Ari mendekat · jalan 6.2s, gestur 2.1s, diam 2.5s · dialog 6.1s | 14,4 dtk satu framing, 3 baris dialog; ±8 dtk pertama nyaris sama | Lemah | RESTRUCTURE | P1 |
| EV-05 | EV-05-S13 | 50.4 | 55.9 | 5.5 | Close Lina · jalan 0.0s, gestur 0.3s, diam 3.6s · dialog 1.8s | "Engselnya berkarat" menyusul tanpa memperlihatkan engsel (S13–S14) | Sebagian | REFRAME | P1 |
| EV-05 | EV-05-S16 | 61.9 | 66.9 | 5.0 | Two-shot, Ari membelakangi · jalan 0.0s, gestur 0.6s, diam 3.4s · dialog 1.5s | ±3,4 dtk diam | Lemah | SHORTEN | P2 |
| EV-05 | EV-05-S18 | 68.6 | 71.4 | 2.8 | Insert denah lagi · jalan 0.0s, gestur 0.0s, diam 2.8s · tanpa dialog | 2,8 dtk hening; denah sudah dilihat di S08 | Tidak | CUT | P2 |
| EV-05 | EV-05-S19 | 71.4 | 74.4 | 3.0 | Pintu 307, kepala Ari di tepi · jalan 0.0s, gestur 0.3s, diam 2.7s · tanpa dialog | 3 dtk hening, tanpa info baru | Tidak | CUT | P1 |
| EV-05 | EV-05-S20 | 74.4 | 78.0 | 3.6 | Close Lina · jalan 0.0s, gestur 0.1s, diam 3.3s · dialog 0.2s | 3,3 dari 3,6 dtk diam | Lemah | SHORTEN | P2 |
| EV-05 | EV-05-S22 | 83.0 | 89.2 | 6.2 | Meja, buku dibuka dan dibalik · jalan 0.0s, gestur 4.6s, diam 1.2s · dialog 3.1s | — | Ya: aksi penemuan | KEEP | P3 |
| EV-05 | EV-05-S24 | 92.4 | 96.4 | 4.0 | Insert halaman "Ari & Lina" · jalan 0.0s, gestur 0.0s, diam 0.4s · dialog 3.6s | — | Ya: petunjuk utama | KEEP | P3 |
| EV-05 | EV-05-S26 | 99.9 | 104.4 | 4.5 | Close Lina · jalan 0.0s, gestur 0.3s, diam 3.3s · dialog 1.1s | 4,5 dtk, 3,3 diam | Sebagian: emosi setelah reveal | SHORTEN | P2 |
| EV-05 | EV-05-S31 | 116.1 | 121.6 | 5.5 | Denah, jari menelusuri garis · jalan 0.0s, gestur 5.2s, diam 0.0s · dialog 1.9s | — | Ya: petunjuk ke basement | KEEP | P3 |
| EV-05 | EV-05-S32 | 121.6 | 125.9 | 4.3 | Denah lagi, framing hampir sama · jalan 0.0s, gestur 0.2s, diam 2.6s · dialog 1.6s | Mengulang S31; denah muncul untuk keempat kalinya | Tidak | SHORTEN | P1 |
| EV-05 | EV-05-S34 | 128.9 | 131.5 | 2.6 | Close Lina diam · jalan 0.0s, gestur 0.0s, diam 1.7s · dialog 0.9s | Ekor reaksi | Lemah | CUT | P3 |
| EV-05 | EV-05-S36 | 136.1 | 142.1 | 6.0 | Pintu kamar, keluar · jalan 5.4s, gestur 1.1s, diam 0.2s · tanpa dialog; sfx door-creak/door-handle | 6 dtk untuk keluar | Sebagian | SHORTEN | P3 |
| EV-06 | EV-06-S02 | 3.0 | 9.0 | 6.0 | Berjalan ke lift · jalan 4.6s, gestur 1.5s, diam 0.4s · tanpa dialog; sfx lift-ding/lift-door | Perjalanan lift EV-06 (S01–S05) 23,6 dtk tanpa dialog | Lemah | SHORTEN | P1 |
| EV-06 | EV-06-S04 | 13.4 | 16.4 | 3.0 | Indikator lift "1" · jalan 0.0s, gestur 0.0s, diam 3.0s · tanpa dialog; sfx lift-ding/lift-motor | 3 dtk tanpa gerak | Tidak | CUT | P2 |
| EV-06 | EV-06-S05 | 16.4 | 23.6 | 7.2 | Basement, keluar lift · jalan 5.9s, gestur 0.6s, diam 1.0s · tanpa dialog; sfx lift-door | 7,2 dtk keluar lift | Sebagian: establishing lokasi baru | SHORTEN | P2 |
| EV-06 | EV-06-S07 | 29.6 | 37.0 | 7.4 | Two-shot Ari mengarahkan senter · jalan 0.0s, gestur 1.0s, diam 4.4s · dialog 2.7s | "Panel masih hidup" dan "kabelnya ke lantai empat" tanpa panel/kabel | Tidak | REFRAME | P1 |
| EV-06 | EV-06-S08 | 37.0 | 42.5 | 5.5 | Close Ari · jalan 0.0s, gestur 0.2s, diam 3.8s · dialog 1.5s | Mulai rangkaian 6 close-up (S08–S13, ±21 dtk) membahas panel yang belum terlihat | Tidak | RESTRUCTURE | P1 |
| EV-06 | EV-06-S11 | 48.0 | 53.0 | 5.0 | Close Ari, tangan di wajah · jalan 0.0s, gestur 0.3s, diam 4.0s · dialog 0.7s | 4 dari 5 dtk diam | Tidak | SHORTEN | P1 |
| EV-06 | EV-06-S12 | 53.0 | 57.5 | 4.5 | Close Lina · jalan 0.0s, gestur 0.0s, diam 3.4s · dialog 1.1s | 3,4 dtk diam | Lemah | SHORTEN | P2 |
| EV-06 | EV-06-S13 | 57.5 | 57.9 | 0.4 | Close Ari 0,4 dtk · jalan 0.0s, gestur 0.0s, diam 0.0s · dialog 0.4s | Kilatan, tidak terbaca | Tidak | CUT | P2 |
| EV-06 | EV-06-S14 | 57.9 | 62.5 | 4.6 | Close-up panel 404 · jalan 0.0s, gestur 0.0s, diam 1.9s · dialog 2.7s | — | Ya: petunjuk | KEEP | P3 |
| EV-06 | EV-06-S15 | 62.5 | 66.6 | 4.1 | Lina dari samping/belakang · jalan 0.0s, gestur 0.0s, diam 3.5s · dialog 0.6s | 3,5 dtk diam, wajah kurang terbaca | Lemah | SHORTEN | P2 |
| EV-06 | EV-06-S16 | 66.6 | 73.6 | 7.0 | Berjalan kembali ke lift · jalan 6.4s, gestur 1.2s, diam 0.2s · tanpa dialog; sfx lift-ding/lift-door | 7 dtk; lanjut S17–S18 dan EV-07 S01–S03 (±31 dtk tanpa dialog sampai 404) | Lemah | SHORTEN | P1 |
| EV-07 | EV-07-S01 | 0.0 | 6.8 | 6.8 | Lorong merah, keluar lift · jalan 5.7s, gestur 2.2s, diam 0.3s · tanpa dialog; sfx lift-ding/lift-door/lift-motor | 6,8 dtk keluar lift | Sebagian | SHORTEN | P2 |
| EV-07 | EV-07-S03 | 10.6 | 18.6 | 8.0 | Dolly mengikuti ke pintu 404 · jalan 8.0s, gestur 0.2s, diam 0.0s · tanpa dialog | — | Ya: membangun antisipasi, kamera bergerak | KEEP — SUSPENSE | P3 |
| EV-07 | EV-07-S05 | 22.1 | 39.1 | 17.0 | OTS statis 17 dtk · jalan 3.3s, gestur 11.9s, diam 1.2s · dialog 11.9s; sfx door-handle/senseWhisper | Mencoba gagang dan indra Lina dalam satu framing; Lina hanya siluet gelap di tepi | Lemah | RESTRUCTURE | P1 |
| EV-07 | EV-07-S07 | 41.0 | 44.0 | 3.0 | Celah bawah pintu, cahaya dan bayangan · jalan 0.4s, gestur 2.9s, diam 0.0s · dialog 1.9s | Muncul sebelum Ari bilang akan memeriksa celah (lihat S11) | Ya | KEEP — SUSPENSE | P2 |
| EV-07 | EV-07-S08 | 44.0 | 50.6 | 6.6 | Close Lina, mata berubah · jalan 0.0s, gestur 1.3s, diam 4.6s · dialog 0.9s; sfx apparition | — | Ya: Other Presence | KEEP — SUSPENSE | P3 |
| EV-07 | EV-07-S09 | 50.6 | 60.0 | 9.4 | OTS, 404 dan Ari · jalan 0.0s, gestur 1.4s, diam 1.3s · dialog 7.2s | 9,4 dtk framing sama dengan S05 | Sebagian: percakapan tegang | SHORTEN | P2 |
| EV-07 | EV-07-S11 | 66.0 | 69.0 | 3.0 | Close Ari berdiri tegak · jalan 0.0s, gestur 0.0s, diam 1.5s · dialog 1.5s | "Aku periksa celah bawahnya" tetapi Ari tidak berjongkok/memeriksa; hanya mengangkat senter. Sesudahnya "Ari, jangan diintip" | Tidak | RESTRUCTURE | P0 |
| EV-07 | EV-07-S13 | 72.0 | 76.5 | 4.5 | Close Lina lebih lebar · jalan 0.0s, gestur 0.6s, diam 3.0s · dialog 0.9s | 3 dtk diam | Lemah | SHORTEN | P2 |
| EV-07 | EV-07-S14 | 76.5 | 79.6 | 3.1 | Close Lina diam · jalan 0.0s, gestur 0.0s, diam 3.1s · tanpa dialog | 3,1 dtk tanpa suara maupun perkembangan baru | Tidak | CUT | P2 |
| EV-07 | EV-07-S17 | 83.8 | 91.0 | 7.2 | Lorong, cahaya putih di ujung · jalan 2.1s, gestur 1.0s, diam 2.1s · dialog 2.6s; sfx door-creak | — | Ya: reveal | KEEP — SUSPENSE | P3 |
| EV-07 | EV-07-S18 | 91.0 | 97.6 | 6.6 | Berjalan ke cahaya · jalan 6.6s, gestur 0.0s, diam 0.0s · tanpa dialog | 6,6 dtk berjalan | Sebagian | SHORTEN | P2 |
| EV-07 | EV-07-S19 | 97.6 | 105.6 | 8.0 | Arah balik, berjalan ke kamera · jalan 7.9s, gestur 0.6s, diam 0.0s · tanpa dialog | 8 dtk berjalan lagi; 404 di belakang membuat arah membingungkan | Lemah | SHORTEN | P2 |
| EV-08 | EV-08-S01 | 0.0 | 11.4 | 11.4 | Dolly dari belakang menuju pintu putih · jalan 6.4s, gestur 1.9s, diam 2.9s · dialog 2.6s | 11,4 dtk; pintu sudah renggang sejak awal | Sebagian | SHORTEN | P2 |
| EV-08 | EV-08-S06 | 26.5 | 32.6 | 6.1 | Close Lina tertutup kepala/lengan Ari · jalan 0.0s, gestur 0.0s, diam 4.8s · dialog 1.3s; sfx door-creak | "Kita jalan bersama" tidak terlihat wajahnya; 4,8 dtk diam | Tidak | REFRAME | P1 |
| EV-09 | EV-09-S01 | 0.0 | 5.0 | 5.0 | Establishing atap · jalan 0.0s, gestur 0.5s, diam 4.5s · tanpa dialog | — | Ya: lokasi mustahil | KEEP — SUSPENSE | P3 |
| EV-09 | EV-09-S02 | 5.0 | 13.4 | 8.4 | Wide, keduanya berdiri · jalan 0.0s, gestur 0.2s, diam 8.2s · tanpa dialog; sfx wind-gust | 8,4 dtk, 8,2 diam; hanya hujan dan angin, tidak ada info baru | Tidak (suspense berlebihan) | SHORTEN | P1 |
| EV-09 | EV-09-S06 | 24.9 | 30.9 | 6.0 | Close Lina diam · jalan 0.0s, gestur 0.2s, diam 3.1s · dialog 2.7s | Ekor reaksi ±3 dtk | Sebagian | SHORTEN | P3 |
| EV-09 | EV-09-S07 | 30.9 | 34.0 | 3.1 | Close Ari menoleh · jalan 0.0s, gestur 0.0s, diam 3.1s · tanpa dialog | — | Ya: menyadari sesuatu | KEEP — SUSPENSE | P3 |
| EV-09 | EV-09-S08 | 34.0 | 41.0 | 7.0 | Fasad, jendela menyala satu per satu · jalan 0.0s, gestur 0.0s, diam 7.0s · tanpa dialog | — | Ya | KEEP — SUSPENSE | P3 |
| EV-09 | EV-09-S09 | 41.0 | 44.0 | 3.0 | Jendela merah · jalan 0.0s, gestur 0.0s, diam 3.0s · tanpa dialog | — | Ya | KEEP — SUSPENSE | P3 |
| EV-09 | EV-09-S10 | 44.0 | 50.0 | 6.0 | Sosok di atap, mendekat · jalan 0.0s, gestur 0.0s, diam 6.0s · tanpa dialog; sfx apparition/stinger | Siluet tampak datar (catatan visual, bukan pacing) | Ya: penutup | KEEP — SUSPENSE | P3 |

## 7. Dead Air Analysis

| Ukuran | Nilai | Cara |
|---|---|---|
| Total episode | 712.1 s | mix terakhir |
| Durasi 10 event | 686.1 s | timeline (selisih 26.0 s = kartu) |
| Dialog | 187.1 s | durasi berkas voice di dalam event |
| Gerak jalan | 204.1 s | data frame |
| Gestur di tempat | 124.0 s | data frame, ambang heuristik |
| Diam (tanpa jalan, gestur, dialog) | 246.2 s | data frame |
| Kamera diam dan tak ada yang berjalan | 378.7 s | data frame |
| Interaksi bermakna | TIDAK DIHITUNG | butuh penilaian per aksi saat playback |
| Suspense disengaja | 62.5 s | jumlah durasi shot yang saya nilai KEEP — SUSPENSE |
| Idle yang berpotensi tidak perlu | 104–144 s | penilaian editorial per shot |
| Shot pengulang info (subset) | 17.7 s | EV-04-S16/S18, EV-05-S18/S19/S32 |

Waktu tanpa dialog tidak otomatis dianggap dead air.

## 8. Intentional Suspense Moments to Preserve

- **EV-01-S09** — Insert jendela lantai tiga, sudah kosong
- **EV-02-S08** — Petugas diam di belakang meja, kartu 307
- **EV-03-S10** — Dua wajah; sosok muncul di belakang
- **EV-04-S07** — POV lorong, sosok berdiri
- **EV-07-S03** — Dolly mengikuti ke pintu 404
- **EV-07-S07** — Celah bawah pintu, cahaya dan bayangan
- **EV-07-S08** — Close Lina, mata berubah
- **EV-07-S17** — Lorong, cahaya putih di ujung
- **EV-09-S01** — Establishing atap
- **EV-09-S07** — Close Ari menoleh
- **EV-09-S08** — Fasad, jendela menyala satu per satu
- **EV-09-S09** — Jendela merah
- **EV-09-S10** — Sosok di atap, mendekat
- Juga pertahankan pendekatan kamera saat masuk 307 (EV-05-S01–S03), sesuai addendum sebelumnya.

## 9. Redundant or Duplicated Actions

- Perjalanan lift lengkap muncul berulang: EV-03, EV-06 awal (S01–S05), EV-06 akhir (S16–S18), EV-07 S01. Yang pertama perlu utuh; berikutnya bisa diringkas.
- Denah diperlihatkan berkali-kali di EV-05 (S08, S18, S29–S32).
- Pose Ari memegang dagu berulang: EV-04-S15/S18, EV-06-S11.
- Tidak ditemukan keluar pintu 307 ganda.

## 10. Camera Inactivity Findings

- Framing terlama: EV-07-S05 (17,0 s), EV-05-S12 (14,4 s), EV-08-S01 (11,4 s, bergerak), EV-01-S03 (9,4 s), EV-07-S09 (9,4 s), EV-02-S15 (8,8 s), EV-02-S03 (8,4 s), EV-09-S02 (8,4 s).
- Shot kosong: EV-04-S05.
- Peristiwa penting terjadi di luar frame: munculnya pintu baru di EV-05 (25,5 s).

## 11. Character Idle Findings

- Ari/Lina diam paling terasa: EV-09-S02, EV-02-S03, EV-06-S11/S12/S15, EV-04-S16/S17, EV-05-S18–S20, EV-07-S14.
- Gerak idle (napas, pindah tumpuan) terlalu kecil untuk terbaca pada ukuran wide. Jangan menambah gerak acak; lebih baik pendekkan shot.

## 12. Missing Visual Information

| Dialog | Yang tidak terlihat | Shot |
|---|---|---|
| Nama kita di buku itu | buku/nama | EV-00-S02 |
| Petugas memperhatikan kita | petugas dari dekat | EV-02-S03 |
| Nomornya berulang | nomor yang berulang | EV-02-S21 |
| (tekan tombol, tanpa dialog) | tangan dan tombol | EV-03-S02 |
| Aku senteri ujungnya | sorot senter | EV-04-S14 |
| Buku nomor 307 | buku/nomor | EV-05-S07 |
| Tadi cuma dinding | kemunculan pintu | EV-05-S09–S12 |
| Engselnya berkarat | engsel | EV-05-S13–S14 |
| Panel hidup, kabel ke lantai empat | panel, kabel | EV-06-S07 |
| Aku periksa celah bawahnya | aksi memeriksa | EV-07-S11 |

## 13. Recommended Decisions

- **KEEP** (5): EV-02-S10, EV-05-S22, EV-05-S24, EV-05-S31, EV-06-S14
- **KEEP — SUSPENSE** (13): EV-01-S09, EV-02-S08, EV-03-S10, EV-04-S07, EV-07-S03, EV-07-S07, EV-07-S08, EV-07-S17, EV-09-S01, EV-09-S07, EV-09-S08, EV-09-S09, EV-09-S10
- **SHORTEN** (34): EV-01-S03, EV-01-S08, EV-01-S15, EV-02-S15, EV-02-S19, EV-02-S22, EV-03-S01, EV-03-S06, EV-03-S11, EV-04-S04, EV-04-S13, EV-04-S15, EV-04-S17, EV-04-S18, EV-05-S06, EV-05-S16, EV-05-S20, EV-05-S26, EV-05-S32, EV-05-S36, EV-06-S02, EV-06-S05, EV-06-S11, EV-06-S12, EV-06-S15, EV-06-S16, EV-07-S01, EV-07-S09, EV-07-S13, EV-07-S18, EV-07-S19, EV-08-S01, EV-09-S02, EV-09-S06
- **REFRAME** (14): EV-00-S02, EV-01-S07, EV-02-S03, EV-02-S17, EV-02-S21, EV-03-S02, EV-03-S07, EV-03-S08, EV-04-S14, EV-04-S21, EV-05-S07, EV-05-S13, EV-06-S07, EV-08-S06
- **CUT** (8): EV-04-S05, EV-04-S16, EV-05-S18, EV-05-S19, EV-05-S34, EV-06-S04, EV-06-S13, EV-07-S14
- **RESTRUCTURE** (6): EV-02-S02, EV-05-S09, EV-05-S12, EV-06-S08, EV-07-S05, EV-07-S11

Alternatif per shot (sekarang → usulan):

- **EV-00-S02** — Sekarang: Dialog "nama kita di buku itu" tanpa buku; kartu halaman tersaring dari timeline, gambar tidak berubah 8 dtk. Usulan: Sisipkan close insert nama di buku tamu saat Lina menyebutnya, lalu kembali ke pintu untuk ketukan.
- **EV-01-S03** — Sekarang: Framing tidak berubah 9,4 dtk. Usulan: Potong lebih cepat ke two-shot begitu mereka berhenti.
- **EV-01-S07** — Sekarang: 7 dtk satu framing; bagian dari 33 dtk dialog berdiri di teras (S04–S11). Usulan: Potong ke pintu/jendela hotel saat "tutup dua puluh tahun".
- **EV-01-S08** — Sekarang: Pose berdiri yang sama 6,4 dtk. Usulan: Pendekkan jeda antarbaris.
- **EV-01-S15** — Sekarang: Jalan masuk berlanjut ke EV-02 S01–S02; total ±19 dtk (S14 + S15 + EV-02 S01–S02). Usulan: Mulai EV-02 saat mereka sudah dekat karpet tengah.
- **EV-02-S02** — Sekarang: "Halo? Ada orang?" diucapkan padahal petugas sudah tampak di meja sejak S01; si penanya sendiri hampir tidak terlihat. Usulan: Sembunyikan petugas sampai setelah panggilan (atau ubah urutan), dan tampilkan Ari saat memanggil.
- **EV-02-S03** — Sekarang: Lina berkata petugas memperhatikan, petugas tidak ditunjukkan; ±5 dtk tanpa suara/gerak. Usulan: Over-the-shoulder ke petugas yang menatap.
- **EV-02-S15** — Sekarang: 8,8 dtk satu framing; awalnya petugas tidak tampak di frame. Usulan: Potong dari awal gerak petugas langsung ke serah-terima.
- **EV-02-S17** — Sekarang: Objek yang diserahkan sulit terbaca. Usulan: Insert tangan dan benda dari samping.
- **EV-02-S19** — Sekarang: 5,4 dtk, lampu mendominasi frame. Usulan: Pendekkan; turunkan lampu dari komposisi.
- **EV-02-S21** — Sekarang: "Kenapa nomornya berulang?" tanpa memperlihatkan nomor yang berulang. Usulan: Insert benda yang dia baca.
- **EV-02-S22** — Sekarang: Reaksi setelah info sudah dipahami. Usulan: Pendekkan.
- **EV-03-S01** — Sekarang: 9 dtk berjalan tanpa dialog atau info baru. Usulan: Dua langkah awal, lalu potong ke depan lift.
- **EV-03-S02** — Sekarang: Aksi menekan tidak terlihat. Usulan: Insert tangan dan tombol.
- **EV-03-S06** — Sekarang: 6 dtk hanya masuk. Usulan: Potong saat Lina sudah melewati ambang.
- **EV-03-S07** — Sekarang: Wajah tidak terlihat saat Lina bertanya. Usulan: Two-shot dari sisi pintu.
- **EV-03-S08** — Sekarang: Kepala mendominasi frame. Usulan: Insert indikator/tombol.
- **EV-03-S11** — Sekarang: —. Usulan: Potong setelah angka 3 menyala.
- **EV-04-S04** — Sekarang: 7 dtk berjalan; sosok plafon sangat mencolok di tengah frame (niatnya halus). Usulan: Perpendek; sosok muncul singkat di tepi frame.
- **EV-04-S05** — Sekarang: 2,7 dtk tanpa tokoh atau peristiwa, padahal mereka sedang berjalan di luar frame. Usulan: Langsung potong ke lukisan.
- **EV-04-S13** — Sekarang: 7 dtk pose sama, "udaranya berubah" tanpa perubahan visual. Usulan: Reaksi napas/lampu meredup, atau potong lebih cepat.
- **EV-04-S14** — Sekarang: Sorot senter tidak tampak pada frame. Usulan: Perlihatkan sorot bergerak ke ujung.
- **EV-04-S15** — Sekarang: Pose berpikir tanpa info baru. Usulan: Gabungkan dengan S14.
- **EV-04-S16** — Sekarang: Reaksi diam 2,8 dtk mengulang S12–S13. Usulan: Buang.
- **EV-04-S17** — Sekarang: 4,5 dtk, satu baris pendek dari Ari. Usulan: Perlihatkan Ari yang berbicara atau pintu 307.
- **EV-04-S18** — Sekarang: Komposisi berulang, 4,6 dtk. Usulan: Potong langsung ke nomor 307 (S19).
- **EV-04-S21** — Sekarang: Aksi buka pintu kurang terbaca. Usulan: Insert gagang 307.
- **EV-05-S06** — Sekarang: Reaksi sebelum ada yang ditemukan. Usulan: Pendekkan.
- **EV-05-S07** — Sekarang: "Buku nomor 307" tetapi sampul/nomor buku tidak diperlihatkan dekat. Usulan: Insert buku saat disebut.
- **EV-05-S09** — Sekarang: Pintu baru dimunculkan (25,5 dtk) saat kamera tidak melihatnya. Usulan: Sisipkan reveal pintu setelah reaksi Lina.
- **EV-05-S12** — Sekarang: 14,4 dtk satu framing, 3 baris dialog; ±8 dtk pertama nyaris sama. Usulan: Reveal pintu → Ari berjalan → close reaksi.
- **EV-05-S13** — Sekarang: "Engselnya berkarat" menyusul tanpa memperlihatkan engsel (S13–S14). Usulan: Insert engsel.
- **EV-05-S16** — Sekarang: ±3,4 dtk diam. Usulan: Pendekkan.
- **EV-05-S18** — Sekarang: 2,8 dtk hening; denah sudah dilihat di S08. Usulan: Buang atau pendekkan ke 1 dtk.
- **EV-05-S19** — Sekarang: 3 dtk hening, tanpa info baru. Usulan: Buang.
- **EV-05-S20** — Sekarang: 3,3 dari 3,6 dtk diam. Usulan: Pendekkan.
- **EV-05-S26** — Sekarang: 4,5 dtk, 3,3 diam. Usulan: Sisakan satu beat reaksi.
- **EV-05-S32** — Sekarang: Mengulang S31; denah muncul untuk keempat kalinya. Usulan: Gabungkan dengan S31.
- **EV-05-S34** — Sekarang: Ekor reaksi. Usulan: Gabungkan dengan S33.
- **EV-05-S36** — Sekarang: 6 dtk untuk keluar. Usulan: Potong saat keduanya di ambang.
- **EV-06-S02** — Sekarang: Perjalanan lift EV-06 (S01–S05) 23,6 dtk tanpa dialog. Usulan: Langsung dari pintu lift membuka.
- **EV-06-S04** — Sekarang: 3 dtk tanpa gerak. Usulan: Sisakan kilasan indikator atau buang.
- **EV-06-S05** — Sekarang: 7,2 dtk keluar lift. Usulan: Pendekkan bagian pintu tertutup.
- **EV-06-S07** — Sekarang: "Panel masih hidup" dan "kabelnya ke lantai empat" tanpa panel/kabel. Usulan: Insert panel dan kabel.
- **EV-06-S08** — Sekarang: Mulai rangkaian 6 close-up (S08–S13, ±21 dtk) membahas panel yang belum terlihat. Usulan: Panel diperlihatkan lebih dulu.
- **EV-06-S11** — Sekarang: 4 dari 5 dtk diam. Usulan: Pendekkan.
- **EV-06-S12** — Sekarang: 3,4 dtk diam. Usulan: Pendekkan.
- **EV-06-S13** — Sekarang: Kilatan, tidak terbaca. Usulan: Hapus cut (durasi tetap).
- **EV-06-S15** — Sekarang: 3,5 dtk diam, wajah kurang terbaca. Usulan: Pendekkan atau reframe.
- **EV-06-S16** — Sekarang: 7 dtk; lanjut S17–S18 dan EV-07 S01–S03 (±31 dtk tanpa dialog sampai 404). Usulan: Pintu lift menutup → langsung indikator 4.
- **EV-07-S01** — Sekarang: 6,8 dtk keluar lift. Usulan: Mulai saat Ari sudah keluar.
- **EV-07-S05** — Sekarang: Mencoba gagang dan indra Lina dalam satu framing; Lina hanya siluet gelap di tepi. Usulan: Insert tangan di gagang, lalu close Lina saat ia merasakan.
- **EV-07-S09** — Sekarang: 9,4 dtk framing sama dengan S05. Usulan: Variasikan ke close Ari.
- **EV-07-S11** — Sekarang: "Aku periksa celah bawahnya" tetapi Ari tidak berjongkok/memeriksa; hanya mengangkat senter. Sesudahnya "Ari, jangan diintip". Usulan: Ari jongkok ke celah, atau susun ulang sehingga S07 menjadi sudut pandangnya.
- **EV-07-S13** — Sekarang: 3 dtk diam. Usulan: Pendekkan.
- **EV-07-S14** — Sekarang: 3,1 dtk tanpa suara maupun perkembangan baru. Usulan: Buang atau beri satu ketukan pelan.
- **EV-07-S18** — Sekarang: 6,6 dtk berjalan. Usulan: Pendekkan.
- **EV-07-S19** — Sekarang: 8 dtk berjalan lagi; 404 di belakang membuat arah membingungkan. Usulan: Potong ke EV-08 lebih cepat.
- **EV-08-S01** — Sekarang: 11,4 dtk; pintu sudah renggang sejak awal. Usulan: Mulai lebih dekat; simpan reveal tangga.
- **EV-08-S06** — Sekarang: "Kita jalan bersama" tidak terlihat wajahnya; 4,8 dtk diam. Usulan: Two-shot dari depan.
- **EV-09-S02** — Sekarang: 8,4 dtk, 8,2 diam; hanya hujan dan angin, tidak ada info baru. Usulan: Sisakan ±3 dtk.
- **EV-09-S06** — Sekarang: Ekor reaksi ±3 dtk. Usulan: Pendekkan.

## 14. Priority List

- **P0 Kritis:** EV-02-S02, EV-07-S11
- **P1 Tinggi:** EV-00-S02, EV-02-S03, EV-02-S21, EV-03-S02, EV-04-S05, EV-04-S16, EV-04-S17, EV-04-S18, EV-05-S07, EV-05-S09, EV-05-S12, EV-05-S13, EV-05-S19, EV-05-S32, EV-06-S02, EV-06-S07, EV-06-S08, EV-06-S11, EV-06-S16, EV-07-S05, EV-08-S06, EV-09-S02
- **P2 Sedang:** EV-01-S03, EV-01-S07, EV-01-S15, EV-02-S15, EV-02-S17, EV-03-S01, EV-03-S06, EV-03-S07, EV-03-S08, EV-04-S04, EV-04-S13, EV-04-S14, EV-04-S15, EV-04-S21, EV-05-S16, EV-05-S18, EV-05-S20, EV-05-S26, EV-06-S04, EV-06-S05, EV-06-S12, EV-06-S13, EV-06-S15, EV-07-S01, EV-07-S07, EV-07-S09, EV-07-S13, EV-07-S14, EV-07-S18, EV-07-S19, EV-08-S01
- **P3 Rendah (termasuk shot yang dipertahankan):** EV-01-S08, EV-01-S09, EV-02-S08, EV-02-S10, EV-02-S19, EV-02-S22, EV-03-S10, EV-03-S11, EV-04-S07, EV-05-S06, EV-05-S22, EV-05-S24, EV-05-S31, EV-05-S34, EV-05-S36, EV-06-S14, EV-07-S03, EV-07-S08, EV-07-S17, EV-09-S01, EV-09-S06, EV-09-S07, EV-09-S08, EV-09-S09, EV-09-S10

## 15. Estimated Editorial Impact

Jika semua SHORTEN/CUT/RESTRUCTURE diterapkan, event berkurang sekitar 104–144 detik; durasi total menjadi sekitar 9:28–10:08 (sekarang 11:52). Angka ini perkiraan: insert baru yang diusulkan akan memakai sebagian waktu yang dihemat, dan pemangkasan shot yang berisi dialog dibatasi panjang barisnya.

**Perhatian:** hasil itu di bawah target durasi proyek (±11:45). Jika target dipertahankan, sebagian waktu yang dihemat perlu diisi insert petunjuk dan suspense yang berkembang, atau target diturunkan. Ini keputusan Anda.

## 16. Unverified Areas and Limitations

- Film tidak ditonton bergerak dan audio tidak didengarkan. Ritme, lip sync, ambience, ketukan, dan J/L-cut **NOT VERIFIED**.
- Gambar sampel ±1–2 detik; gerak singkat di antaranya bisa terlewat.
- Grafis SwiftShader tanpa GPU; kecerahan di perangkat lain bisa berbeda.
- Kartu disclaimer, judul, penutup, dan transisi (fade/dissolve) tidak diperiksa visualnya.
- Video `output/*_UJI.mp4` dan preview lama tidak dipakai karena tidak mencerminkan timeline sekarang.
- Kolom "Justified?" dan rekomendasi adalah penilaian saya, bukan hasil uji penonton.

## 17. Final Recommendations

1. Perbaiki dua P0 (EV-02-S02, EV-07-S11).
2. Tambah insert untuk benda yang disebut (bagian 12), terutama pintu baru EV-05 dan panel EV-06.
3. Ringkas perjalanan lift kedua dan seterusnya.
4. Pangkas close-up reaksi diam di EV-04, EV-05, EV-06.
5. Jangan sentuh shot di bagian 8.
6. Tunda render penuh 1080p sampai keputusan editing disetujui.
