# EP02 Stage 04B: penyempurnaan dan evaluasi akting

Tidak ada adegan cerita, model, renderer, atau timeline EP01 yang diubah. Semua lapisan baru hanya aktif lewat `usePersonality()`,
kecuali perbaikan putaran di `naturalGait.js` yang berlaku untuk lokomosi natural EP02.

## Berkas
| Berkas | Isi |
|---|---|
| `src/characters/shared/lighting.js` | enam rig cahaya + isian wajah (tanpa emissive/bloom) |
| `src/characters/shared/habits.js` | uneasy dan kebiasaan pembeda karakter (dipanggil dari `personality.js`) |
| `src/characters/shared/collision.js` | proxy balok voxel, detektor, penjaga lengan |
| `src/characters/shared/scenarios.js` | 12 skenario, dipakai halaman, video, dan test |
| `acting.html` | evaluasi: karakter, skenario, emosi, takut, pandangan, lokomosi, kamera, putar/jeda/ulang, banding 4, netral vs uneasy |
| `qc/ep02-acting/` | `render.mjs`, `readability.mjs`, `collision-report.mjs`, laporan, `video/` |

## Cahaya horor
Isian hanya mengangkat piksel kepala yang jatuh di bawah lantai terang tertentu, sebanding warna asli. Hasil ukur: `qc/ep02-acting/readability.md`
(horor, belakang, samping: 0/8 → 8/8). Saat memasang adegan: panggil `faceFill(ch)` sekali per karakter dan `setFaceFill(warna, 0.25)`.

## Uneasy vs netral
Pandangan berpindah (mata dulu), kepala agak turun dan miring, bahu naik, pinggul berpindah tumpuan, napas lebih cepat dan dalam, reaksi tertunda.
Tangan: Ari memegang tali ransel dengan dada dibusungkan; Lina memegang lengannya; Ayah hanya mengepal; Ibu memegang dada.

## Tabrakan
`qc/ep02-acting/collision-report.md`. Perbaikan: laju putar saat hampir diam dibatasi, pijakan dilebarkan saat berputar/panik, penjaga lengan.

## Menjalankan ulang
```
npm test
node qc/ep02-acting/readability.mjs
node --import ./tests/register.mjs qc/ep02-acting/collision-report.mjs
node qc/ep02-acting/render.mjs            # atau: skenario karakter cahaya nvu jalan
node qc/ep02-acting/controls.mjs          # klik, seret, dan zoom sungguhan pada acting.html
```
Render memakai Chrome (`CHROME=/jalur/chrome` bila berbeda) dan `ffmpeg` di PATH.

## Belum / keterbatasan
- Kealamian akting belum dinilai manusia; test hanya membuktikan reaksi terjadi, berbeda, dan tidak rusak.
- Belum dipasang di adegan EP02; FPS perangkat nyata belum diukur (render di sini memakai CPU).
- Sisa tabrakan: lihat laporan. Tabrakan antarkarakter, dengan set, dan jari tidak diuji.
- Lina: tangan kiri selalu membawa buku, jadi gesturnya memakai tangan kanan.
- Panik: karakter lari menjauh, sehingga pemulihan terlihat dari belakang; wajahnya ada di sisipan.

Berkas PNG dan `preview.mp4` di `qc/ep02-acting/` berasal dari Stage 04A (pembanding lama); hasil 04B ada di `video/`.

## Hasil 48 kombinasi (otomatis)
Lulus = bereaksi, tanpa NaN atau sentakan, tidak ada tembus di atas 0,3 balok, dan berbeda dari tiga karakter lain. Angka = jenis temuan tabrakan ringan/sedang. Ini bukan penilaian kealamian.

| Skenario | Ari | Lina | Ayah | Ibu |
|---|---|---|---|---|
| 1. strangeSound | lulus | lulus | lulus | lulus |
| 2. surprise | lulus | lulus | lulus | lulus |
| 3. unexpected | lulus | lulus | lulus | lulus |
| 4. thinking | lulus | lulus | lulus | lulus |
| 5. nervous | lulus | lulus | lulus | lulus |
| 6. fear4 | lulus | lulus | lulus | lulus |
| 7. fear7 | lulus (1) | lulus | lulus (2) | lulus |
| 8. happy | lulus | lulus | lulus | lulus |
| 9. smile | lulus | lulus | lulus | lulus |
| 10. laughing | lulus | lulus | lulus | lulus |
| 11. protect | lulus | lulus | lulus (3) | lulus |
| 12. relief | lulus | lulus | lulus | lulus |
