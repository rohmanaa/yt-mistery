# EP01: Audit Dead Air dan Pacing V2

Basis: `main` @ `adc0f3f00f0eee8d0974c86537c95c30f84d7fff` · AUDIT SAJA: source tidak diubah, tidak ada commit. Audio **tidak didengarkan**, playback penuh **tidak dilakukan**.

## 1. Executive summary

- 10 event, 188 shot, 635.9 dtk (10:35.9) timeline cerita, tanpa kartu pembuka/penutup.
- Film masih terasa menunggu terutama pada **perjalanan** (lift EV-06, lorong EV-07, serah kunci EV-02) dan **pengulangan insert** (denah EV-05, panel EV-06).
- Tidak ditemukan P0 baru dari gambar diam. P1: 17 temuan, termasuk 7 shot kilatan (0,0 sampai 0,3 dtk).
- Perkiraan hemat (penilaian editorial): **64 sampai 110 dtk**, menjadi sekitar 8:45.8 sampai 9:31.4.

## 2. Basis source

`scripts/timeline.js` dengan semua pengubah (expansion, bridges, sutradara per event, meja sunting), dijalankan lewat `StoryPlayer` dan `StoryDirector` asli. Voice: 71 berkas MP3 (durasi diukur). Harness produksi tidak dijalankan. Working tree bersih; stash tidak disentuh (V5 stash tidak ada di clone ini).

## 3. Metode

Tiap event disimulasikan 30 fps. Per shot: jalan (posisi berubah), gestur (rotasi sendi), dialog (durasi voice), diam (tanpa ketiganya; napas diabaikan), pembicara di luar layar (proyeksi kepala, tidak memperhitungkan halangan). Satu gambar per shot di 55% durasinya, 640x360. ID `EV-xx-Snn` = urutan langkah `shot`.
Keterbatasan: ambang gerak adalah heuristik saya; satu gambar tidak menunjukkan gerak; shot yang lebih panjang bisa berubah di luar titik sampel.

## 4 dan 6. Per event: durasi dan idle (hasil ukur)

| Event | Mulai | Durasi | Shot | Dialog | Jalan | Diam | Diam terpanjang |
|---|---|---|---|---|---|---|---|
| EV-00 | 0:00.0 | 10.0 | 4 | 4.1 | 0.0 | 3.4 | 2.0 (S02) |
| EV-01 | 0:10.0 | 64.0 | 17 | 20.8 | 20.4 | 13.5 | 1.9 (S13) |
| EV-02 | 1:14.0 | 73.0 | 24 | 22.1 | 25.0 | 20.6 | 2.2 (S06) |
| EV-03 | 2:27.0 | 41.5 | 12 | 8.7 | 12.0 | 13.4 | 2.1 (S12) |
| EV-04 | 3:08.5 | 66.5 | 21 | 15.5 | 24.0 | 13.9 | 3.1 (S17) |
| EV-05 | 4:15.0 | 130.2 | 44 | 43.0 | 33.4 | 36.2 | 3.5 (S24) |
| EV-06 | 6:25.2 | 67.4 | 23 | 13.0 | 25.8 | 22.0 | 3.2 (S17) |
| EV-07 | 7:32.6 | 95.8 | 25 | 21.7 | 34.0 | 18.5 | 2.1 (S11) |
| EV-08 | 9:08.4 | 42.0 | 8 | 12.8 | 13.7 | 10.9 | 3.3 (S06) |
| EV-09 | 9:50.4 | 45.5 | 10 | 7.1 | 0.0 | 30.5 | 5.0 (S10) |
| **Total** | | **635.9** | **188** | **168.8** | **188.4** | **182.9** | |

Kategori dapat tumpang tindih (bicara sambil jalan).

## 5. Temuan shot

Start/End = detik dalam event.

