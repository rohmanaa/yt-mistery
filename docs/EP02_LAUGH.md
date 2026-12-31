# EP02 Stage 04C: perbaikan ekspresi tertawa (Tertawa)

Masalah: ekspresi tertawa terbaca seperti senang biasa. Mulutnya senyum tertutup, dan kepala hanya miring statis.

## Referensi yang dipakai

Ringkasan dalam kata sendiri, bukan kutipan:

- **Kevin Koch, "The 6 Basic Emotions: Animating Happiness" (AnimationMentor, 2019):** kebahagiaan pada intensitas tertinggi ditandai seringai terbuka dengan gigi, dan tubuh ikut bereaksi. Senyum tertutup baru ada di intensitas rendah. https://www.animationmentor.com/?p=39168
- **Catatan animasi wajah (Google Doc):** mulut punya squash kecil sebelum terbuka, dan ada antisipasi sebelum tertawa. Catatan ini hanya dijadikan acuan; squash mulut belum dibuat (lihat "Belum").
- **DiLorenzo, Zordan & Sanders, "Laughing out loud" (SIGGRAPH):** animasi tawa dibangun dari ritme letupan tawa, bukan gerak statis. https://history.siggraph.org/?p=141216

Tidak ditemukan referensi yang menetapkan frekuensi pasti kepala saat tertawa. Angka 2,6 Hz dan amplitudo kecil adalah pilihan dari ritme tawa. Perlu penilaian pemilik.

## Yang diubah

| Berkas | Perubahan |
|---|---|
| `src/characters/shared/FacialExpression.js` | Preset `tawa` (mulut `laugh`, mata memejam, kepala sedikit mundur). Bentuk mulut `laugh` memakai geometri `lebar` yang sudah ada, tanpa model baru. |
| `src/characters/shared/personality.js` | Grin dan mood tertawa memakai `tawa`. `face()` memejamkan mata dan memperbesar mulut sedikit (1,1 lebar, 1,15 tinggi) untuk `tawa`. |
| `src/characters/shared/habits.js` | Saat tertawa, kepala berdenyut: turun lalu naik kembali sekitar 2,6 kali per detik, amplitudo 0,09 rad, di atas postur tiap karakter. |
| `acting.html` | Judul aksi tertawa menulis "Tertawa", bukan "Senyum". |
| `tests/animations/laugh.test.mjs` | 10 test: preset, mulut terbuka dengan mata memejam untuk empat karakter, irama kepala dibanding senyum biasa, dan kestabilan numerik. |

## Verifikasi

- `npm test`: **337/337 lulus**.
- Bidikan Lina dan Ibu (`qc/ep02-stage04c/laugh-*.jpg`): mulut lebar dengan gigi atas, mata memejam, pipi memerah.
- Pemeriksaan ritme: test memastikan kepala berbalik arah minimal 4 kali dalam 1,3 detik saat tertawa, dan rentangnya lebih besar daripada senyum biasa.

## Tambahan: gerak tubuh

Dada ikut berdenyut bersama kepala: condong 0,035 rad untuk Ari, Lina, dan Ibu; 0,015 rad untuk Ayah. Diuji: rentang gerak dada saat tertawa lebih besar daripada senyum biasa (4 karakter).

Video tawa tiga detik per karakter: `qc/ep02-stage04c/video/laugh-{ari,lina,father,mother}.mp4`.

## Belum

- **Squash mulut sebelum terbuka** dan antisipasi wajah belum dibuat. Lapisan wajah belum menerima sinyal tawa; butuh penambahan di `FacialDynamics`.
- **Bahu dan hop** belum ditambah; gerak tubuh tertawa baru dada dan kepala.
- **Kecepatan dan amplitudo denyut** belum divalidasi dengan referensi video nyata. Hanya dari referensi tulisan di atas.
- Mata memejam penuh pada tawa dipakai untuk semua karakter. Kalau Anda ingin Ayah tertawa lebih tertahan, itu bisa disesuaikan lewat `PERSONALITY`.
