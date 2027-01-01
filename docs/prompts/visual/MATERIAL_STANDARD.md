# Material Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Konsistensi bahan dan permukaan tanpa merusak bahasa voxel.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- `MeshStandardMaterial` di `core/AssetManager.js`; pantulan dan roughness di `core/Materials.js`.
- EP02: tekstur dan PBR di `environment/textures.js`, `materials.js`: [Stage 05B PBR](../../EP02_STAGE05B_PBR.md).
- Detail permukaan karakter opt-in: `surfaces.js`.
- Belum ada normal map atau AO di bahan EP01.

## Persyaratan teknis (standar wajib)
- Pakai ulang material bersama; hindari salinan per benda.
- Efek basah harus bisa dipulihkan.
- Logam, kaca, kain, kayu, batu punya roughness dan metalness sesuai jenis.

## Persyaratan visual (standar wajib)
- Tidak mengilap berlebihan; permukaan basah bukan cermin.
- Teks pada kertas dan nomor ruangan terbaca.
- Kaca memantulkan tanpa menutup interior menyala.

## Pertimbangan implementasi
- Perubahan material bersama memengaruhi banyak benda; cek semua lokasi.

## Disarankan untuk masa depan (BELUM ada)
- Normal map dan AO ringan.
- LOD material.

## Validasi
- Tangkapan layar dekat dan jauh; cek z-fighting dan texture pop.
- Tes material yang ada.

## Kegagalan umum
- Bahan tampak plastik.
- Tekstur berkedip saat kamera bergerak.

## Acuan terkait
- [Voxel Visual](VOXEL_VISUAL_STANDARD.md)
- [Lighting](LIGHTING_STANDARD.md)
- [Prompt induk 08](../../master-promopt%28important%29/08-MATERIALS-TEXTURES-SHADERS.md)
- [Prompt induk 09](../../master-promopt%28important%29/09-PBR-REFLECTION-RAIN-VOLUMETRICS.md)
- [PBR EP01](../../rendering/EP01-PBR-MATERIAL-BIBLE.md)