| Shot | Start | End | Durasi | Aktivitas | Masalah | Fungsi | Kelas | Keputusan | Prio | Hemat (dtk) |
|---|---|---|---|---|---|---|---|---|---|---|
| EV-01-S09 | 25.4 | 32.4 | 7.0 | Lina dan Ari di teras | 7 dtk; latar gelap kosong, hotel hilang dari gambar (juga S05-S07) | dialog arsip | C | REFRAME | P2 | 1-2 |
| EV-01-S10 | 32.4 | 38.8 | 6.4 | Ari bertangan di mulut | mulut tertutup saat berbicara; pose sama 6 dtk | dialog | C | REFRAME | P2 | 0.5-1.5 |
| EV-01-S15 | 52.0 | 55.0 | 3.0 | Ari di pintu | 3 dtk, gagang dan daun pintu sulit dibaca dari gambar diam | masuk hotel | F | SHORTEN | P3 | 0-1 |
| EV-01-S17 | 58.6 | 64.0 | 5.4 | berjalan menjauh di lorong masuk | 5,4 dtk satu arah, lalu EV-02 S01-S03 meneruskan jalan (total sekitar 17 dtk) | perpindahan | F | SHORTEN | P2 | 2-3 |
| EV-02-S03 | 4.0 | 11.3 | 7.3 | berjalan masuk lobi | 7,3 dtk, satu dialog pendek | hook "Ada orang?" | F | SHORTEN | P2 | 1.5-3 |
| EV-02-S04 | 11.3 | 15.0 | 3.7 | two-shot | 2 dtk tanpa gerak/dialog | peringatan Lina | C | SHORTEN | P2 | 0.5-1.5 |
| EV-02-S06 | 17.4 | 21.9 | 4.5 | Ari membelakangi | 2,4 dtk diam | jeda sebelum debu | C | SHORTEN | P3 | 0.5-1.5 |
| EV-02-S17 | 43.6 | 52.4 | 8.8 | Attendant berjalan memutari meja | 8,8 dtk tanpa dialog, satu framing | staging serah kunci | F | RESTRUCTURE | P1 | 5-6.5 |
| EV-02-S20 | 57.2 | 57.4 | 0.2 | shot 0.20 dtk | terlalu pendek untuk dibaca; tampil sebagai kedipan atau tidak sempat tampil | tidak ada | H | CUT | P1 | 0-0.2 |
| EV-02-S21 | 57.4 | 62.8 | 5.4 | Attendant kembali, Ari dekat meja | 5,4 dtk tanpa dialog; Ari terpotong di tepi | penutup serah kunci | F | SHORTEN | P2 | 2.5-3.5 |
| EV-02-S22 | 62.8 | 66.6 | 3.8 | dari atas kepala Ari, register | "nomornya berulang" tetapi yang tampak register; deret 307 ada di brosur (S16) | petunjuk | G | REFRAME | P2 | 0-0 |
| EV-02-S24 | 69.9 | 73.0 | 3.1 | Lina diam | 3,1 dtk tanpa dialog, 2,4 dtk diam | penutup adegan | E | SHORTEN | P2 | 1.5-2 |
| EV-03-S03 | 6.0 | 8.0 | 2.0 | close tombol panggil | pada frame sampel hanya lampu, tangan tidak tampak | memanggil lift | B | NEEDS PLAYBACK VERIFICATION | P2 | 0-0 |
| EV-03-S07 | 16.0 | 22.0 | 6.0 | masuk kabin | 6 dtk tanpa dialog | masuk lift | F | SHORTEN | P3 | 1-2 |
| EV-03-S08 | 22.0 | 28.3 | 6.3 | dari atas, punggung keduanya | 6,3 dtk, wajah pembicara tidak terlihat | tanya jawab tombol | C | REFRAME | P2 | 0.5-1 |
| EV-03-S10 | 30.2 | 33.0 | 2.8 | menunggu di kabin | 2,8 dtk tanpa dialog | jeda | E | SHORTEN | P3 | 0.5-1.5 |
| EV-04-S04 | 8.5 | 15.5 | 7.0 | berjalan ke depan, makhluk plafon | 7 dtk jalan; makhluk di pojok terbaca samar | ancaman latar | F | SHORTEN | P2 | 1.5-2.5 |
| EV-04-S05 | 15.5 | 15.7 | 0.2 | shot 0.20 dtk | terlalu pendek untuk dibaca; tampil sebagai kedipan atau tidak sempat tampil | tidak ada | H | CUT | P1 | 0-0.2 |
| EV-04-S13 | 32.9 | 39.9 | 7.0 | two-shot | 7 dtk satu framing | "udaranya berubah" | C | SHORTEN | P2 | 1.5-2.5 |
| EV-04-S15 | 43.9 | 47.9 | 4.0 | Ari bertangan di mulut | pose menutupi mulut; berulang di S18 | dialog | C | REFRAME | P2 | 0.5-1.5 |
| EV-04-S16 | 47.9 | 47.9 | 0.0 | shot 0.00 dtk | terlalu pendek untuk dibaca; tampil sebagai kedipan atau tidak sempat tampil | tidak ada | H | CUT | P1 | 0-0 |
| EV-04-S17 | 47.9 | 52.4 | 4.5 | close Lina | 4,5 dtk, 3,1 dtk diam berturut | reaksi | D | SHORTEN | P1 | 2-3 |
| EV-04-S21 | 60.3 | 66.5 | 6.2 | Ari di depan 307 | 6,2 dtk; pintu dan tangan tidak terbaca pada frame | membuka kamar | B | REFRAME | P1 | 1-2 |
| EV-05-S01 | 0.0 | 3.4 | 3.4 | masuk kamar | punggung dan kepala menutupi pintu (S01-S02) | masuk 307 | F | REFRAME | P2 | 0.5-1.5 |
| EV-05-S06 | 16.0 | 18.8 | 2.8 | close Lina | reaksi sebelum ada temuan, 1,9 dtk diam | firasat | D | SHORTEN | P3 | 0.5-1.5 |
| EV-05-S19 | 45.6 | 50.4 | 4.8 | insert denah | Lina berkata "jangan sentuh pintu" sementara layar menampilkan denah; pembicara 4,6 dtk di luar layar | reaksi atas pintu baru | G | RESTRUCTURE | P1 | 0-0 |
| EV-05-S24 | 61.9 | 66.9 | 5.0 | two-shot jauh | 3,5 dtk diam berturut | debat pintu | E | SHORTEN | P1 | 2-2.5 |
| EV-05-S26 | 68.6 | 68.8 | 0.2 | shot 0.20 dtk | terlalu pendek untuk dibaca; tampil sebagai kedipan atau tidak sempat tampil | tidak ada | H | CUT | P1 | 0-0.2 |
| EV-05-S27 | 68.8 | 68.8 | 0.0 | shot 0.00 dtk | terlalu pendek untuk dibaca; tampil sebagai kedipan atau tidak sempat tampil | tidak ada | H | CUT | P1 | 0-0 |
| EV-05-S29 | 72.4 | 77.4 | 5.0 | Ari ke meja | 5 dtk berjalan | menuju buku | F | SHORTEN | P3 | 1-2 |
| EV-05-S31 | 83.6 | 86.8 | 3.2 | reaksi sebelum "Nama siapa?" | 2,3 dtk diam | jeda sebelum reveal nama | C | SHORTEN | P3 | 0-1 |
| EV-05-S39 | 108.0 | 113.5 | 5.5 | denah lagi, jari menelusuri | 5,5 dtk, 3,3 dtk diam; denah tampil di S10, S19, S26, S27, S38, S39, S40 | petunjuk basement | D | SHORTEN | P1 | 2-3 |
| EV-05-S40 | 113.5 | 115.5 | 2.0 | denah lagi | sudut hampir sama dengan S39 | tidak ada info baru | D | CUT | P2 | 1-2 |
| EV-05-S44 | 124.2 | 130.2 | 6.0 | keluar kamar | S43-S44 10,8 dtk tanpa dialog | keluar 307 | F | SHORTEN | P2 | 2.5-4 |
| EV-06-S02 | 3.0 | 9.0 | 6.0 | menunggu lift di lantai 3 | 6 dtk; S01-S05 total 21 dtk tanpa dialog | turun ke B1 | F | RESTRUCTURE | P1 | 3-4 |
| EV-06-S05 | 14.2 | 21.4 | 7.2 | keluar lift di B1 | 7,2 dtk jalan | tiba di basement | F | SHORTEN | P1 | 3-4 |
| EV-06-S08 | 27.4 | 34.0 | 6.6 | two-shot | 6,6 dtk, 4,2 dtk tanpa dialog/gerak | kabel | C | SHORTEN | P2 | 2-3 |
| EV-06-S17 | 48.1 | 53.0 | 4.9 | close Lina | 3,2 dtk diam berturut | reaksi | C | SHORTEN | P2 | 1.5-2.5 |
| EV-06-S18 | 53.0 | 57.6 | 4.6 | insert panel 404 (keempat kali) | S07, S09, S14, S18 menampilkan panel yang sama | sakelar menyala | D | SHORTEN | P2 | 1-2 |
| EV-06-S22 | 62.4 | 65.4 | 3.0 | masuk lift lagi | S20-S23 8,5 dtk tanpa dialog | naik ke lantai 4 | F | SHORTEN | P3 | 2-3 |
| EV-07-S02 | 6.8 | 10.6 | 3.8 | berjalan di lorong merah | S01-S03 18,6 dtk tanpa dialog | pendekatan ke 404 | F | SHORTEN | P2 | 3-5 |
| EV-07-S07 | 25.6 | 39.1 | 13.5 | punggung Ari di depan pintu | 13,5 dtk satu framing, dialog hanya 2,8 dtk | gagang dingin | C | RESTRUCTURE | P1 | 5-7 |
| EV-07-S11 | 50.6 | 60.0 | 9.4 | wide lorong | 9,4 dtk statis; wajah Lina tidak terbaca | Lina pulih | C | RESTRUCTURE | P2 | 2-4 |
| EV-07-S13 | 66.0 | 66.2 | 0.2 | shot 0.20 dtk | terlalu pendek untuk dibaca; tampil sebagai kedipan atau tidak sempat tampil | tidak ada | H | CUT | P1 | 0-0.2 |
| EV-07-S18 | 76.5 | 76.8 | 0.3 | shot 0.30 dtk | terlalu pendek untuk dibaca; tampil sebagai kedipan atau tidak sempat tampil | tidak ada | H | CUT | P1 | 0-0.3 |
| EV-07-S23 | 89.2 | 91.8 | 2.6 | berjalan ke cahaya lalu balik | S21-S25 14 dtk, dialog 2,6 dtk | pindah ke pintu putih | F | SHORTEN | P3 | 2-4 |
| EV-08-S01 | 0.0 | 11.4 | 11.4 | berjalan ke pintu putih | 11,4 dtk satu gerak kamera | mendekati pintu | F | SHORTEN | P2 | 2-4 |
| EV-08-S06 | 26.5 | 32.6 | 6.1 | two-shot berpegangan | 6,1 dtk, 4,8 dtk diam | "kita jalan bersama" | E | SHORTEN | P1 | 3-4 |
| EV-09-S02 | 5.0 | 8.9 | 3.9 | keduanya berdiri | 3,9 dtk tanpa dialog setelah establishing 5 dtk | tiba di atap | E | SHORTEN | P2 | 1.5-2 |
| EV-09-S07 | 26.4 | 29.5 | 3.1 | close Ari diam | 3,1 dtk tanpa dialog | reaksi sebelum reveal fasad | E | SHORTEN | P3 | 0.5-1.5 |

