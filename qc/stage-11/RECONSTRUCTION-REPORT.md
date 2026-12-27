# Stage 11 — Laporan Audit dan Rekonstruksi

## Repositori
Branch main, HEAD awal fa1870455d44719276964f825d4d00e99e4ffb7c (sama dengan origin/main). Semua 14 hash Stage 09/10 yang disebut adalah leluhur HEAD. Di salinan kerja ini tidak ada stash; stash V5 berada di mesin lain dan tidak bisa diverifikasi atau disentuh.

Diperiksa: scripts/timeline.js (dijalankan lewat episode.timeline), environment/{exterior,lobby,corridor,rooms,story}.js, docs/, render tiap lokasi.

## Dokumen usang
- docs/production/TIMELINE.md masih versi Stage 09 (EV-01 14 dtk; kini 48 dtk).
- scripts/storyEvents.js masih rencana lama (SC-01..05, 10:00).

## Status terverifikasi
Ada: 9 event (579 dtk), Watcher, buku tamu bertanggal besok, pintu kedua 307, panel 404, tiga ketukan, pintu putih, lip-sync.
Belum ada: siluet jendela, debu, dialog petugas, petugas mengenal nama, denah genggam, perjalanan lift, pintu 404 terbuka/cahaya/siluet, fasad untuk dilihat dari atap.

## Masalah
1. Dialog debu tanpa visual debu.
2. Petugas sudah di belakang meja secara koordinat, tetapi nyaris hanya kepalanya terlihat dan tidak berdialog.
3. "Ada denah di meja" tetapi tidak ada prop denah di lobi.
4. "Hotel cuma tiga lantai" padahal gedung utama dimodelkan 4 lantai.
5. Petugas terlihat di pintu eksterior dan di basement tanpa alasan cerita.
6. "Lihat lampu kamar di bawah" tetapi set atap hanya berisi atap dan lampu kota.
7. "Jendela lantai tiga… ada bayangan" tanpa bayangan.

## Risiko
- Menambah siluet, fasad atap, dan debu berpengaruh pada performa di HP.
- Mengubah dialog menggeser cue, caption, dan tes timeline.
- Pintu 404 yang terbuka mengubah kamera, suara, dan dialog EV-07.
- Durasi usulan 11:45 mendekati batas 12 menit.
- Tidak ada file voice-over, room tone, atau suara lift.

## Menunggu keputusan pemilik
1. Buku tamu memuat nama Ari dan Lina? (rekomendasi: ya)
2. Pintu 404 terbuka sedikit, atau tetap tertutup dengan cahaya dan bayangan di celah? (rekomendasi: tetap tertutup, lebih hemat dan menjaga misteri)
3. Petugas berbicara dan menyapa dengan nama, sapaan "Mas/Mbak"?
4. Pintu putih mengantar ke atap, dan set atap diberi fasad sayap?
5. Durasi sekitar 11:45 diterima?
