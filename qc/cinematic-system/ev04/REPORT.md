# Contoh vertikal: EV-04 Watcher

## Yang berubah
- `CinematicDirector`: lampu, ambience, drone, vignette, grain sebagai fungsi waktu event (`scripts/cinematics.js`).
- Kamera: `lookTo` (pan), `fovTo`, `focus` (rack focus).
- Penampakan sunyi: stinger `apparition` di EV-04 dibuang, musik berhenti.

## Diuji
110 tes lulus. Di browser: seek dua kali ke detik 17 memberi kamera dan vignette yang sama; ambience turun ke 0,04 saat hening;
setelah stop kembali 0,60 dan vignette 0; konsol bersih. Gambar: `sebelum.gif`/`.jpg`, `sesudah.gif`/`.jpg` (detik 9,5 s.d. 33).

## Belum
- Suara drone belum didengar. FPS dan Android belum diuji.
- Rack focus halus sekali pada render kecil.
- Baru EV-04. Director horor (cooldown, jump scare), partikel debu, dan preset belum dibuat.