Kelas: A=Justified suspense, B=Story information, C=Character acting, D=Redundant action, E=Unintentional idle, F=Slow transition, G=Visual info missing, H=Continuity/cut problem.

## 7. Animasi dan acting (dari gambar diam)

- **Pose "berpikir" menutupi mulut** saat bicara: EV-01-S10/S12, EV-02-S07/S13, EV-04-S15/S18, EV-05-S22, EV-06-S15/S16. Ini membuat lip-sync tidak terlihat dan pose terasa diulang. P2.
- Ari sering dilihat dari belakang pada momen aksi (EV-05-S37, EV-07-S07), sehingga ekspresi dan tangan hilang.
- Jangan menambah gerak acak untuk menutup jeda; potong shot-nya.
- Kaki meluncur, anticipation/follow-through, dan transisi antaranimasi: **NOT VERIFIED** (butuh playback).

## 8. Kamera

Kamera diam 6 dtk atau lebih dengan dialog kurang dari separuhnya: EV-01-S09 (7.0), EV-02-S03 (7.3), EV-02-S17 (8.8), EV-03-S07 (6.0), EV-04-S21 (6.2), EV-05-S30 (6.2), EV-05-S44 (6.0), EV-06-S02 (6.0), EV-06-S05 (7.2), EV-06-S08 (6.6), EV-07-S01 (6.8), EV-07-S07 (13.5), EV-07-S10 (6.6), EV-07-S11 (9.4), EV-08-S06 (6.1), EV-08-S07 (6.0), EV-09-S06 (6.0).
Teknik yang disarankan: cut on action untuk perjalanan, cut to destination untuk lift, reaction shot untuk EV-07-S07, J-cut dialog untuk EV-06-S01-S05.

## 9. Audio dan hening

