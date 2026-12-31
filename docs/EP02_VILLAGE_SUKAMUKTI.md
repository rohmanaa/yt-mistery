# EP02 — Desa Sukamukti (lingkungan V1)

Satu master world untuk semua waktu. Kode: `src/episodes/episode-02-village/environment/`
(layout = koordinat, village = perakitan, buildings, assets, materials, house).
Pratinjau: `ep02.html?scene=desaSiang&loc=warung-bu-sari`. Gambar dan video: `qc/ep02-village/`.

> Nama desa di dalam dunia sekarang **Sukamukti** (arahan pemilik 31-12). Naskah EP02 lama masih menulis
> "Rancamaya" dan belum diubah.

## Koordinat
1 unit = 1 m, +x timur, +z selatan, rumah keluarga di titik asal menghadap +z.
Batas x -58..62, z -58..74.
Tinggi tanah: permukiman -2.3, alun-alun -1.3, rumah Ari -0.3, sawah -3.3, punden 3.7.

## Lokasi (`getLocation(id)`)
| No | ID | Nama | x | z | Titik akses jalan |
|--:|---|---|--:|--:|---|
| 1 | `pusat-desa` | Pusat Desa (Alun-alun) | 0 | 22 | 0, 30 |
| 2 | `warung-bu-sari` | Warung Bu Sari | -16 | 20 | -11, 22 |
| 3 | `rumah-ari` | Rumah Keluarga Ari | 0 | -5 | 0, 4 |
| 4 | `permukiman` | Permukiman Penduduk | -26 | 12 | -23, 9 |
| 5 | `pos-ronda` | Pos Ronda | 16 | 16 | 16, 21 |
| 6 | `sumur-desa` | Sumur Desa | 22 | 28 | 22, 25 |
| 7 | `sawah-kebun` | Sawah & Kebun | 22 | 44 | 11, 44 |
| 8 | `punden` | Punden / Rumah Tua | 27 | -37 | 27, -33 |
| 9 | `hutan-desa` | Hutan Desa | -10 | -40 | -14, -28 |
| 10 | `sungai-air-terjun` | Sungai & Air Terjun | 41 | -20 | 50, 22 |
| 11 | `gerbang-desa` | Gerbang Masuk Desa | 0 | 52 | 0, 52 |
| 12 | `rumah-terbengkalai` | Rumah Terbengkalai | -45 | 30 | -39, 30 |
| 13 | `balai-desa` | Balai Desa | -32 | -18 | -32, -11 |
| 14 | `mushola` | Mushola Kecil | 29 | -14 | 25, -14 |
| 15 | `jembatan-kayu` | Jembatan Kayu | 43 | 22 | 36, 22 |
| 16 | `lumbung` | Gudang Lumbung | 30 | 29 | 30, 26 |
| 17 | `kebun-warga` | Kebun Warga | -28 | 54 | -24, 52 |
| 18 | `jalur-hutan` | Jalur Hutan Alternatif | -22 | -28 | -14, -28 |
| 19 | `pemakaman-lama` | Pemakaman Lama | -46 | -5 | -43, -5 |
| 20 | `bukit-pandang` | Bukit Pandang | -41 | -36 | -41, -33 |

## Tapak bangunan (selain rumah Ari: 12 x 10 di 0, -5)
| ID | x | z | lebar x dalam | putar (rad) | tinggi tanah |
|---|--:|--:|---|--:|--:|
| `warung` | -16 | 20 | 8 x 6 | 1.57 | -2.3 |
| `rumah-01` | -30 | 6 | 8 x 6 | 1.57 | -2.3 |
| `rumah-02` | -17 | -6 | 7 x 6 | -1.47 | -2.05 |
| `rumah-03` | -32 | 20 | 9 x 7 | 0.12 | -2.3 |
| `rumah-04` | -28 | 39 | 7 x 6 | 3.04 | -2.3 |
| `rumah-05` | -15 | 35 | 6 x 5 | 3.14 | -2.3 |
| `rumah-06` | 20 | 1 | 7 x 6 | -0.1 | -2.3 |
| `rumah-07` | 30 | 3 | 8 x 6 | 0.08 | -2.3 |
| `pos-ronda` | 16 | 16 | 5 x 4 | 0 | -2.3 |
| `sumur` | 22 | 28 | 4 x 4 | 0 | -2.3 |
| `balai-desa` | -32 | -18 | 12 x 8 | 0 | -2.3 |
| `mushola` | 29 | -14 | 7 x 7 | -1.57 | -2.3 |
| `lumbung` | 30 | 29 | 6 x 5 | 3.14 | -2.3 |
| `punden` | 27 | -37 | 8 x 7 | 0 | 3.7 |
| `rumah-terbengkalai` | -45 | 30 | 8 x 7 | 1.57 | -2.3 |
| `bukit-pandang` | -41 | -36 | 5 x 5 | 0 | 2.7 |

## Jalur kamera/karakter
`roadPath(id, tinggiMata)` memberi titik tiap ±1 m. ID: `jalan-gerbang`, `jalan-rumah-ari`, `gang-warung`, `gang-barat`, `gang-rumah-03`, `gang-rumah-04`, `gang-rumah-05`, `gang-rumah-01`, `gang-rumah-02`, `jalur-makam`, `jalur-bukit`, `jalur-hutan-alternatif`, `jalan-jembatan`, `gang-ronda`, `gang-timur`, `gang-rumah-06`, `gang-rumah-07`, `jalur-punden`, `gang-mushola`, `gang-sumur`, `gang-lumbung`, `pematang-sawah`, `gang-kebun`, `gang-kebun-warga`, `jalur-hutan`.
Tempat penduduk untuk adegan nanti (`VILLAGER_SPOTS`): sesepuh, warung, ronda, sumur, alunAlun, sawah.

## Aset
- **bangunan**: rumah-kecil, rumah-sedang, rumah-besar, warung, pos-ronda, gudang, bangunan-komunitas
- **props**: meja, kursi, bangku, rak, etalase, kulkas, gerobak, ember, tong, peti, karung, kayu, jemuran, ayam, sandal, pot, bendera, lampuJalan, tiangListrik, papanNama, pagar
- **vegetasi**: pohonBesar, pohon, kamboja, pisang, bambu, semak, rumput, bunga, padi, sayur, batu
- **terrain**: tanah, rumput, jalan-batu, jalan-tanah, tepi-sungai, saluran-air, tangga

## Cahaya
Lima waktu (siang, sore, senja, malam, malam misterius) memakai geometri yang sama; hanya langit, kabut,
matahari, dan lampu berubah. `desaRusak` adalah perubahan cerita yang direncanakan (S14–S15), di koordinat yang sama.

## Ukuran
57 mesh, ±251 ribu segitiga, 11 point light. **FPS di perangkat nyata (terutama HP) belum diukur.**

## Belum
- Model warga/sesepuh (hanya titik posisinya).
- Kamar dan dapur di dalam rumah Ari belum disekat; dapur baru berupa bangunan samping. Interior rumah lama tidak diubah.
- Tabrakan karakter dengan props dan pintu belum dipasang; belum ada adegan cerita.
- S15: menyembunyikan desa saat dilihat dari jalan utama belum dibuat.
- Kulkas, rak, dan etalase hanya di warung; rumah warga tidak punya interior.
- Atap dan dinding masih terbaca cukup gelap pada sisi yang membelakangi matahari.
