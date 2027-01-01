# Voxel Visual Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Menjaga identitas voxel bergaya Minecraft: geometri kubus, proporsi, dan desain karakter yang disetujui.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- Karakter Ari, Lina, Ayah, Ibu dibangun dari `src/characters/` dengan metrik per karakter.
- Rumus gambar dan material di `core/AssetManager.js`.
- Acuan desain: [Kontinuitas karakter EP02](../../EP02_CHARACTER_CONTINUITY_REFERENCE.md) dan [Character Bible](../../characters/CHARACTER_BIBLE.md).

## Persyaratan teknis (standar wajib)
- Kepala kubus, anggota badan balok; tanpa anatomi membulat atau model manusia realistis.
- Identitas, proporsi, pakaian, rambut, dan rig tidak diganti tanpa permintaan pemilik.
- Ari tanpa kekuatan supranatural; indra Lina terbatas dan tanpa efek superhero.

## Persyaratan visual (standar wajib)
- Realisme datang dari material, cahaya, animasi, dan kamera.
- Siluet karakter terbaca pada ukuran layar ponsel.
- Warna desain konsisten antar adegan.

## Pertimbangan implementasi
- Gambar referensi pemilik tidak otomatis mengubah model; catat perbedaannya.
- Lina tidak memakai syal pada model, walau dokumen rencana menyebutnya.

## Disarankan untuk masa depan (BELUM ada)
- Tekstur piksel tambahan per bahan.

## Validasi
- Tampak depan, samping, 3/4, belakang tiap karakter.
- `tests/characters/` (anatomi dan rig).

## Kegagalan umum
- Proporsi berubah diam-diam.
- Gaya bercampur (halus dan balok).
- Z-fighting pada detail.

## Acuan terkait
- [Material](MATERIAL_STANDARD.md)
- [Lighting](LIGHTING_STANDARD.md)
- [Prompt induk 03: visual bible](../../master-promopt%28important%29/03-MOCKUP-AND-VISUAL-BIBLE.md)