**Suara tidak didengarkan; mutu, sinkron, dan kecukupan ambience NOT VERIFIED.** Dari data: jeda tanpa dialog 10 dtk atau lebih (waktu global):

| Dari | Sampai | Durasi |
|---|---|---|
| 0:55.1 | 1:21.3 | 26.2 |
| 1:56.7 | 2:17.3 | 20.6 |
| 2:21.6 | 2:35.2 | 13.6 |
| 2:37.2 | 2:50.2 | 13.0 |
| 3:03.2 | 3:27.0 | 23.8 |
| 4:02.7 | 4:34.0 | 31.3 |
| 4:40.7 | 4:57.0 | 16.3 |
| 6:14.4 | 6:49.6 | 35.2 |
| 7:23.4 | 7:52.2 | 28.8 |
| 8:17.5 | 8:28.9 | 11.5 |
| 8:57.8 | 9:13.4 | 15.6 |
| 9:39.5 | 10:02.7 | 23.2 |
| 10:13.4 | 10:35.9 | 22.5 |

Musik/SFX selama jeda ini tidak dinilai.

## 10. Informasi visual yang kurang

- EV-05-S19: ancaman yang dibicarakan (pintu) tidak di layar.
- EV-02-S22: "nomor berulang" diucapkan di atas register.
- "Buku nomor 307" (EV-05-S07-S09): yang tampak halaman; nomor di sampul tidak terlihat jelas.
- EV-03-S03 dan EV-04-S21: aksi tangan (tombol, gagang) NEEDS PLAYBACK VERIFICATION.
- Tiga ketukan: cue ada di timeline; bunyinya NOT VERIFIED.

## 11. Kontinuitas

- Shot kilatan (lihat tabel, kelas H) kemungkinan sisa pemangkasan `skip`: cut lama belum dibuang.
- Kontinuitas posisi antar-cut dan status pintu: tidak diuji frame-per-frame pada audit ini.

## 12. Suspense yang dipertahankan

| Shot | Durasi | Alasan |
|---|---|---|
| EV-00-S03 | 3.2 | buku tamu: hook |
| EV-01-S02 | 3.0 | bayangan di jendela |
| EV-01-S11 | 2.1 | jendela kini kosong |
| EV-02-S05 | 2.4 | Attendant diam |
| EV-02-S10 | 5.5 | Attendant tahu nama |
| EV-02-S12 | 3.2 | register ARI & LINA |
| EV-02-S19 | 3.0 | perpindahan kartu |
| EV-03-S11 | 4.0 | sosok di belakang kabin |
| EV-03-S12 | 4.5 | indikator 3 |
| EV-04-S07 | 2.0 | Hallway Watcher |
| EV-04-S11 | 2.3 | lorong kosong lagi |
| EV-05-S12 | 2.6 | pintu 307 kedua |
| EV-05-S21 | 2.4 | engsel berkarat |
| EV-05-S32 | 4.0 | halaman nama dan tanggal besok |
| EV-07-S03 | 8.0 | dolly ke 404 |
| EV-07-S09 | 3.0 | celah pintu saat ketukan |
| EV-07-S10 | 6.6 | mata Lina |
| EV-07-S15 | 2.0 | mengintip celah |
| EV-09-S08 | 7.0 | fasad dan jendela |
| EV-09-S09 | 3.0 | jendela merah |
| EV-09-S10 | 6.0 | siluet terakhir |

Total 79.8 dtk. Ini pilihan saya, bukan hasil ukur.

## 13. Dibanding audit lama (basis 14eb04d)

| Temuan lama | Kondisi sekarang | Status | Bukti |
|---|---|---|---|
| "Ada orang?" padahal petugas terlihat | petugas tidak tampak di shot awal | RESOLVED | gambar EV-02-S01-S03 |
| Aksi periksa celah tidak ada | Ari membungkuk, insert celah | RESOLVED | EV-07-S14/S15 |
| Cold open tanpa buku | halaman buku ditampilkan | RESOLVED | EV-00-S03 |
| Serah kunci tertutup badan | kartu terlihat | RESOLVED | EV-02-S19 |
| Engsel tidak diperlihatkan | insert engsel | RESOLVED | EV-05-S21 |
| Panel baru terlihat terlambat | insert lebih awal | RESOLVED | EV-06-S07 |
| Teras EV-01 diam | sudah dipecah; latar kosong | OPEN (sebagian) | S05-S10 |
| Petugas berjalan lama | masih 8,8 dtk | OPEN | EV-02-S17 |
| EV-09 diam di awal | masih sekitar 4 dtk | OPEN (sebagian) | EV-09-S02 |
| Shot kilatan 0,0-0,3 dtk | baru ditemukan | NEW | tabel kelas H |
| Denah diulang berkali-kali | bertambah jelas | NEW/OPEN | EV-05 |
| Sinkron audio | tidak dipastikan | UNVERIFIED | |

## 14. Prioritas

- **P1** (17): EV-02-S17, EV-02-S20, EV-04-S05, EV-04-S16, EV-04-S17, EV-04-S21, EV-05-S19, EV-05-S24, EV-05-S26, EV-05-S27, EV-05-S39, EV-06-S02, EV-06-S05, EV-07-S07, EV-07-S13, EV-07-S18, EV-08-S06
- **P2** (23): EV-01-S09, EV-01-S10, EV-01-S17, EV-02-S03, EV-02-S04, EV-02-S21, EV-02-S22, EV-02-S24, EV-03-S03, EV-03-S08, EV-04-S04, EV-04-S13, EV-04-S15, EV-05-S01, EV-05-S40, EV-05-S44, EV-06-S08, EV-06-S17, EV-06-S18, EV-07-S02, EV-07-S11, EV-08-S01, EV-09-S02
- **P3** (10): EV-01-S15, EV-02-S06, EV-03-S07, EV-03-S10, EV-05-S06, EV-05-S29, EV-05-S31, EV-06-S22, EV-07-S23, EV-09-S07

