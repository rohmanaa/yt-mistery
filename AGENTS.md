# Catatan wajib untuk AI / agen yang mengerjakan repo ini

Baca sebelum mengerjakan prompt apa pun.

1. `git fetch` lalu baca `git log -20` dan file ini. Sesi lain mungkin sedang atau sudah mengerjakan hal yang sama.
2. Jika prompt baru sudah pernah dikerjakan (ada commit/laporan), JANGAN diulang: verifikasi, laporkan, kerjakan hanya yang belum.
3. Satu sesi satu pekerjaan. Jangan force-push/reset; kalau bentrok, periksa versi remote dulu.
4. Sesudah selesai, tambahkan satu baris di "Log pekerjaan" (tanggal, apa, status) dan ikutkan dalam commit.

## Status (30 Des 2026)
- **Episode 01: sudah diunggah pemilik. Anggap selesai; jangan disunting lagi kecuali pemilik memintanya secara eksplisit.**
  Semua prompt Stage 07-11, editorial, lift, buku tamu, langkah kaki, dan lobi adalah pekerjaan lama.
- **Episode 02: aktif.** Stage 02 = commit 25ca875. Berikutnya Stage 02A (perbaikan karakter).

## Log pekerjaan
- 30-12: Stage 02A dimulai.
- 30-12: Stage 02A P0 (kontak kaki, dagu) selesai di 051168b. Sisanya belum (duduk, keluarga, interaksi benda, material, GPU).
- 31-12: V3 bagian 1: emosi seluruh badan (src/characters/shared/emotions.js). Jangan dibuat ulang; tambah di file itu.
- 31-12: V3 bagian 2: postur duduk/jongkok/berlutut/berbaring (src/characters/shared/posture.js; actor.posture = 'duduk'). BELUM: jari, jatuh/dorong, tidur, interaksi benda, pose keluarga, material, navigasi, GPU.
- 31-12: V3: tambah emosi tunduk & dominan (referensi pemilik). Catatan: buku Lina menghalangi gestur dada; condong badan masih lebih halus dari referensi.
- 31-12: Pose keluarga selesai (src/characters/shared/family.js: lindungi, rangkul, tuntun, moveTogether; QC qc/ep02-characters/family.jpg). BELUM: gandeng tangan, animasi antisipasi, video; tangan ibu tertutup rambut Lina pada tuntun.
- 31-12: Interaksi benda EP02 (Stage 02A §6) DIKERJAKAN sesi chat ini: src/characters/shared/propUse.js. Sesi lain jangan ambil bagian ini.
- 31-12: Material & keterbacaan gelap EP02 (Stage 02A §7-8) DIKERJAKAN sesi chat ini: src/characters/shared/surfaces.js, hanya dipakai EP02. Sesi lain jangan ambil bagian ini.
- 31-12: Material/gelap EP02 selesai SEBAGIAN (surfaces.js: dress, setRim, rimFor; docs/EP02_MATERIALS_QC.md). Belum dipasang di adegan; kontras Ayah masih rendah; GPU belum.
- 31-12: Stage 03 (locomotion natural EP02) DIKERJAKAN sesi chat ini: naturalGait.js, navigation.js, locomotion.html. Sesi lain jangan ambil bagian ini.
- 31-12: Stage 03 lokomosi natural selesai V1 (docs/EP02_STAGE03_LOCOMOTION.md, locomotion.html). Belum: FPS perangkat nyata, pasang di adegan, hindari antarkarakter.
 - 31-12: YT MISTERY STUDIO v1 dashboard/registry/modules ditambahkan; EP01 dipertahankan sebagai mode produksi di index.html, EP02 tidak diubah.
