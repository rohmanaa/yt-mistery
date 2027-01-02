# EP02 Stage 05E fase 6, langkah 2: ambil dan taruh benda

## Arsitektur
- `interaction/physical/pickup.js`: `pickAndPlace(a, item, opsi)` = generator yang dijalankan `a.perform('Reaching', …)`, plus `session.update(dt)`.
  Urutan per frame WAJIB: `a.update(dt)` lalu `session.update(dt)`.
- `items.js`: benda dari pustaka prop desa (`ember`, `kardus`, skala 0,4). `pickupScenario.js`: skenario meja -> kardus di rumah Ari.
- Perubahan runtime lama: satu baris di `AnimationController.cancel()` memanggil `onCancel`, agar benda tidak tertinggal menempel saat interaksi diputus.
  `JointController`, `Interaction.js`, dan lokomosi tidak diubah.

## Kontak dan penempelan
- Telapak dibaca dari geometri tangan (`palmPoint`, langkah 1). Target solver dikoreksi tiap frame agar PERMUKAAN telapak jatuh di titik genggam.
- Saat GRIPPING benda di-`attach` ke RightHand (transform dunia dipertahankan), lalu diposisikan dari normal telapak dan dijaga tegak. Sisa selisih dilandaikan 0,25 dtk.
- Saat LOWERING posisi dilandaikan ke tujuan sebelum dilepas, jadi tidak meloncat. Skala dunia tetap.
- Titik berdiri dan jongkok dihitung per karakter (`planStance`) dengan mengukur bahu pada salinan karakter.

## Status
LOOKING, APPROACHING, PREPARING, REACHING, CONTACTING, GRIPPING, LIFTING, HOLDING, MOVING, LOWERING, RELEASING, RECOVERING, COMPLETE; INTERRUPTED bila diputus (benda lepas dan jatuh lurus ke `supports` atau lantai).

## Integrasi gerak
Berjalan memakai lokomosi yang ada (pelan saat membawa, berputar dulu di titik belok). Beda karakter (`MANNERS`) hanya lama melihat, ragu, dan tempo.

## Bukti
`pickup.html` (`?who=ari|lina|father|mother&item=ember|kardus`, tombol debug). `qc/ep02-stage05e-pickup/`: foto dan video depan/samping/tigaperempat/badan/dekat (`render.mjs`).
Foto dan video yang direkam hanya Ari dengan ember.

## Test
`tests/scenes/ep02Stage06b.test.mjs`. Seluruh repo: 457 test, 456 lulus, 0 gagal, 1 todo. Test langkah 1 tetap 8/8.

## Batasan
- Hanya tangan kanan. Rig tanpa jari: benda menempel di telapak dari samping, tidak digenggam.
- Rute (`approach`, `route`) diberikan pemanggil; belum ada penghindaran rintangan otomatis.
- Uji tembus perabot hanya pada skenario demo (sampel verteks tiap 4 frame).
- Langkah maju/mundur dekat perabot berupa pergeseran posisi dengan pijakan `standFeet`.
- Gait jalan Lina (Stage 03) menenggelamkan telapak kaki ~4,3 cm, juga tanpa interaksi ini. Tidak diubah.

## Pembaruan 2A
Gerak badan, siku, pergelangan, dan pratinjau empat karakter: lihat `EP02_STAGE05E_PHASE6_STEP2A_REFINEMENT.md` (angka di sana menggantikan angka di atas).
