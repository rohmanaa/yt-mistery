# The Hotel That Never Ends — fondasi produksi Episode 01

Daftar aset, status validasi, dan keputusan referensi: lihat MANIFEST.md.

## Menjalankan
ES Modules tidak bisa dibuka langsung dari file. Jalankan `npm start`, lalu buka alamat yang muncul.
Three.js 0.160.0 dimuat dari jsDelivr, jadi perlu internet.

## Struktur
```
engine/            Mesin bersama (tidak bergantung pada episode)
  character/       pembangun karakter, rig, detail, rambut, ekspresi
  animation/       controller, lokomosi + IK, gemetar, gerak sekunder, interaksi
  camera/          Camera Director
  lighting/        Lighting System
  scene/           SceneManager, Timeline, pembangun dinding/pintu/furnitur
  core/            aset/material, audio
  renderer.js
episodes/
  ep01/            Rivermist Hotel: env/, props/
  ep02/, ep03/     Abandoned Village, Train Station (belum diproduksi)
characters/        profil permanen Ari dan Lina (lihat docs/characters/CHARACTER_BIBLE.md)
story/             lore dan aturan seri
app/               pratinjau: main.js, scenes.js, stages/ (karakter, uji animasi, properti)
tests/ css/ references/ renders/ audio/
```

## Uji animasi
- Di pratinjau: lokasi **Uji animasi** (kamera depan, samping, serong, pintu, benda), pilih karakter dan aksi; kecepatan 0,25×–2×, Jeda, Ulang, Reset.
- Otomatis: `npm install && npm test`.

## Skala
- Dunia: 1 unit = 1 blok arsitektur.
- Karakter: proporsi 8 blok karakter, diskalakan 0,25 (tinggi 2 blok dunia). Jika tinggi karakter 8 blok arsitektur, ia akan setinggi sepertiga hotel (24 blok).

## Membuat adegan (setelah validasi)
```js
timeline.play([
  { at: 0, run: () => cut('wide') },
  { at: 1, run: () => actors.ari.walkTo(0, -5) },
  { at: 6, run: () => actors.lina.set('menunjuk') },
], 10);
```

## Rekam video
Tekan "Layar bersih", putar "Putar semua shot", lalu rekam layar. Ketuk gambar untuk kembali.

## Catatan
- Depth of field hanya aktif pada shot close-up dan over-shoulder tertentu.
- Ambient occlusion layar tidak dipakai demi performa.
- "Kualitas: hemat" mematikan bayangan, bloom, pantulan, dan depth of field.
# yt-mistery
