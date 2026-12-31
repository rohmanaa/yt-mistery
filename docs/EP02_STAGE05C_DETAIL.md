# Stage 05C — detail lanjutan desa

## Selesai
- Pratinjau samping, belakang, depan (`rumah-03-*`), interior rumah Ari dan warung: `ep02.html?scene=desaSiang&loc=<id>`, gambar di `qc/ep02-village/`.
- Jendela: jari-jari kaca, ambang, daun jendela berengsel; jendela samping rumah warga; jendela belakang tidak lagi tertanam di dinding.
- Engsel dan gagang pintu; rumah Ari ikut (engsel pintu menempel di daun pintu, genteng menempel di atap).
- Deret genteng dan karpus bubungan.
- Pohon: mangga, kelapa, pohon hutan ramping, pohon besar, batang tumbang; variasi di alun-alun.
- Selokan batu di jalan gerbang dan jalan rumah Ari, papan penutup di persimpangan.
- Jembatan: paku, rel ganda, kepala tiang, penyangga silang, kepala jembatan batu.
- Material terpisah: genteng (3), kusen, daun jendela, engsel, selokan, air selokan, papan dan balok jembatan.

## Performa (`node qc/ep02-village/perf.mjs`, kamera alun-alun)
| | draw call | segitiga dirender |
|---|--:|--:|
| sebelum | 158 | 499 ribu |
| sesudah | 181 | 621 ribu |

Waktu render SwiftShader (CPU) sekitar 0,8–1,4 detik per frame, berubah-ubah; ini bukan FPS perangkat.

## Belum / belum diverifikasi
- FPS di HP atau GPU nyata belum diukur. LOD belum dibuat.
- Uji tembus geometri belum dilakukan.
- Rumah warga selain rumah Ari dan warung belum punya interior.
- Penilaian visual pemilik.
