# EP02 — Cinematic Lighting & Atmosphere ("Stage 05C lighting")

Berbeda dengan `EP02_STAGE05C_DETAIL.md` (tahap detail geometri).
Halaman pamer: `lighting.html?preset=malam&loc=warung-bu-sari`. Pratinjau: `node qc/ep02-lighting/render.mjs`.

**Status: V1.** Gambar master reference tidak ikut diterima, jadi hasil baru mengikuti deskripsi teks dan belum dibandingkan.

## Kondisi awal
main di 5e5f823, bersih, 359/359 test lulus. Cahaya lama: `LOOK` di `scenes/index.js` + `core/Lighting.js` (tidak diubah).

## Berkas baru (tidak ada berkas lama yang diubah selain AGENTS.md)
- `environment/lighting/presets.js`: 4 waktu x 3 cuaca; preset siang, sore, senja, malam, hujan, petir.
- `environment/lighting/practicals.js`: lampu jalan, gerbang, jendela, warung, pos ronda, balai, mushola, punden.
- `environment/lighting/controller.js`: matahari/bulan, hemisphere, fill, langit, kabut, eksposur, grading, kolam lampu.
- `environment/lighting/weather.js`: hujan (kolam tetap), kabut gumpal, permukaan basah (bisa dipulihkan).
- `environment/lighting/lightning.js`: jadwal berbiji, kilat 0,7 dtk, kilat susulan, event guntur `ep02:thunder`.
- `lighting.html`, `lighting-viewer.js`, `tests/scenes/ep02Lighting.test.mjs`, `qc/ep02-lighting/`.

## Bayangan dan performa
| kualitas | shadow map | point light kolam | partikel hujan maks |
|---|--:|--:|--:|
| rendah | 1024 | 6 | 2000 |
| sedang (awal) | 2048 | 10 | 4000 |
| tinggi | 4096 | 14 | 7000 |

Satu sumber bayangan (PCF soft, bias -0.0003, normalBias 0.035, frustum mengikuti bidikan). Lampu rumah Ari bawaan (2) dipakai ulang di luar kolam.
Draw call 97–217, segitiga ±0,64–0,66 juta (SwiftShader, `metrics.json`). **FPS perangkat nyata belum diukur.**

## Test
374/374 lulus (359 lama + 15 baru). Kontrol panel diklik di viewport 390 px tanpa error konsol.

## Belum / batasan
- Belum dipasang di `ep02.html` maupun adegan cerita.
- Saklar lampu jalan mematikan pancaran cahayanya; bola lampunya tetap menyala karena materialnya dipakai bersama.
- Kilat memindahkan arah matahari sesaat (tanpa lampu bayangan kedua).
- Belum ada suara guntur, cipratan hujan, contact shadow tambahan; efek basah masih halus.
- Kolam lampu dipilih per bidikan; kamera bergerak perlu memanggil `frame()` lagi.
- Belum dinilai pemilik.
