# Stage 05B — material PBR & look development (EP02, Desa Sukamukti)

Kode: `environment/textures.js` (pola prosedural), `environment/materials.js` (library `LIBRARY`, `adopt`, `weather`).
Tidak ada tekstur dari luar. Material bersama EP01 tidak diubah.

## Isi
- Tiap material: albedo, normal, ORM (AO, roughness, metalness). Metalness hanya pada `metal` dan `engsel`.
- Kayu: wood (cokelat hangat), woodDark, woodPale, woodAged, woodWorn (warung), woodRot, woodFloor, woodDoor, woodBeam, kusen, daunJendela (cat mengelupas), jembatan, bark, bamboo.
- Atap: roofRed, roofBrown, roofDark, roofRot, genteng (3).
- Batu: stone, stoneBase, stoneMoss, cobble, rock, riverRock, concrete, selokan, cliff.
- Alam: grass, grassDark, dirt, soil, mud, daun (3), blossom, rice, water, paddyWater, airSelokan, foam.
- Lain: plaster, plasterOld, fabric, fabricFaded, metal, engsel, glass, cat (red/white/blue/yellow), black, mountain.
- Variasi: warna dan UV per balok; `AGE` di `village.js` mengatur kusam dan kotor tiap bangunan; tanah dan air memakai UV dunia.
- Interior rumah Ari: material bersama dipetakan ke library lewat `adopt`.
- Pantulan (env kecil prosedural) hanya untuk air, kaca, logam; meredup di malam hari. Tanpa renderer atau post-processing baru.

## QC
`node qc/ep02-stage05b-pbr/render.mjs` → 18 gambar di `qc/ep02-stage05b-pbr/` (11 = perbandingan material). Tanpa error konsol.
Posisi verteks `desaSiang`, `desaRusak`, dan `rumah` identik dengan commit 7e1e63e. 359/359 test lulus.

## Performa (SwiftShader, kamera pratinjau `perf.mjs`)
| kamera | draw call sebelum → sesudah | segitiga dirender sebelum → sesudah |
|---|---|---|
| isometrik | 210 → 214 | 656k → 656k |
| jalan | 188 → 192 | 621k → 656k |
| pusat-desa | 181 → 187 | 621k → 656k |
| hutan-desa | 122 → 122 | 614k → 648k |

Keluarga tanah, daun, dan cat digabung satu draw call masing-masing (80 mesh, batas test 80).
Akibatnya culling lebih kasar (segitiga dirender naik sampai ±6%). Data piksel tekstur ±0,75 MB (±1 MB dengan mipmap).
Waktu CPU SwiftShader berubah-ubah antarjalan (0,8–1,8 dtk) dan bukan FPS perangkat.

## Masalah tersisa
- FPS di HP/GPU nyata belum diukur; LOD belum ada.
- Sisi bangunan yang membelakangi matahari masih gelap (urusan tahap lighting).
- Pola berulang masih terlihat pada dataran luar di bidikan ikhtisar.
- Mesh sudah tepat di batas 80; material baru perlu masuk keluarga yang ada.
- Belum dinilai pemilik.