- 31-12: Stage 04 akting per karakter V1: src/characters/shared/personality.js, acting.html, docs/EP02_STAGE04_ACTING.md. Belum dipasang di adegan.
- 31-12: Studio: viewer 3D karakter (modules/characters/detail.html), Film Preview/Export memeriksa file asli, tests/core/studio.test.mjs. Viewer 3D environment selesai (modules/environments/detail.html). Belum: progres export, audio/asset detail.
- 31-12: Stage 04B selesai V1: isian wajah (lighting.js), uneasy + kebiasaan (habits.js), uji/penjaga tabrakan (collision.js), 12 skenario + video (docs/EP02_STAGE04B_ACTING.md). Belum: penilaian pemilik, pasang di adegan, FPS perangkat.
- 31-12: Stage 04C Fase 1 selesai V1: VFX emosi reusable (vfxSymbols.js, emotionVfx.js, CharacterVfx.js), mode Ekspresif/Horor, lampiran kepala, kontrol di acting.html, 18 test (315/315 lulus), video preview qc/ep02-stage04c/video (docs/EP02_STAGE04C_VFX.md). Belum: ekspresi wajah dan deformasi (Fase 2), kepribadian, emosi VFX lain, penilaian pemilik.
- 31-12: Stage 04C Fase 2 (lanjutan) selesai V1: titik lampiran per karakter (anchorsFor), emosi sedih/mengantuk/berpikir/malu, penyesuaian kepribadian (PERSONALITY_VFX), dinamika wajah pasif (facialDynamics.js: pupil, gemetar mata/alis/mulut), bounds VFX, label dan simbol bisa dimatikan. 327/327 test lulus (docs/EP02_STAGE04C_VFX.md). Belum: tint wajah, deformasi, reaksi tubuh, integrasi penuh personality.js, preview semua karakter.
- 31-12: Perbaikan tertawa EP02 selesai V1: preset tawa (mulut terbuka dengan gigi, mata memejam), denyut kepala 2,6 Hz (habits.js), judul "Tertawa" di acting.html; 337/337 test lulus (docs/EP02_LAUGH.md). Tambahan: dada ikut berdenyut (4 karakter), video tawa per karakter. Belum: squash mulut, bahu/hop, validasi dengan video referensi. 341/341 test lulus.
- 31-12: Lingkungan Desa Sukamukti V1 (satu master world, 20 lokasi, 5 waktu + rusak): docs/EP02_VILLAGE_SUKAMUKTI.md, qc/ep02-village/. Belum: model warga, sekat interior, FPS perangkat, penilaian pemilik.
- 31-12: Stage 05B bagian 1: environment/details.js + interior rumah Ari. Lihat docs/EP02_STAGE05B_DETAIL.md untuk yang belum.
- 31-12: Stage 05C: pratinjau samping/belakang/interior, jendela-engsel-genteng, variasi pohon, selokan, detail jembatan, material terpisah, ukur render (docs/EP02_STAGE05C_DETAIL.md). Belum: FPS perangkat nyata, LOD, uji tembus geometri, penilaian pemilik.
- 31-12: Stage 05B material PBR EP02 selesai V1 (environment/textures.js, materials.js; docs/EP02_STAGE05B_PBR.md; qc/ep02-stage05b-pbr/). 359/359 test lulus. Belum: cinematic lighting, FPS perangkat, LOD, penilaian pemilik.
- 31-12: EP02 Cinematic Lighting & Atmosphere (permintaan "Stage 05C lighting"; BUKAN 05C detail) DIKERJAKAN sesi chat ini: environment/lighting/, lighting.html, qc/ep02-lighting/. Sesi lain jangan ambil.
- 31-12: EP02 Cinematic Lighting & Atmosphere V1 selesai (sesi lanjutan atas izin pemilik, sesi sebelumnya kena limit): environment/lighting/, lighting.html, docs/EP02_LIGHTING_ATMOSPHERE.md, 374/374 test lulus. Belum: banding dengan gambar referensi, pasang di adegan, FPS perangkat, penilaian pemilik.
- 31-12: Stage 05D environment dressing EP02 DIKERJAKAN sesi chat ini: environment/dressing/. Sesi lain jangan ambil.
- 31-12: Stage 05D environment dressing EP02 selesai V1 (diambil alih sesi chat lain atas permintaan pemilik): environment/dressing/, qc/ep02-stage05d/, docs/EP02_STAGE05D_DRESSING.md, 384/384 test lulus. Belum: FPS perangkat, LOD, penilaian pemilik.
- 31-12: Stage 05E fase 1 (interaksi pintu depan rumah Ari, registry interaksi lingkungan) DIKERJAKAN (fase 1): environment/interaction/, interaction-viewer.js, interaction.html, qc/ep02-stage05e/. Sesi lain jangan ambil bagian ini.
- 31-12: Stage 05E fase 2 selesai V1: jendela belakang (shutter), tirai opsional, sakelar lampu (visibilitas), navigasi dari denah dengan uji rute, registerHouseInteractions. 411/411 test lulus (docs/EP02_STAGE05E_INTERACTION.md). Belum: fade sakelar, locomotion melewati pintu, validasi kamera, preview lengkap, kaca depan yang menutupi bukaan.
- 31-12: Stage 05E fase 3 (sebagian) selesai V1: locomotion karakter lewat pintu (tertutup/terbuka, masuk dan keluar), validasi kamera (lineOfSight), margin grid rumah 0, titik berdiri pintu x=0,25. 419/419 test lulus. Belum: video jalan (file kosong dihapus), preview 15 kategori, fade sakelar, pintu bawah tanah, lokasi lain.
- 01-01: Stage 05E fase 4 (warung Bu Sari: titik interaksi, tanpa pintu karena fasad terbuka) DIKERJAKAN sesi chat ini: environment/interaction/warung.js dan tests/scenes/ep02Stage05e4.test.mjs. 427/427 test lulus. Belum: verifikasi visual per objek, locomotion ke titik warung.
- 01-01: Stage 05E fase 5 (pintu basement, pivot house.doors.hidden yang sudah ada) selesai V1: basement.js, navigasi bukaan basement, 7 test, preview 05/06. 434/434 test lulus. Belum: ruang basement dan tangga (tidak ada di geometri), pemeriksaan tinggi kepala.
- 01-01: Stage 05E fase 6 langkah 1 (kontak tangan ke gagang basement, generator handleContact) PARTIAL: 6 test lulus, 1 todo (kontak terukur 0,516 m, target 0,15 m). Belum: kalibrasi kontak, pickup/place, sitting. Lihat docs/EP02_STAGE05E_PHASE6_STEP1.md.
- 01-01: Stage 05E fase 6 langkah 1A-1C: kontak telapak-kenop 5,7 cm (statis & bergerak), karakter jongkok dan mundur mengikuti daun, contact.html + video; 442/442 test lulus. PARTIAL visual (siku lurus, belum dinilai pemilik). Lihat docs/EP02_STAGE05E_PHASE6_STEP1_QC.md. Catatan: WIP lighting lokal sesi lama tidak di-push.
- 01-01: Step 1 diterima pemilik ("cukup"). Stage 05E fase 6 langkah 2 (ambil & taruh benda) DIKERJAKAN sesi chat ini: environment/interaction/pickup.js, pickup.html, qc/ep02-stage05e-pickup/. Sesi lain jangan ambil.
- 01-01: Fase 6 langkah 2 diambil alih sesi chat ini atas perintah pemilik ("Kerjakan").
- 01-01: docs/prompts/ dibuat sebagai sumber acuan tunggal prompt dan standar produksi (dokumentasi saja, tanpa perubahan kode). Baca docs/prompts/README.md dan rujuk standarnya di setiap prompt baru.
- 01-01: Fase 6 langkah 2 (ambil & taruh) selesai PARTIAL: interaction/physical/pickup.js, pickup.html, docs/..._STEP2_QC.md; 457 test, 456 lulus, 1 todo (gait Lina). Menunggu penilaian pemilik; jangan mulai duduk/berdiri.
- 02-01: Fase 6 langkah 2A (penghalusan gerak) PARTIAL: 467 test, 466 lulus, 1 todo. Usulan terpisah perbaikan sol Lina di Locomotion (belum diterapkan). Menunggu penilaian pemilik; jangan mulai duduk/berdiri.
- 02-01: Langkah 2A revisi 2 (natural gait + inertialization) atas masukan pemilik "masih kaku". PARTIAL, menunggu penilaian.
