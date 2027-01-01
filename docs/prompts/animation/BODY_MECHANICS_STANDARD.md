# Body Mechanics Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Standar bobot badan, ancang-ancang, susulan, transisi, dan urutan sendi. Teknik 4, 7, 8, 9, 13, 14.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- `SecondaryMotion.js`: pegas kepala, tangan, ransel/tas, rambut Lina.
- Crossfade dan prioritas state di `AnimationController` / `states.js`.
- Anticipation pada mulai jalan, lompat, dan kaget.
- Emosi seluruh badan (`emotions.js`), postur (`posture.js`), akting (`personality.js`, `habits.js`).

## Persyaratan teknis (standar wajib)
- Perluas lapisan `Pose` yang ada; jangan buat mesin animasi kedua.
- Perhatikan urutan per frame: koreksi sesudah `joints.apply` tidak terlihat oleh lapisan `Pose`.
- Rotasi kepala tetap lewat batas anatomi dan penjaga dagu.

## Persyaratan visual (standar wajib)
- Gerak besar punya ancang-ancang, aksi, dan pengendapan.
- Tidak ada pose meloncat saat interupsi.
- Neck untuk arah pandang, Head untuk ekspresi.

## Pertimbangan implementasi
- Inertialization dan kinetic chain belum ada; jangan menulis seolah sudah ada.
- Jeda sendi harus dimatikan saat tangan sedang kontak.
- Diketahui: transisi duduk/berdiri di `posture.js` masih menembus lantai beberapa cm.

## Disarankan untuk masa depan (BELUM ada)
- Inertialization berbasis offset meluruh.
- Offset waktu proksimal → distal.
- Gain susulan per karakter.

## Validasi
- Loncatan sendi per frame saat transisi dan interupsi.
- Proxy benturan `collision.js` (`stage04b.test.mjs`).
- Video kontinu dari samping dan 3/4.

## Kegagalan umum
- Semua sendi mulai dan berhenti serentak.
- Rambut atau tas menembus bahu.
- Kepala masuk ke torso.

## Acuan terkait
- [15 Teknik Gerak Manusia](NATURAL_HUMAN_MOTION_15_TECHNIQUES.md)
- [Locomotion](LOCOMOTION_STANDARD.md)
- [Facial Acting](FACIAL_ACTING_STANDARD.md)
- [EP02 Stage 04B](../../EP02_STAGE04B_ACTING.md)
