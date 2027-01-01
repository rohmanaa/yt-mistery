# VFX Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Efek suasana dan horor psikologis yang mendukung cerita.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- Hujan, cipratan, kabut, berkas cahaya, distorsi, vignette, grain (EP01).
- Hujan, kabut gumpal, basah, petir (EP02 `environment/lighting/`).
- VFX emosi karakter: [Stage 04C](../../EP02_STAGE04C_VFX.md).
- Efek indra keenam: [Sixth Sense](../../architecture/SIXTH_SENSE.md).

## Persyaratan teknis (standar wajib)
- Cue deterministik: mulai, durasi, intensitas, jeda, prioritas, pembersihan.
- Kolam objek tetap; tanpa alokasi partikel per frame.
- Mengikuti preset kualitas.

## Persyaratan visual (standar wajib)
- Horor psikologis; jump scare jarang; tanpa gore.
- Efek tidak menutupi petunjuk atau wajah.
- Hujan tidak tembus ke dalam ruangan.
- Simbol emosi kartun punya mode Horor; periksa kesesuaian nada adegan.

## Pertimbangan implementasi
- Efek baru butuh alasan cerita.

## Disarankan untuk masa depan (BELUM ada)
- Suara guntur dan cipratan untuk EP02.

## Validasi
- Putar cue dari awal sampai pembersihan; ulang setelah seek.
- Ukur biaya partikel di ponsel.

## Kegagalan umum
- Efek tertinggal setelah adegan.
- Berlebihan sehingga tegang hilang.

## Acuan terkait
- [Lighting](LIGHTING_STANDARD.md)
- [Cinematic Audio](../audio/CINEMATIC_AUDIO_STANDARD.md)
- [Prompt induk 14: VFX](../../master-promopt%28important%29/14-VFX-ADAPTIVE-HORROR.md)
- [Partikel hujan EP01](../../rendering/EP01-RAIN-PARTICLE-SYSTEM.md)