## 15. Dampak editorial

Hasil ukur: 635.9 dtk. Perkiraan hemat 64-110 dtk (dijumlah per shot, tidak tumpang tindih). Dialog tidak dipotong. Angka final baru pasti setelah playback; tidak ada target durasi yang dipaksakan.

## 16. Belum diverifikasi

Playback penuh, audio, lip-sync, gerak kaki, rasa tempo cut, kartu pembuka/judul/penutup, dan HP asli.

## 17. Rekomendasi

1. Buang shot kilatan (murah, risiko kecil).
2. Pangkas perjalanan: EV-06-S01-S05, EV-02-S17, EV-07-S01-S03 dan S07.
3. Kurangi insert denah dan panel menjadi masing-masing dua.
4. Ganti insert EV-05-S19 pada baris Lina dengan pintu atau wajahnya.
5. Render preview dan tonton sebelum pemangkasan lanjutan.

## Lampiran: semua shot (hasil ukur)

| Shot | Start | Durasi | Jalan | Dialog | Diam | Luar layar |
|---|---|---|---|---|---|---|
| EV-00-S01 | 0.0 | 1.8 | 0.0 | 0.0 | 0.3 | 0.0 |
| EV-00-S02 | 1.8 | 3.8 | 0.0 | 0.6 | 2.3 | 0.6 |
| EV-00-S03 | 5.6 | 3.2 | 0.0 | 3.2 | 0.0 | 3.2 |
| EV-00-S04 | 8.8 | 1.2 | 0.0 | 0.3 | 0.8 | 0.3 |
| EV-01-S01 | 0.0 | 3.0 | 2.2 | 0.0 | 0.1 | 0.0 |
| EV-01-S02 | 3.0 | 3.0 | 3.0 | 0.0 | 0.0 | 0.0 |
| EV-01-S03 | 6.0 | 4.6 | 3.2 | 2.7 | 0.9 | 0.0 |
| EV-01-S04 | 10.6 | 2.6 | 0.0 | 2.6 | 0.0 | 2.6 |
| EV-01-S05 | 13.2 | 2.2 | 0.0 | 0.4 | 1.1 | 0.0 |
| EV-01-S06 | 15.4 | 4.5 | 0.0 | 1.1 | 1.5 | 0.0 |
| EV-01-S07 | 19.9 | 2.5 | 0.0 | 1.0 | 1.5 | 0.0 |
| EV-01-S08 | 22.4 | 3.0 | 0.0 | 1.1 | 0.1 | 0.0 |
| EV-01-S09 | 25.4 | 7.0 | 0.0 | 3.2 | 1.7 | 0.0 |
| EV-01-S10 | 32.4 | 6.4 | 0.0 | 4.0 | 1.6 | 0.0 |
| EV-01-S11 | 38.8 | 2.1 | 0.0 | 2.1 | 0.0 | 2.1 |
| EV-01-S12 | 40.9 | 3.0 | 0.0 | 1.5 | 1.5 | 0.0 |
| EV-01-S13 | 43.9 | 4.1 | 0.0 | 1.2 | 2.1 | 0.0 |
| EV-01-S14 | 48.0 | 4.0 | 3.5 | 0.0 | 0.2 | 0.0 |
| EV-01-S15 | 52.0 | 3.0 | 0.0 | 0.0 | 1.1 | 0.0 |
| EV-01-S16 | 55.0 | 3.6 | 3.1 | 0.0 | 0.2 | 0.0 |
| EV-01-S17 | 58.6 | 5.4 | 5.4 | 0.0 | 0.0 | 0.0 |
| EV-02-S01 | 0.0 | 3.0 | 1.9 | 0.0 | 0.1 | 0.0 |
| EV-02-S02 | 3.0 | 1.0 | 1.0 | 0.0 | 0.0 | 0.0 |
| EV-02-S03 | 4.0 | 7.3 | 6.6 | 2.0 | 0.4 | 0.0 |
| EV-02-S04 | 11.3 | 3.7 | 0.0 | 1.7 | 2.0 | 0.0 |
| EV-02-S05 | 15.0 | 2.4 | 0.0 | 1.5 | 0.9 | 1.5 |
| EV-02-S06 | 17.4 | 4.5 | 0.0 | 1.1 | 2.4 | 0.0 |
| EV-02-S07 | 21.9 | 1.0 | 0.0 | 1.0 | 0.0 | 0.0 |
| EV-02-S08 | 22.9 | 1.5 | 0.0 | 0.6 | 0.9 | 0.6 |
| EV-02-S09 | 24.4 | 3.0 | 0.0 | 1.1 | 1.7 | 0.0 |
| EV-02-S10 | 27.4 | 5.5 | 0.0 | 3.6 | 1.6 | 1.1 |
| EV-02-S11 | 32.9 | 1.3 | 0.0 | 1.3 | 0.0 | 0.0 |
| EV-02-S12 | 34.2 | 3.2 | 0.0 | 1.3 | 1.9 | 1.3 |
| EV-02-S13 | 37.4 | 1.0 | 0.0 | 0.1 | 0.9 | 0.0 |
| EV-02-S14 | 38.4 | 3.0 | 0.0 | 1.1 | 1.6 | 0.0 |
| EV-02-S15 | 41.4 | 0.6 | 0.0 | 0.6 | 0.0 | 0.0 |
| EV-02-S16 | 42.0 | 1.6 | 0.0 | 0.7 | 0.9 | 0.7 |
| EV-02-S17 | 43.6 | 8.8 | 8.5 | 0.0 | 0.0 | 0.0 |
| EV-02-S18 | 52.4 | 1.8 | 0.5 | 0.0 | 0.4 | 0.0 |
| EV-02-S19 | 54.2 | 3.0 | 0.8 | 0.0 | 1.0 | 0.0 |
| EV-02-S20 | 57.2 | 0.2 | 0.1 | 0.0 | 0.0 | 0.0 |
| EV-02-S21 | 57.4 | 5.4 | 4.3 | 0.0 | 0.1 | 0.0 |
| EV-02-S22 | 62.8 | 3.8 | 1.3 | 3.3 | 0.0 | 0.0 |
| EV-02-S23 | 66.6 | 3.3 | 0.0 | 1.0 | 1.4 | 0.0 |
| EV-02-S24 | 69.9 | 3.1 | 0.0 | 0.0 | 2.4 | 0.0 |
| EV-03-S01 | 0.0 | 2.5 | 1.9 | 0.0 | 0.1 | 0.0 |
| EV-03-S02 | 2.5 | 3.5 | 3.5 | 0.0 | 0.0 | 0.0 |
| EV-03-S03 | 6.0 | 2.0 | 0.4 | 0.0 | 1.3 | 0.0 |
| EV-03-S04 | 8.0 | 4.2 | 0.0 | 2.0 | 1.6 | 0.0 |
| EV-03-S05 | 12.2 | 1.8 | 0.0 | 0.0 | 0.7 | 0.0 |
| EV-03-S06 | 14.0 | 2.0 | 0.5 | 0.0 | 1.2 | 0.0 |
| EV-03-S07 | 16.0 | 6.0 | 5.7 | 0.0 | 0.0 | 0.0 |
| EV-03-S08 | 22.0 | 6.3 | 0.0 | 3.8 | 1.3 | 0.0 |
| EV-03-S09 | 28.3 | 1.9 | 0.0 | 0.7 | 1.2 | 0.7 |
| EV-03-S10 | 30.2 | 2.8 | 0.0 | 0.0 | 1.1 | 0.0 |
| EV-03-S11 | 33.0 | 4.0 | 0.0 | 2.2 | 1.8 | 0.0 |
| EV-03-S12 | 37.0 | 4.5 | 0.0 | 0.0 | 3.1 | 0.0 |
| EV-04-S01 | 0.0 | 4.0 | 2.7 | 0.0 | 0.3 | 0.0 |
| EV-04-S02 | 4.0 | 2.2 | 2.2 | 0.0 | 0.0 | 0.0 |
| EV-04-S03 | 6.2 | 2.3 | 2.3 | 0.0 | 0.0 | 0.0 |
| EV-04-S04 | 8.5 | 7.0 | 7.0 | 0.0 | 0.0 | 0.0 |
| EV-04-S05 | 15.5 | 0.2 | 0.2 | 0.0 | 0.0 | 0.0 |
| EV-04-S06 | 15.7 | 5.6 | 2.2 | 1.5 | 1.0 | 1.5 |
| EV-04-S07 | 21.3 | 2.0 | 0.0 | 0.0 | 1.2 | 0.0 |
| EV-04-S08 | 23.3 | 1.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| EV-04-S09 | 24.3 | 1.6 | 0.0 | 1.1 | 0.1 | 1.1 |
| EV-04-S10 | 25.9 | 3.5 | 0.0 | 1.3 | 0.7 | 0.7 |
| EV-04-S11 | 29.4 | 2.3 | 0.0 | 0.0 | 0.4 | 0.0 |
| EV-04-S12 | 31.7 | 1.2 | 0.0 | 1.1 | 0.0 | 0.0 |
| EV-04-S13 | 32.9 | 7.0 | 0.0 | 4.0 | 1.5 | 0.0 |
| EV-04-S14 | 39.9 | 4.0 | 0.0 | 1.1 | 2.6 | 1.1 |
| EV-04-S15 | 43.9 | 4.0 | 0.0 | 2.5 | 1.5 | 0.0 |
| EV-04-S16 | 47.9 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| EV-04-S17 | 47.9 | 4.5 | 0.0 | 1.1 | 3.1 | 1.1 |
| EV-04-S18 | 52.4 | 2.1 | 0.0 | 1.8 | 0.3 | 0.0 |
| EV-04-S19 | 54.5 | 2.4 | 1.9 | 0.0 | 0.2 | 0.0 |
| EV-04-S20 | 56.9 | 3.4 | 3.4 | 0.0 | 0.0 | 0.0 |
| EV-04-S21 | 60.3 | 6.2 | 2.1 | 0.0 | 1.0 | 0.0 |
| EV-05-S01 | 0.0 | 3.4 | 2.3 | 0.0 | 0.1 | 0.0 |
| EV-05-S02 | 3.4 | 3.0 | 2.9 | 0.0 | 0.0 | 0.0 |
| EV-05-S03 | 6.4 | 2.6 | 1.5 | 0.0 | 0.2 | 0.0 |
| EV-05-S04 | 9.0 | 4.0 | 1.7 | 0.0 | 1.9 | 0.0 |
| EV-05-S05 | 13.0 | 3.0 | 3.0 | 0.0 | 0.0 | 0.0 |
| EV-05-S06 | 16.0 | 2.8 | 0.0 | 0.0 | 1.9 | 0.0 |
| EV-05-S07 | 18.8 | 0.5 | 0.0 | 0.3 | 0.0 | 0.0 |
| EV-05-S08 | 19.3 | 2.1 | 0.0 | 2.1 | 0.0 | 2.1 |
| EV-05-S09 | 21.4 | 1.2 | 0.0 | 1.1 | 0.0 | 0.0 |
| EV-05-S10 | 22.6 | 1.9 | 0.0 | 1.9 | 0.0 | 1.9 |
| EV-05-S11 | 24.5 | 0.9 | 0.0 | 0.9 | 0.0 | 0.9 |
| EV-05-S12 | 25.4 | 2.6 | 0.4 | 0.3 | 0.2 | 0.3 |
| EV-05-S13 | 28.0 | 1.4 | 0.1 | 0.0 | 0.4 | 0.0 |
| EV-05-S14 | 29.4 | 3.6 | 0.8 | 0.0 | 0.7 | 0.0 |
| EV-05-S15 | 33.0 | 3.0 | 0.0 | 0.0 | 1.0 | 0.0 |
| EV-05-S16 | 36.0 | 3.2 | 0.9 | 0.0 | 1.2 | 0.0 |
| EV-05-S17 | 39.2 | 2.6 | 2.6 | 0.0 | 0.0 | 0.0 |
| EV-05-S18 | 41.8 | 3.8 | 2.7 | 1.4 | 0.5 | 0.0 |
| EV-05-S19 | 45.6 | 4.8 | 0.0 | 4.6 | 0.0 | 4.6 |
| EV-05-S20 | 50.4 | 4.8 | 0.0 | 1.0 | 2.3 | 0.4 |
| EV-05-S21 | 55.2 | 2.4 | 0.0 | 2.2 | 0.2 | 2.2 |
| EV-05-S22 | 57.6 | 1.3 | 0.0 | 0.0 | 1.3 | 0.0 |
| EV-05-S23 | 58.9 | 3.0 | 0.0 | 1.1 | 1.9 | 0.0 |
| EV-05-S24 | 61.9 | 5.0 | 0.0 | 1.4 | 3.5 | 0.0 |
| EV-05-S25 | 66.9 | 1.7 | 0.0 | 1.2 | 0.3 | 0.0 |
| EV-05-S26 | 68.6 | 0.2 | 0.0 | 0.0 | 0.0 | 0.0 |
| EV-05-S27 | 68.8 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| EV-05-S28 | 68.8 | 3.6 | 0.0 | 0.2 | 2.5 | 0.0 |
| EV-05-S29 | 72.4 | 5.0 | 4.0 | 1.5 | 0.0 | 0.0 |
| EV-05-S30 | 77.4 | 6.2 | 0.0 | 3.0 | 1.2 | 0.0 |
| EV-05-S31 | 83.6 | 3.2 | 0.0 | 0.8 | 2.3 | 0.0 |
| EV-05-S32 | 86.8 | 4.0 | 0.0 | 3.6 | 0.4 | 3.6 |
| EV-05-S33 | 90.8 | 3.5 | 0.0 | 2.0 | 0.7 | 0.0 |
| EV-05-S34 | 94.3 | 2.0 | 0.0 | 1.1 | 0.7 | 1.1 |
| EV-05-S35 | 96.3 | 2.5 | 0.0 | 1.0 | 1.3 | 0.0 |
| EV-05-S36 | 98.8 | 3.0 | 0.0 | 1.1 | 1.6 | 0.0 |
| EV-05-S37 | 101.8 | 2.9 | 1.9 | 2.8 | 0.0 | 2.8 |
| EV-05-S38 | 104.7 | 3.3 | 0.0 | 0.8 | 1.9 | 0.0 |
| EV-05-S39 | 108.0 | 5.5 | 0.0 | 1.8 | 3.3 | 0.0 |
| EV-05-S40 | 113.5 | 2.0 | 0.0 | 1.5 | 0.4 | 0.0 |
| EV-05-S41 | 115.5 | 3.0 | 0.0 | 1.1 | 1.6 | 0.0 |
| EV-05-S42 | 118.5 | 1.1 | 0.0 | 0.9 | 0.2 | 0.0 |
| EV-05-S43 | 119.6 | 4.6 | 3.2 | 0.0 | 0.5 | 0.0 |
| EV-05-S44 | 124.2 | 6.0 | 5.4 | 0.0 | 0.1 | 0.0 |
| EV-06-S01 | 0.0 | 3.0 | 2.6 | 0.0 | 0.0 | 0.0 |
| EV-06-S02 | 3.0 | 6.0 | 4.5 | 0.0 | 0.5 | 0.0 |
| EV-06-S03 | 9.0 | 4.4 | 2.7 | 0.0 | 0.6 | 0.0 |
| EV-06-S04 | 13.4 | 0.8 | 0.0 | 0.0 | 0.4 | 0.0 |
| EV-06-S05 | 14.2 | 7.2 | 5.9 | 0.0 | 1.0 | 0.0 |
| EV-06-S06 | 21.4 | 3.4 | 3.4 | 0.4 | 0.0 | 0.0 |
| EV-06-S07 | 24.8 | 2.6 | 0.6 | 1.2 | 1.4 | 1.2 |
| EV-06-S08 | 27.4 | 6.6 | 0.0 | 2.0 | 4.2 | 0.0 |
| EV-06-S09 | 34.0 | 0.8 | 0.0 | 0.8 | 0.0 | 0.8 |
| EV-06-S10 | 34.8 | 2.4 | 0.0 | 0.4 | 1.3 | 0.0 |
| EV-06-S11 | 37.2 | 3.1 | 0.0 | 1.1 | 1.8 | 1.1 |
| EV-06-S12 | 40.3 | 2.5 | 0.0 | 0.5 | 1.4 | 0.0 |
| EV-06-S13 | 42.8 | 2.0 | 0.0 | 0.1 | 1.7 | 0.0 |
| EV-06-S14 | 44.8 | 1.0 | 0.0 | 1.0 | 0.0 | 1.0 |
| EV-06-S15 | 45.8 | 1.8 | 0.0 | 0.7 | 1.1 | 0.0 |
| EV-06-S16 | 47.6 | 0.5 | 0.0 | 0.0 | 0.1 | 0.0 |
| EV-06-S17 | 48.1 | 4.9 | 0.0 | 1.5 | 3.2 | 1.5 |
| EV-06-S18 | 53.0 | 4.6 | 0.0 | 2.7 | 1.9 | 2.7 |
| EV-06-S19 | 57.6 | 1.3 | 0.0 | 0.6 | 0.7 | 0.0 |
| EV-06-S20 | 58.9 | 1.4 | 0.8 | 0.0 | 0.2 | 0.0 |
| EV-06-S21 | 60.3 | 2.1 | 2.1 | 0.0 | 0.0 | 0.0 |
| EV-06-S22 | 62.4 | 3.0 | 3.0 | 0.0 | 0.0 | 0.0 |
| EV-06-S23 | 65.4 | 2.0 | 0.2 | 0.0 | 0.5 | 0.0 |
| EV-07-S01 | 0.0 | 6.8 | 5.7 | 0.0 | 0.1 | 0.0 |
| EV-07-S02 | 6.8 | 3.8 | 3.8 | 0.0 | 0.0 | 0.0 |
| EV-07-S03 | 10.6 | 8.0 | 8.0 | 0.0 | 0.0 | 0.0 |
| EV-07-S04 | 18.6 | 3.5 | 1.2 | 2.5 | 0.0 | 2.5 |
| EV-07-S05 | 22.1 | 1.1 | 0.8 | 0.6 | 0.0 | 0.0 |
| EV-07-S06 | 23.2 | 2.4 | 1.4 | 0.0 | 0.0 | 0.0 |
| EV-07-S07 | 25.6 | 13.5 | 0.9 | 2.8 | 5.0 | 0.0 |
| EV-07-S08 | 39.1 | 1.9 | 0.1 | 0.0 | 0.7 | 0.0 |
| EV-07-S09 | 41.0 | 3.0 | 0.3 | 1.9 | 0.0 | 1.9 |
| EV-07-S10 | 44.0 | 6.6 | 0.0 | 0.9 | 1.7 | 0.9 |
| EV-07-S11 | 50.6 | 9.4 | 0.0 | 3.0 | 2.9 | 0.0 |
| EV-07-S12 | 60.0 | 6.0 | 0.1 | 4.0 | 0.3 | 1.1 |
| EV-07-S13 | 66.0 | 0.2 | 0.2 | 0.2 | 0.0 | 0.0 |
| EV-07-S14 | 66.2 | 3.8 | 0.6 | 1.3 | 1.8 | 0.0 |
| EV-07-S15 | 70.0 | 2.0 | 0.0 | 1.1 | 0.8 | 1.1 |
| EV-07-S16 | 72.0 | 1.4 | 0.0 | 0.9 | 0.5 | 0.0 |
| EV-07-S17 | 73.4 | 3.1 | 1.2 | 0.0 | 0.7 | 0.0 |
| EV-07-S18 | 76.5 | 0.3 | 0.0 | 0.0 | 0.2 | 0.0 |
| EV-07-S19 | 76.8 | 2.1 | 0.0 | 0.0 | 1.1 | 0.0 |
| EV-07-S20 | 78.9 | 2.1 | 0.0 | 0.0 | 0.6 | 0.0 |
| EV-07-S21 | 81.0 | 7.2 | 2.1 | 2.6 | 2.0 | 0.0 |
| EV-07-S22 | 88.2 | 1.0 | 1.0 | 0.0 | 0.0 | 0.0 |
| EV-07-S23 | 89.2 | 2.6 | 2.6 | 0.0 | 0.0 | 0.0 |
| EV-07-S24 | 91.8 | 1.4 | 1.4 | 0.0 | 0.0 | 0.0 |
| EV-07-S25 | 93.2 | 2.6 | 2.5 | 0.0 | 0.0 | 0.0 |
| EV-08-S01 | 0.0 | 11.4 | 6.4 | 2.6 | 1.6 | 0.0 |
| EV-08-S02 | 11.4 | 5.5 | 0.0 | 2.7 | 1.9 | 0.0 |
| EV-08-S03 | 16.9 | 3.5 | 0.0 | 1.1 | 1.7 | 0.0 |
| EV-08-S04 | 20.4 | 3.5 | 0.0 | 2.5 | 0.0 | 0.0 |
| EV-08-S05 | 23.9 | 2.6 | 0.0 | 2.5 | 0.1 | 2.5 |
| EV-08-S06 | 26.5 | 6.1 | 0.0 | 1.3 | 4.8 | 0.0 |
| EV-08-S07 | 32.6 | 6.0 | 5.3 | 0.0 | 0.4 | 0.0 |
| EV-08-S08 | 38.6 | 3.4 | 2.1 | 0.0 | 0.4 | 0.0 |
| EV-09-S01 | 0.0 | 5.0 | 0.0 | 0.0 | 2.6 | 0.0 |
| EV-09-S02 | 5.0 | 3.9 | 0.0 | 0.0 | 2.7 | 0.0 |
| EV-09-S03 | 8.9 | 4.5 | 0.0 | 1.1 | 2.4 | 0.0 |
| EV-09-S04 | 13.4 | 4.0 | 0.0 | 2.2 | 1.1 | 0.0 |
| EV-09-S05 | 17.4 | 3.0 | 0.0 | 1.1 | 1.6 | 0.0 |
| EV-09-S06 | 20.4 | 6.0 | 0.0 | 2.7 | 3.0 | 0.0 |
| EV-09-S07 | 26.4 | 3.1 | 0.0 | 0.0 | 2.4 | 0.0 |
| EV-09-S08 | 29.5 | 7.0 | 0.0 | 0.0 | 6.3 | 0.0 |
| EV-09-S09 | 36.5 | 3.0 | 0.0 | 0.0 | 3.0 | 0.0 |
| EV-09-S10 | 39.5 | 6.0 | 0.0 | 0.0 | 5.3 | 0.0 |
