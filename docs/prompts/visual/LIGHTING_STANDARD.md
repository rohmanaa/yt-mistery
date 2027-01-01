# Lighting Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Cahaya sinematik yang gelap tetapi terbaca.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- EP01: preset `look` di `core/Lighting.js`, berkas cahaya (`lightShafts.js`).
- EP02: 4 waktu x 3 cuaca, lampu praktis, hujan, petir: [Cahaya EP02](../../EP02_LIGHTING_ATMOSPHERE.md). Belum dipasang di adegan cerita.
- Rim light khusus karakter: [Material dan keterbacaan gelap](../../EP02_MATERIALS_QC.md).

## Persyaratan teknis (standar wajib)
- Satu renderer dengan preset kualitas; satu sumber bayangan utama bila memungkinkan.
- Perubahan preset tidak mengubah `core/Lighting.js` yang dipakai EP01.
- Lampu yang padam memadamkan pancarannya secara konsisten.

## Persyaratan visual (standar wajib)
- Wajah, petunjuk, dan siluet voxel tetap terbaca di area gelap.
- Setiap sumber cahaya punya alasan dalam cerita.
- Palet: biru dingin malam luar, amber hangat interior, dingin industrial bawah tanah.
- Bloom halus; tanpa glow berlebih.

## Pertimbangan implementasi
- Nilai EP01 ada di dokumen rendering; jangan disalin ke EP02 tanpa uji.

## Disarankan untuk masa depan (BELUM ada)
- Contact shadow tambahan dan GI tiruan.

## Validasi
- Tangkapan layar tiap preset; cek luminans wajah dan petunjuk.
- Draw call, segitiga, dan FPS di ponsel.

## Kegagalan umum
- Karakter tenggelam dalam gelap.
- Highlight gosong.
- Kabut menutup petunjuk.

## Acuan terkait
- [Material](MATERIAL_STANDARD.md)
- [VFX](VFX_STANDARD.md)
- [Camera](CAMERA_STANDARD.md)
- [Prompt induk 10: pencahayaan](../../master-promopt%28important%29/10-LIGHTING-ATMOSPHERE-POSTPROCESSING.md)
- [Post-processing EP01](../../rendering/EP01-POSTPROCESSING.md)
- [Volumetrik EP01](../../rendering/EP01-VOLUMETRIC-LIGHTING.md)
