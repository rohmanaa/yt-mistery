# Active Ragdoll Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Standar reaksi terhadap dorongan, jatuh, benturan, dan hilang keseimbangan (teknik 15). **Fitur ini belum ada.** Dokumen ini hanya syarat bila kelak dibuat.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- Tidak ada implementasi ragdoll, fisika, atau API dorong.
- Yang ada: reaksi kaget terskrip dengan langkah mundur (`states.surprise`, `backStep.js`). Itu bukan ragdoll.

## Persyaratan teknis (standar wajib)
- Hanya dibuat bila cerita membutuhkan.
- Reaksi keseimbangan berbasis pegas pada lapisan yang ada lebih dulu; bukan mesin fisika baru.
- Satu aturan bobot antara reaksi dan IK kaki; kembali penuh ke animasi.
- Deterministik dan dapat diulang untuk render.

## Persyaratan visual (standar wajib)
- Reaksi sesuai arah dan kekuatan dorongan; karakter pulih sendiri.
- Proporsi voxel tidak berubah; anggota badan tidak terlepas atau terpelintir.
- Tanpa gore.

## Pertimbangan implementasi
- Bergantung pada inertialization dan tinggi tanah.
- Ukur biaya di ponsel sebelum dipakai banyak karakter.

## Disarankan untuk masa depan (BELUM ada)
- Reaksi dorong, tersandung, dan bangkit.

## Validasi
- Skenario dorong dari empat arah untuk empat karakter.
- Tidak tembus lantai atau dinding; waktu pulih tercatat.

## Kegagalan umum
- Gerak lemas tidak terkendali.
- Getaran tak berhenti.
- Loncatan saat kembali ke animasi.

## Acuan terkait
- [15 Teknik Gerak Manusia](NATURAL_HUMAN_MOTION_15_TECHNIQUES.md)
- [Body Mechanics](BODY_MECHANICS_STANDARD.md)
- [Locomotion](LOCOMOTION_STANDARD.md)
