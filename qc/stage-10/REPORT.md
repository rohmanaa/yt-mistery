# Stage 10 — status: BELUM SELESAI (baru bagian 1: story & timeline)

Durasi (detik): EV-01 48 · EV-02 67,5 · EV-03 31 · EV-04 51,5 · EV-05 122,5 · EV-06 43 · EV-07 121,5 · EV-08 37,5 · EV-09 56,5 = **579 (9:39)**; sebelumnya 176.

- Beat baru: `scripts/expansion.js`. Sembilan kejadian lama tidak diubah. Operasi naskah baru: `face`, `mood`, shot `front`.
- Test: 82/82 lulus. Frame pratinjau: `preview.png` (render harness, bukan perekaman aplikasi).

## Perbaikan framing & lighting (prioritas 1–3)
- Kamera close-up mengikuti kepala; sudut dipilih dengan raycast agar tidak terhalang dan latarnya berisi set.
- Lorong 404: cahaya isian biru dingin dan hangat tipis; wajah terbaca, pintu tetap merah.
- Putaran 2: EV-01 20s, EV-03 12s, EV-06 34s sudah bersih; Lina ditambahkan ke ruang pintu putih (sebelumnya tidak hadir walau berdialog). Sisa: EV-05 70s (Lina dari samping-belakang), EV-08 35s (wajah sebagian tertutup).

## Belum dikerjakan
- Acting dan gesture, QC audio tiga ketukan, uji visual "Putar semua" dan console, GIF, laporan akhir.

## Visual Refinement: horror lighting & keterbacaan karakter (27 Des 2026)

### Diperbaiki
- **Framing**: close-up mengikuti arah wajah (bukan hanya badan), menghindari tangan dan badan tokoh lain; shot `follow` yang jatuh di samping/belakang diganti shot depan.
- **Latar hitam**: dinding depan satu sisi di ruang lift, Kamar 307, basement, lorong, dan lorong 404.
- **Pintu 404**: kamera close-up dinaikkan agar kepala Ari tidak memotong pintu.
- **Basement**: empat saklar, label 404, dan insert shot saat dialognya.
- **Cahaya wajah**: intensitas per adegan (`look.faceFill`), jarak lampu tetap, netral kebiruan di lorong merah. Eksposur, kabut, dan lampu lingkungan tidak diubah. EV-08 tidak diubah.
- **EV-05**: Ari sebelumnya berdiri di dalam kasur dan bukunya (sebesar kepala) menembus kepala. Titik jalan dipindah, buku diperkecil, didatarkan, dan dipegang di depan dada.

### QC
`lighting-comparison/`: `comparison.jpg` (A = commit 6e611f5, B = sekarang), `A-original/`, `B-refined/`, `gifs/`, `render.py`, `console.log`.
GIF dibuat sebelum perbaikan buku EV-05.

### Test & console
`npm test`: 84/84 lulus. Konsol bersih saat render semua kejadian dan memuat kesembilan adegan lewat UI. "Putar semua" hanya dijalankan sebagian, tidak sampai selesai.

### Masih bermasalah
- EV-05: Lina sering terlihat dari samping, sebagian wajahnya tertutup buku merah, latarnya dinding polos.
- Buku/benda merah Lina menutupi wajah di beberapa shot adegan lain.
- EV-09: beberapa close-up wajah masih redup; cahaya senter terlalu menyilaukan saat mengenai Lina dari dekat.
- EV-01: beberapa shot membelakangi hotel sehingga latarnya gelap kosong.
- Akting masih kaku di beberapa beat; audio tiga ketukan belum diperiksa.

## Kamar 307: kamera dan pose Lina (27 Des 2026)

Cakupan: EV-05 saja. Dialog (17 baris), urutan cerita, dan durasi (122,5 s) tidak berubah.

### Shot Lina yang diperbaiki (detik)
| Waktu | Sekarang |
|---|---|
| 7 | Medium, membaca buku (baru) |
| 15,5 | 3/4 depan, menemukan yang aneh (sebelumnya samping-belakang) |
| 20,4 · 24 | Menoleh ke arah pintu, lalu 3/4 depan saat khawatir |
| 41,4 · 49,9 · 65,4 | 3/4 depan, latar jendela, lampu, denah |
| 52,9 | Two-shot Lina dan Ari dengan kasur |
| 69,9 · 90,9 · 100,9 | Close-up hampir frontal |
| 81,4 · 97,9 · 116,9 | 3/4 depan |
| 119,9 | Medium 3/4, jawaban kepada Ari |

Shot 81,9 (kilasan Ari 0,5 detik) dibuang. Shot Ari diatur ulang agar latarnya tetap pintu 307, lemari, dan lampu, karena posisi Lina berubah. Shot wide dan shot pintu kedua (27 s) dipertahankan.

### Pose, buku, dan acting
- Lina berjalan ke samping tempat tidur (di luar geometri kasur) pada detik 3.
- Buku dipegang dua tangan, selalu di bawah dagu: `read`, `hold` (diturunkan), `clutch` (didekap). Op naskah baru: `book`.
- Alur: membaca → curiga → berhenti membaca → menoleh ke pintu → khawatir → memeriksa ruangan → takut → menjawab Ari.
- Properti buku diberi tepi halaman dan emblem emas agar terbaca di depan jaket merah. Warna material tidak diubah; detail ini tampak di semua adegan.
- Lighting tidak diubah. Two-shot memakai fill wajah 0,35 (lebih redup dari bawaan adegan 0,55).

### QC (`room-307-lina/`)
`before/` (commit 9d65e2e), `after/`, `comparison.jpg`, `gif/` (5 klip), `render.py`. Gambar dan GIF dari harness `qc/stage-09/stage.html`, bukan rekaman layar aplikasi.

### Test dan console
- `npm test`: 86/86 lulus, termasuk 2 tes baru (`tests/scenes/room307.test.mjs`): durasi/dialog, dan raycast bahwa buku tidak menutupi mata atau mulut.
- Konsol bersih saat render harness dan saat memuat semua tombol lokasi serta memutar Kamar 307 di `index.html`.
- "Putar semua" **tidak** diuji sampai selesai.

### Masih tersisa
- Sekitar detik 22 Lina terlihat menyamping dan menunduk saat berbalik ke pintu; shot detik 24 sudah dari depan.
- Buku menutupi wajah di adegan lain belum ditangani (di luar cakupan); op `book` bisa dipakai di sana.
- Gerak (halus/tidaknya transisi) sebaiknya ditonton langsung di aplikasi.
