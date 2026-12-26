# Cinematic Voxel Mystery

Seri misteri bergaya voxel dengan dua protagonis tetap, **Ari** dan **Lina**. Episode 01: *The Hotel That Never Ends* (tahap validasi aset; adegan final dan timeline belum diproduksi).

## Teknologi
HTML5, CSS3, Vanilla JavaScript (ES Modules), Three.js 0.160.0. Tanpa framework dan tanpa langkah build.

## Instalasi dan perintah
```
npm install    # hanya untuk tes
npm start      # server statis; buka alamat yang muncul
npm test       # tes karakter, animasi, adegan
```
ES Modules tidak bisa dibuka langsung dari file. Di browser, Three.js dimuat dari jsDelivr, jadi perlu internet.

## Struktur folder
```
index.html
src/
  main.js          merangkai engine, episode aktif, dan UI pratinjau
  core/            Engine (renderer), Camera, Lighting, SceneManager, Scene, AssetManager
  systems/         AudioManager, TimelineController, SixthSenseSystem, EffectsManager
  components/      environment/ : pembangun dinding, pintu, jendela, lampu, furnitur
  characters/      ari/, lina/ (data dan perlengkapan), shared/ (builder, rig, animasi)
  story/           lore dan aturan seri
  episodes/        episode-01-hotel/, episode-02-village/, episode-03-train/
  ui/              kontrol pratinjau
  preview/         panggung validasi: karakter, uji animasi, properti
public/assets/     audio/
css/  docs/  tests/
references/        gambar acuan desain (tidak dimuat aplikasi)
renders/           hasil render pembanding (tidak dimuat aplikasi)
```

## Sistem karakter
Tiap karakter punya `config` (identitas, tampilan), `anatomy`, `animation`, `abilities`, dan `gear`. Semua episode memakai definisi yang sama; jangan menyalinnya ke folder episode.
Lihat [Character Bible](docs/characters/CHARACTER_BIBLE.md) dan [Kemampuan](docs/characters/ABILITIES.md).

## Arsitektur episode
Satu engine untuk semua episode. Tiap episode punya `episode.config.js` sendiri.
Lihat [Arsitektur engine](docs/architecture/ENGINE.md), [Sistem animasi](docs/architecture/ANIMATION.md), dan [Episode Manifest](docs/production/EPISODE_MANIFEST.md).

## Pengelolaan aset
Model dan tekstur dibuat secara prosedural lewat kode (`src/core/AssetManager.js`), jadi tidak ada file model atau tekstur. File suara opsional ditaruh di `public/assets/audio/` dan didaftarkan di `audio` pada konfigurasi episode.
Status aset: [Master Asset Manifest](docs/asset-manifest/MASTER_ASSET_MANIFEST.md).

## Alur produksi
Lihat [docs/production/WORKFLOW.md](docs/production/WORKFLOW.md).

## Pratinjau
- **Uji animasi**: kamera depan, samping, serong, pintu, benda; pilih karakter dan aksi; kecepatan 0,25×–2×, Jeda, Ulang, Reset.
- **Rekam video**: tekan "Layar bersih", putar "Putar semua shot", lalu rekam layar. Ketuk gambar untuk kembali.
- **Kualitas: hemat** mematikan bayangan, bloom, pantulan, dan depth of field. Ambient occlusion layar tidak dipakai.

- **Indra keenam**: pilih intensitas, lalu jalankan Lina ke sumber ([detail](docs/architecture/SIXTH_SENSE.md)).

## Skala
1 unit = 1 blok arsitektur. Karakter dibangun dalam blok karakter (Ari ≈ 8, Lina ≈ 7, Petugas ≈ 9) lalu diskalakan 0,25.
