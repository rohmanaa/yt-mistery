# Material PBR Episode 01

Semua bahan `MeshStandardMaterial` di `core/AssetManager.js`. Pantulan dan variasi roughness di `core/Materials.js`.

| Bahan | Sifat |
|---|---|
| Batu, bata, beton, karpet, kain, kertas dinding | matte, tanpa environment map |
| Kayu lantai dan gelap | pantulan sangat lemah |
| Ubin lobi | dipoles (roughness 0,38), nat lebih kasar |
| Logam, emas, karat | metalness sesuai jenis, environment 0,3 sampai 1,1 |
| Kaca | roughness 0,1, environment 1,4; memantulkan panel hangat dan dingin, bukan adegan sebenarnya |

Bayangan kontak (`src/core/contactShadow.js`): bercak lunak di kaki tiap tokoh.

Belum: normal map, ambient occlusion, pantulan adegan nyata di kaca dan lantai dalam.
Bukti: `qc/visual-quality/03-material-pantulan.jpg`.
