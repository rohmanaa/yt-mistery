# EP02 Stage 05E fase 6, langkah 1: kontak tangan ke gagang pintu basement

Status: **PARTIAL**. Generator dan test ada. Kontak tangan belum presisi. Langkah berikutnya (pickup, place, sitting) belum dimulai.

## Yang dibangun

- `environment/interaction/physical/handleContact.js`: generator `handleContact(a, door, { yaw })`. Hadap gagang, raih dengan tangan kanan, tahan kontak saat daun berayun, lalu lepas.
- Telapak dihitung 0,2 m di sisi ruangan dari gagang (`PALM_OFFSET`), dan ikut pivot saat daun berayun.
- Generator memakai runtime yang sudah ada: `a.perform(...)`, `a.hand.point/w/grip`, `a.look`, `a.body.lean`. **Tidak** memakai `openDoor`, sehingga `door.dir` tidak ditimpa dan rumus gagang `Interaction.js` yang salah tidak terpakai.
- `tests/scenes/ep02Stage06a.test.mjs`: 6 test lulus, 1 todo.

## Hasil terukur (bukan asumsi)

| Pengukuran | Nilai | Target |
|---|---|---|
| Jarak telapak vs tangan saat daun mulai terbuka (terburuk) | **0,516 m** | 0,15 m |
| Tangan terkecil x (dinding dalam di x = -5,85) | -5,02 m | tidak menembus |
| Puncak bobot tangan `hand.w` | 1,00 | 1 |
| Bobot akhir setelah lepas | 0,000 | 0 |
| Pintu terbuka (≥ 0,95) | t = 1,60 s | — |
| Generator selesai, `task` kosong | ya | ya |

## Yang belum terbukti

- **Kontak belum presisi.** Jarak 0,516 m berarti tangan tidak benar-benar memegang gagang. Kemungkinan penyebab yang belum diperiksa: titik ukur `RightHand.localToWorld(0,-0.3,0)` belum tentu sama dengan pusat telapak, dan `solveArm` menghasilkan arah lengan, sehingga posisi ujung tangan bisa meleset saat daun bergerak cepat. Test presisi dibuat `todo` agar suite tetap jujur.
- Belum ada preview browser. Angka di atas dari pengukuran headless.
- Lokomosi belum diuji: karakter ditempatkan langsung di titik berdiri, belum berjalan ke sana.
- Daun berayun dari damp pintu, bukan dari kurva gerak tangan.

## Batasan desain

- Gagang basement berada di ketebalan dinding (x ≈ -5,9). Telapak diletakkan di sisi ruangan untuk menghindari penetrasi.
- Titik berdiri (`x = -5,1`, `z = -7,2`) berada di luar busur daun (jarak ke engsel 1,46 m, panjang daun 1,1 m).

## Langkah berikutnya yang direkomendasikan

1. Ukur ujung tangan yang sebenarnya (bukan titik lokal) terhadap telapak, dan cek apakah `solveArm` mencapai target pada jarak ini.
2. Jika error tetap besar, kalibrasi titik ukur atau `PALM_OFFSET`, lalu turunkan ambang todo menjadi assertion biasa.
3. Baru setelah kontak presisi, lanjut ke pickup/place, lalu sitting.
