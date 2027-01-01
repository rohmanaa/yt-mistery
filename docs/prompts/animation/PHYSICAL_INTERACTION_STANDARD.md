# Physical Interaction Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Standar kontak dengan dunia: pintu, gagang, benda, perabot. Teknik 10, 11, 12.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- Generator aksi lewat `a.perform()`; pintu, ambil benda, senter di `Interaction.js` (EP01).
- Registry interaksi EP02 di `episode-02-village/environment/interaction/`.
- Kontak telapak–kenop basement 5,7 cm: [QC 05E fase 6 langkah 1](../../EP02_STAGE05E_PHASE6_STEP1_QC.md) (status visual PARTIAL).
- IK dua tulang `solveArm`; model tidak punya jari.

## Persyaratan teknis (standar wajib)
- Satu pemilik pintu/benda per keadaan; keadaan benda tidak boleh berbeda antar adegan.
- Gunakan pivot pintu yang ada.
- Toleransi kontak disebut dalam angka di prompt.
- Ambil dan taruh (05E fase 6 langkah 2) punya pemilik tersendiri di AGENTS.md; periksa lognya sebelum menyentuh.

## Persyaratan visual (standar wajib)
- Tangan menyentuh sebelum benda bergerak.
- Benda tidak muncul, hilang, atau meloncat.
- Tidak ada tembus dengan daun pintu, dinding, atau perabot.

## Pertimbangan implementasi
- Lengan pendek: karakter perlu mendekat, jongkok, atau melangkah; IK tidak memanjangkan lengan.
- Di luar jangkauan, IK tidak memberi peringatan; cek jarak bahu–target.

## Disarankan untuk masa depan (BELUM ada)
- Orientasi pergelangan dan pole siku.
- Motion warping generik ke titik dan hadap.
- Dorong dan tarik benda berbobot.

## Validasi
- Ukur galat telapak statis dan saat bergerak; uji loncatan antar-frame dan tembus.
- Bidikan close-up kontak, ditambah badan penuh.

## Kegagalan umum
- Tangan melayang di depan gagang.
- Benda menempel sebelum tangan sampai.
- Siku lurus terkunci.

## Acuan terkait
- [15 Teknik Gerak Manusia](NATURAL_HUMAN_MOTION_15_TECHNIQUES.md)
- [Body Mechanics](BODY_MECHANICS_STANDARD.md)
- [World Continuity](../environment/WORLD_CONTINUITY_STANDARD.md)
- [EP02 Stage 05E](../../EP02_STAGE05E_INTERACTION.md)
- [Prompt induk 07: properti](../../master-promopt%28important%29/07-MODELING-AND-PROPS.md)
