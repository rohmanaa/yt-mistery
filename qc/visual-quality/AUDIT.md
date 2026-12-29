# Audit awal visual addendum

| Butir | Keadaan sebelum tahap 1 | Sekarang |
|---|---|---|
| Hujan, cipratan | batang seragam, tanpa cipratan | tahap 1 selesai |
| Aspal basah, refleksi | cermin di bawah aspal semi-transparan seragam | tahap 1 selesai (exterior, rooftop) |
| Material PBR | `MeshStandardMaterial`, roughness/metalness per jenis, tanpa environment map | belum |
| Volumetrik | tidak ada | tahap 2: lobby, koridor, basement (`02-berkas-cahaya.jpg`) |
| Fog | `FogExp2` per adegan | tahap 4: ditinjau, dinaikkan sedikit |
| Bayangan | sun di adegan luar/lobi; ruang dalam hampir tanpa bayangan | lampu bayangan mengikuti tokoh, preset tinggi dan sedang (`07-bayangan-dalam.jpg`) |
| Post | bloom, DOF, grain, vignette sudah ada; tanpa color grading per adegan | tahap 4: grade per adegan (`04-grading-fog.jpg`) |
| Preset | tinggi dan hemat | tahap 5: tiga preset (`05-preset.jpg`) |

Bukti tahap 1: `01-hujan-genangan.jpg` (Chromium SwiftShader, 970×548).

Contact shadow tokoh sudah ada. Masih terbuka: normal map/AO, pantulan adegan nyata di kaca dan lantai dalam, FPS perangkat asli.
Pemeriksaan semua lokasi: `06-semua-lokasi.jpg`.
