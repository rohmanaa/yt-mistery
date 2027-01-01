# Facial Acting Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Standar ekspresi, pandangan, kedip, dan mulut.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- `FacialExpression.js`, `facialLayer.js`, `facialDynamics.js`, `EyeController.js`.
- Akting per karakter `personality.js` (`feel`, `grin`, `fear`, `gaze`).
- VFX emosi `CharacterVfx.js`: [EP02 Stage 04C](../../EP02_STAGE04C_VFX.md).

## Persyaratan teknis (standar wajib)
- Perubahan ekspresi selalu bertransisi; tidak menggeser kaki atau pinggul lewat preset wajah.
- Mulut hanya bergerak bila ada suara nyata; jangan klaim sinkron bibir tanpa audio.
- Identitas wajah tidak diubah.

## Persyaratan visual (standar wajib)
- Ekspresi terbaca pada cahaya adegan sebenarnya, bukan hanya cahaya pameran.
- Tatapan bertahap: mata, kepala/leher, torso.
- Senyum tidak terbaca licik; tawa memejam penuh.

## Pertimbangan implementasi
- Ekspresi sulit terbaca pada cahaya horor; uji di adegan.
- Buku Lina dapat menutupi gestur.

## Disarankan untuk masa depan (BELUM ada)
- Sinkron bibir dari amplitudo atau fonem.

## Validasi
- Close-up depan dan 3/4 per karakter, pada cahaya adegan.
- `personality.test.mjs`, `speech-neck.test.mjs`.

## Kegagalan umum
- Mulut bergerak saat diam.
- Semua karakter bereaksi pada waktu yang sama.
- Ekspresi tertutup bayangan atau rambut.

## Acuan terkait
- [15 Teknik Gerak Manusia](NATURAL_HUMAN_MOTION_15_TECHNIQUES.md)
- [Body Mechanics](BODY_MECHANICS_STANDARD.md)
- [Lighting](../visual/LIGHTING_STANDARD.md)
- [Prompt induk 06: rig dan akting](../../master-promopt%28important%29/06-CHARACTER-RIG-AND-ACTING.md)
- [Perbaikan tawa](../../EP02_LAUGH.md)
