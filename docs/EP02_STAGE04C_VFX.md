# EP02 Stage 04C: VFX emosi dan dinamika wajah yang dapat digunakan ulang

Tidak ada model, rig, locomotion (Stage 03), atau adegan EP01/EP02 yang diubah. Kedua lapisan bersifat pasif: tidak punya loop sendiri, host memanggil `update(dt)` seperti `AnimationController`.

## Urutan pemanggilan (wajib)

```
a.update(dt)          // AnimationController: ekspresi, badan, lokomosi
a.dyn.update(dt)      // FacialDynamics: harus SETELAH updateExpression
a.vfx.update(dt)      // CharacterVfx
```

## Berkas

| Berkas | Isi |
|---|---|
| `src/characters/shared/vfxSymbols.js` | Simbol digambar dengan canvas 2D (bukan emoji), cache tekstur, `KINDS` (21 jenis: titik lampiran, gerak, prioritas, boleh di mode horor). |
| `src/characters/shared/emotionVfx.js` | Pemetaan 8 emosi x tingkat 1-7 (`LEVELS`), titik cadangan (`ANCHORS`), konflik, batas, penyesuaian kepribadian (`PERSONALITY_VFX`, `scaleLevel`), dan `resolveVfx()`. |
| `src/characters/shared/CharacterVfx.js` | Komponen VFX per karakter: sprite anak dari node `Head`, `anchorsFor()` (titik dihitung dari bounding box kepala karakter itu), kolam sprite, animasi masuk/keluar, debug titik dan bounds, `dispose()`. |
| `src/characters/shared/facialDynamics.js` | Lapisan dinamika wajah: pupil mengecil, mata/alis/mulut gemetar. Hanya menggeser atau menskala node yang sudah ada. |
| `tests/animations/vfx.test.mjs` | 18 test (Fase 1). |
| `tests/animations/stage04c-phase2.test.mjs` | 12 test (Fase 2). |
| `acting.html` | Kontrol: emosi (8), tingkat, mode, VFX aktif, titik lampiran, batas VFX, dinamika wajah, label nama, pilihan simbol per jenis, reset. |
| `qc/ep02-stage04c/` | `probe.mjs` (satu bidikan), `render.mjs` (video tingkat 1-7), `video/`, bidikan PNG/JPG. |

## Perilaku

- **Emosi VFX:** marah, kaget, takut, senang, sedih, mengantuk, berpikir, malu. Tingkat 1-2 tidak menampilkan simbol; tingkat 3-7 kumulatif.
- **Titik lampiran per karakter:** dihitung dari bounding box kepala karakter itu, termasuk rambut. Lina (rambut panjang) mendapat titik samping yang lebih lebar daripada Ari. Titik pipi berada di 0,6 lebar kepala sehingga blush tidak jatuh ke telinga.
- **Simbol selalu anak kepala,** sehingga mengikuti posisi dan rotasi kepala. Diuji dengan memutar kepala dan memastikan posisi relatif sprite tetap.
- **Mode Ekspresif:** maksimal 6 simbol. **Cinematic Horror:** hanya simbol horor (keringat, garis getar, partikel dingin, gumpalan gelap, asap, air mata, dan tetesan), maksimal 3, ukuran 80%.
- **Konflik** diselesaikan dengan prioritas; simbol berprioritas lebih rendah dibuang.
- **Kepribadian:** pengali tingkat per karakter (`PERSONALITY_VFX`). Ari menahan takut (0,85), Lina lebih ekspresif (takut 1,15, senang 1,2), Ayah lebih terkendali (takut 0,7, malu 0,7), Ibu hangat dan tidak teatrikal (takut 0,9). Ini nilai awal, belum dinilai pemilik.
- **Dinamika wajah** (`dynamicsFor`):
  - Takut: gemetar mata dari tingkat 4, pupil mengecil dari tingkat 5, alis gemetar dan mulut bergetar dari tingkat 6.
  - Kaget: pupil mengecil (0,6) dari tingkat 4, alis gemetar dari tingkat 6.
  - Marah: mulut tegang dari tingkat 6.
  - Mode horor: pupil 20% lebih menyusut, gemetar 40% lebih lemah.
- **Pooling dan cleanup:** sprite dipakai ulang dari kolam (maks. 24). `dispose()` melepas grup, bounds, dan semua material. `FacialDynamics.dispose()` mengembalikan mata ke posisi semula.
- **Debug:** titik lampiran (kotak merah), bounds seluruh simbol (kotak hijau), dan label nama yang bisa disembunyikan.

## Verifikasi

- `npm test`: **327/327 lulus** (baseline awal 297, setelah Fase 1 315, setelah Fase 2 327).
- Mutasi: menonaktifkan filter horor atau pemindahan ke kepala membuat 3 test gagal. Menghapus pengurangan offset mata membuat 2 test gagal (drift). Setelah dikembalikan, semua lulus.
- Browser sungguhan (Chromium 131, dari paket npm, bukan dari repo): `acting.html` memuat empat karakter dengan semua kontrol tanpa error halaman.
- Pemeriksaan visual (bidikan): sedih tingkat 6 (air mata di sisi, gumpalan gelap), malu tingkat 6 (hati, keringat, blush di pipi setelah koreksi), takut tingkat 7 horor (keringat, garis getar).
- Preview video Ari, tingkat 1-7, mode ekspresif: marah, kaget, takut, senang, sedih, mengantuk, berpikir, malu. Takut mode horor juga ada.

## Yang belum

- **Tint wajah (merah dan pucat)** belum dibuat. Material kulit belum diperiksa apakah dibagi antar karakter; mengubahnya tanpa memeriksa bisa memengaruhi karakter lain.
- **Deformasi squash/stretch, pipi mengembung, dan rahang** belum dibuat. Spesifikasi meminta solusi alternatif jika rig tidak mendukung; itu belum dikerjakan.
- **Dinamika halus lain** belum: mata melebar, kedipan asimetris, pergeseran fokus mata, antisipasi gerak mata. Gerak mata yang ada tetap dari `FacialExpression.js`.
- **Integrasi kepribadian belum penuh.** Yang ada hanya pengali intensitas. Waktu reaksi, durasi, dan gerak tubuh per karakter (`personality.js`) belum dikaitkan dengan VFX.
- **Reaksi tubuh** (tubuh terhuyung, kepala menunduk, hop, dan seterusnya) belum dibuat.
- **Efek tubuh bagian atas** ("around upper body") belum ada.
- **Preview spesifikasi §14** (10 kategori per karakter, intensitas per emosi sebagai lembar, perbandingan mode) belum lengkap. Yang ada: video Ari untuk 8 emosi dan takut horor. Karakter lain belum dirender.
- **Penilaian kealamian dan kualitas sinematik** tetap oleh pemilik. Test membuktikan efek terpasang, berubah, dan dibersihkan dengan benar; tidak menilai hasil seni.
- **Titik lampiran** sudah dihitung dari geometri, tetapi belum divalidasi visual untuk setiap karakter di semua kamera.

## Masalah terbuka

- Label nama digambar ke kanvas dengan batas minimum 48 px dari atas. Saat kamera menampilkan kepala dekat bagian atas bingkai, label tetap menutupi sebagian api dan uap di atas kepala. Ada opsi "Label nama" untuk menyembunyikannya; perbaikan permanen perlu desain ulang posisi label.
- Simbol "di atas kepala" (api, uap, cincin, gumpalan gelap) memakai titik yang sama, jadi bisa saling menumpuk. Perlu offset per jenis.
