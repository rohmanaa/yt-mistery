# EP02 Stage 04C, Fase 1: VFX emosi yang dapat digunakan ulang

Tidak ada model, rig, locomotion (Stage 03), atau adegan EP01/EP02 yang diubah. Komponen ini pasif: tidak punya loop sendiri, dan host memanggil `update(dt)` seperti `AnimationController`.

## Berkas

| Berkas | Isi |
|---|---|
| `src/characters/shared/vfxSymbols.js` | Simbol digambar dengan canvas 2D (bukan emoji), cache tekstur, daftar `KINDS` (titik lampiran, gerak, prioritas, boleh/tidak di mode horor). |
| `src/characters/shared/emotionVfx.js` | Pemetaan emosi x tingkat 1-7 (`LEVELS`), titik lampiran (`ANCHORS`), konflik (`CONFLICTS`), batas (`LIMIT`), dan `resolveVfx()` yang murni data. |
| `src/characters/shared/CharacterVfx.js` | Komponen per karakter: sprite anak dari node `Head`, kolam sprite, animasi masuk/keluar, debug, `dispose()`. |
| `tests/animations/vfx.test.mjs` | 18 test. |
| `acting.html` | Kontrol VFX: emosi, tingkat, mode, aktif/nonaktif, titik lampiran, reset. |
| `qc/ep02-stage04c/` | `probe.mjs` (satu bidikan), `render.mjs` (video per emosi tingkat 1-7), `video/`, dan bidikan PNG/JPG. |

## Perilaku

- Emosi yang didukung: marah, kaget, takut, senang. Tingkat 1-2 tidak menampilkan simbol; tingkat 3-7 bersifat kumulatif.
- Simbol selalu menjadi anak dari kepala, sehingga mengikuti posisi dan rotasi kepala. Hal ini diuji: posisi relatif sprite terhadap kepala tidak berubah saat kepala diputar.
- Mode **Ekspresif**: maksimal 6 simbol aktif. Mode **Cinematic Horror**: hanya simbol bertanda horor (keringat, garis getar, partikel dingin, gumpalan gelap, asap), maksimal 3, dan ukuran 80%.
- Konflik (mis. api vs partikel dingin, bintang vs gelap) diselesaikan dengan prioritas; simbol dengan prioritas lebih rendah dibuang.
- Emosi campuran digabung; kekuatan setiap simbol mengikuti tingkat tertinggi.
- Pemunculan ulang memakai ulang sprite dari kolam (maks. 24). `dispose()` melepas grup dari kepala dan semua material.
- Titik lampiran tidak mengenai mata atau mulut (perkiraan dari geometri kepala 2,5 x 2,6 x 2,4).

## Verifikasi

- `npm test`: **315/315 lulus**, 0 gagal (baseline sebelum perubahan: 297/297).
- Mutasi: menonaktifkan filter horor dan pemindahan ke kepala membuat 3 test gagal; setelah dikembalikan, semuanya lulus lagi.
- Browser sungguhan (Chromium 131 dari paket npm `@sparticuz/chromium`): `acting.html` dimuat dengan empat karakter, VFX terpasang, dan tidak ada error halaman.
- Pemeriksaan visual: lampiran samping (garis kejut, urat, keringat), atas kepala (tanda seru, cincin, api, uap, bintang, hati), pipi (blush), dan mode horor sudah dicek lewat still.
- Preview: `qc/ep02-stage04c/video/` berisi video Ari untuk marah, kaget, takut (ekspresif), takut (horor), dan senang, masing-masing melintasi tingkat 1-7.

## Yang belum (sengaja, untuk fase berikutnya)

- Dinamika wajah: kelopak, alis, mulut, pupil mengecil, dan blush pada wajah belum diubah; ekspresi wajah tetap milik `FacialExpression.js`.
- Deformasi squash/stretch dan tint wajah (merah/pucat) belum dibuat.
- Emosi sedih, malu, ngantuk, berpikir, dan horor sebagai VFX belum ada di tabel.
- Integrasi dengan kepribadian (`personality.js`) dan reaksi tubuh belum ada; komponen ini tidak dipanggil dari sana.
- Toggle per jenis simbol tersedia lewat API (`setKinds`) tetapi belum ada kontrol UI-nya.
- Efek pada tubuh bagian atas ("around upper body") belum ada.
- Bounds VFX sebagai debug belum ada; hanya titik lampiran.
- Penilaian kealamian dan kualitas sinematik tetap oleh pemilik; test hanya membuktikan efek terpasang, berubah, dan dibersihkan dengan benar.

## Masalah terbuka

- Label nama di `acting.html` (digambar ke kanvas, dibatasi minimal 48 px dari atas) menutupi sebagian simbol di atas kepala saat kamera menampilkan kepala di dekat bagian atas bingkai. Ini sudah terlihat pada bidikan anger tingkat 6. Perbaikan yang layak: opsi "sembunyikan label" di acting.html.
- Titik lampiran diperkirakan dari geometri, belum dikalibrasi per karakter (rambut Lina dan Ibu lebih tinggi dari Ari).
- Simbol di atas kepala dapat saling menumpuk karena semuanya memakai titik yang sama.
