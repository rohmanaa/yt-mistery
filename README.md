# The Hotel That Never Ends — fondasi produksi Episode 01

Daftar aset, status validasi, dan keputusan referensi: lihat MANIFEST.md.

## Menjalankan
ES Modules tidak bisa dibuka langsung dari file. Jalankan `npm start`, lalu buka alamat yang muncul.
Three.js 0.160.0 dimuat dari jsDelivr, jadi perlu internet.

## Struktur
| Modul | File |
|---|---|
| Engine + Lighting Director | js/engine.js (nilai cahaya per lokasi ada di `look` tiap file env) |
| Asset Manager | js/assets.js |
| Character System | js/characters.js, js/details.js (detail V2) |
| Animation Controller (state, prioritas, blending) | js/anim/AnimationController.js, js/anim/states.js |
| Interaksi (pintu, ambil benda, senter) | js/anim/InteractionAnimation.js, js/env/lab.js |
| Lokomosi + penanaman kaki | js/anim/LocomotionSystem.js |
| Ekspresi-badan, gemetar, gerak sekunder | js/anim/FacialAnimation.js, TrembleSystem.js, SecondaryMotion.js |
| Rig (20 sendi + IK) | js/anim/RigBuilder.js, js/anim/JointController.js |
| Environment Builder | js/env/*.js (story.js: lift, 404, ending; gallery.js: properti) |
| Camera Director | js/camera.js (posisi shot ada di `shots` tiap file env) |
| Scene Manager | js/scenes.js |
| Timeline Controller | js/timeline.js |
| Audio Manager | js/audio.js |
| Kontrol pratinjau | js/main.js, css/style.css |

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
