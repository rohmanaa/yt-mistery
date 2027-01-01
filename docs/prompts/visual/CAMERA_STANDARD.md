# Camera Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Sinematografi 16:9, target 1920×1080 dan 30 FPS.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- `CameraDirector` di `core/Camera.js`: establishing, wide, medium, close-up, over-shoulder, tracking, dolly, static, top-down.
- Raycast garis pandang EP02: `environment/interaction/cameraCheck.js`.
- EP01: [penyuntingan shot](../../editing/EP01-SHOT-EDIT.md).

## Persyaratan teknis (standar wajib)
- Satu Camera Director; jangan buat sistem kamera kedua.
- Potongan kamera tidak mereset posisi, fase langkah, kecepatan, atau properti.
- Kamera tidak menembus dinding atau kepala.

## Persyaratan visual (standar wajib)
- Gerak punya motivasi; easing halus; tanpa loncatan FOV.
- Arah layar dan garis pandang konsisten.
- Kepala dan tangan tidak terpotong tanpa sengaja.
- Kesalahan geometri tidak disembunyikan dengan framing.

## Pertimbangan implementasi
- Blur gerak dan chromatic aberration sengaja tidak dipakai di EP01; ubah hanya dengan keputusan pemilik.

## Disarankan untuk masa depan (BELUM ada)
- Penghindaran tabrakan kamera otomatis untuk EP02.

## Validasi
- Putar adegan penuh; periksa tiap potongan.
- Uji garis pandang ke subjek.
- `cutContinuity.test.mjs`.

## Kegagalan umum
- Subjek tertutup benda.
- Karakter reset saat potongan.
- Lompatan sumbu 180°.

## Acuan terkait
- [Lighting](LIGHTING_STANDARD.md)
- [World Continuity](../environment/WORLD_CONTINUITY_STANDARD.md)
- [Prompt induk 11: kamera](../../master-promopt%28important%29/11-CINEMATOGRAPHY-AND-CAMERA.md)
- [Prompt induk 21: edit dan subtitle](../../master-promopt%28important%29/21-CAMERA-EDITING-DISCLAIMER-SUBTITLES.md)
