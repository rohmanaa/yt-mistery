# Audit oklusi buku merah Lina (EV-01..EV-09)

Metode: `book-audit.mjs` mensimulasikan tiap kejadian dengan CameraDirector asli, lalu menembakkan sinar kamera → mata, hidung,
mulut (10 sampel/detik, hanya saat wajah tampak di frame). Oklusi oleh dinding atau tokoh lain tidak diukur di sini.

| Adegan | Sebelum (mata tertutup) | Sesudah |
|---|---|---|
| EV-01 | tidak ada | tidak ada |
| EV-02 | ya | tidak ada |
| EV-03 | ya, termasuk mulut saat Lina bicara (12,4–13,1) | tidak ada |
| EV-04 | ya | tidak ada |
| EV-05 | tidak ada (pose baca/dekap dipertahankan) | tidak ada |
| EV-06 | tidak ada | tidak ada |
| EV-07 | ya | tidak ada |
| EV-08 | wajah tidak pernah tampak (ruang siluet) | sama |
| EV-09 | tidak ada | tidak ada |

Rentang waktu lengkap: `book-audit-before.txt`, `book-audit-after.txt`.

**Penyebab:** saat diam, lapisan gerak waspada menaikkan lengan kiri sehingga buku yang hanya *dibawa* sejajar wajah.
**Perbaikan:** batas tinggi lengan pembawa buku (`CARRY_LIMIT`). Ukuran, desain, dan pose membaca tidak diubah.

Bukti: `book-before-ev07.png` / `book-after-ev07.png`, `book-before-ev03.png` / `book-after-ev03.png`.
