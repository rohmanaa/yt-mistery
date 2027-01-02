# EP02 05E fase 6, langkah 2A: penghalusan gerak ambil/taruh — status PARTIAL
Baseline: 3ba6a8a.

## Cacat awal, akar masalah, perbaikan
| Cacat | Akar masalah (diukur) | Perbaikan |
|---|---|---|
| Badan hampir tidak membungkuk (0–5° di meja) | `lean = -0,4×crouch` membatalkan tekukan tulang belakang | lapisan badan `bodyMechanics.js`: panggul, Spine, Chest (putar balik), leher, kepala |
| Lengan kaku | arah putar siku tidak dikendalikan | opsi `hand.pole` di `solveHand` (siku ke bawah-luar) |
| Benda tampak di samping telapak | pergelangan tidak diarahkan | telapak dijaga tegak sejajar sisi benda (`wristTwist`) |
| Lina 4,9 cm | titik berdiri mengabaikan selisih menyamping, lengan lurus penuh | jarak 3D + `extend` khusus Lina |
| Kaki bergeser saat meraih (Ayah 10 cm, Ibu 6 cm) | langkah terakhir belum selesai | jeda menapak sebelum REACHING |
| Lengan melompat saat pulih (hingga 96°/frame) | target ditarik mendadak | lintasan tarik bertahap dan batas jangkauan |

Rantai gerak: panggul → batang tubuh → bahu, lengan menyusul. Runtime lama yang disentuh: `AnimationController` (`bodyLayer`, `hand.pole`); keduanya tidak aktif tanpa interaksi ini. Langkah 1 tidak berubah.

## Gaya karakter (`MANNERS`)
Beda lama melihat, ragu, tempo, sudut bungkuk, pindah tumpuan, putaran badan, jarak siku, miring kepala.

## Pengukuran (skenario meja -> kardus, ember)
| | telapak | badan meja/kardus | siku meja/kardus | geser kaki |
|---|--:|--:|--:|--:|
| Ari | 0,0 cm | 22°/49° | 87°/88° | 0 |
| Lina | 0,0 cm | 23°/29° | 40°/35° | 0 |
| Ayah | 0,0 cm | 19°/57° | 75°/73° | 0 |
| Ibu | 0,0 cm | 16°/49° | 75°/77° | 0 |

## Kaki Lina (cacat Stage 03, TIDAK diperbaiki di sini)
Saat berjalan biasa sol Lina masuk lantai 4,3 cm (Ari 0,3; Ayah 0,1; Ibu 0,2), tidak bertambah oleh interaksi.
Penyebab: pembatas laju lutut di `Locomotion.solveFeet` memakai `Math.min(low, this.M.ANKLE)`, sehingga tinggi tambahan untuk kaki yang jinjit diabaikan.
**Usulan terpisah:** ganti menjadi `low`. Dicoba sementara lalu dikembalikan: Lina menjadi 0,2 cm. Belum diuji terhadap seluruh test lokomosi.

## Test
467 test, 466 lulus, 0 gagal, 1 todo (todo lama: kaki Lina saat berjalan). Assertion lama tidak diubah. Baru: `tests/scenes/ep02Stage06c.test.mjs`.

## Pratinjau
`qc/ep02-stage05e-refine/`: video per karakter (ember, tigaperempat) dan foto (depan, samping, tigaperempat, penuh, dekat, kaki; kardus dari tigaperempat). `render.mjs`.

## Belum terpenuhi
- Tanpa jari, benda masih tampak menempel di telapak, bukan digenggam.
- Menaruh di tempat rendah lebih berupa membungkuk dari pinggang; lutut sedikit menekuk.
- Gerak susulan hanya kepala, lengan kiri, dan rambut bawaan; ransel/aksesori tidak ditambah.
- Foto dekat saat membawa sebagian tertutup kepala/lengan.
- Kardus tidak direkam video. Hanya tangan kanan; rute manual.
- FPS perangkat Android belum diukur. Penilaian pemilik belum ada.
