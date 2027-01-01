# Locomotion Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Standar berjalan, berlari, berhenti, belok, dan lompat. Teknik 1, 2, 3, 5, 6, 8, 9, 11.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- `NaturalLocomotion` (opt-in `useNatural()`): slow, walk, run, sprint, sneak, backWalk, backRun, panic, dan lompat.
- Percepatan dengan sentakan terbatas, momentum belok, navigasi `NavGrid`.
- `Locomotion` lama tetap dipakai EP01.
- Hasil ukur dan batasan: [EP02 Stage 03](../../EP02_STAGE03_LOCOMOTION.md).

## Persyaratan teknis (standar wajib)
- Perubahan perilaku hanya di jalur natural atau berbendera opt-in; EP01 tidak boleh berubah.
- Kaki tumpu dikunci di koordinat dunia; tidak menulis posisi akar dari dua sistem dalam frame yang sama.
- Deterministik: masukan sama, hasil sama.
- Bunyi langkah hanya dari kontak kaki.

## Persyaratan visual (standar wajib)
- Tumit atau ujung mendarat dan mendorong terbaca dari samping.
- Badan condong mengikuti percepatan; tidak meluncur, melayang, atau menembus lantai.
- Tiap karakter punya irama berbeda.

## Pertimbangan implementasi
- Baca `naturalGait.js`, `Locomotion.js`, `navigation.js` sebelum mengubah.
- Lantai dianggap datar; adegan di medan berelevasi desa belum didukung.
- Tidak ada penghindaran antarkarakter.

## Disarankan untuk masa depan (BELUM ada)
- Tinggi tanah per kaki dan normal permukaan.
- Penyesuaian langkah terakhir ke sasaran.
- Penghindaran antarkarakter.

## Validasi
- `tests/animations/locomotion.test.mjs` tetap lulus; ukur geser, drift, celah, tembus, dan galat berhenti.
- Video depan, samping, 3/4, close-up kaki di `locomotion.html`.
- FPS perangkat nyata diukur sebelum klaim performa.

## Kegagalan umum
- Kaki meluncur saat rem atau belok.
- Lutut menyentak saat arah berganti.
- Berhenti di luar sasaran.
- Reset fase langkah saat kamera berpindah.

## Acuan terkait
- [15 Teknik Gerak Manusia](NATURAL_HUMAN_MOTION_15_TECHNIQUES.md)
- [Body Mechanics](BODY_MECHANICS_STANDARD.md)
- [Camera](../visual/CAMERA_STANDARD.md)
- [World Continuity](../environment/WORLD_CONTINUITY_STANDARD.md)
