# Arsitektur Engine

| Modul | Tugas |
|---|---|
| `core/Engine.js` | satu renderer, scene, kamera, post-processing |
| `core/Camera.js` | Camera Director dan jenis shot |
| `core/Lighting.js` | menerapkan preset `look` |
| `core/SceneManager.js` | berpindah dan memperbarui adegan |
| `app/Stage.js` | pemain, indra keenam, efek di atas SceneManager |
| `core/Scene.js` | siklus hidup adegan |
| `core/AssetManager.js` | material, geometri balok, `Builder`, pembersihan |
| `systems/` | audio, timeline, indra keenam, efek |
| `core/Distortion.js` | riak layar halus |

## Siklus hidup adegan
`init(engine)` membangun dunia dan lampu → `enter()` menambahkannya → `update(dt, t)` → `exit()` melepasnya → `dispose()` membebaskan resource.

## Kontrak `build()`
Mengembalikan `{ group, look, spawn, shots, update }`, ditambah opsional `anomalies`, `doors`, `ceiling`, `item`, `target`, `extend`.
`spawn` memakai id karakter (`ari`, `lina`, `attendant`); `null` berarti tidak tampil.

## Folder dan arah dependensi
| Folder | Tanggung jawab | Boleh mengimpor |
|---|---|---|
| `core/` | engine, render, adegan, kamera, lampu, aset | `core` |
| `systems/` | audio, timeline, indra keenam, efek | `core` (saat ini juga `characters`, lihat sisa) |
| `characters/` | model, rig, animasi, factory | `core`, `systems` |
| `episodes/` | adegan, lokasi, properti, shot | `characters`, `components`, `core` |
| `app/` | `Stage`: merangkai pemain, adegan, sistem | semua kecuali UI |
| `preview/`, `ui/` | pratinjau dan kontrol | antarmuka aplikasi |

## Komunikasi dan siklus
`app/Bootstrap.js` membuat `Engine` lalu `Stage`; tiap frame: `timeline` → `Stage.update` (adegan, indra keenam, pemain, efek) → kamera → `engine.render`. Sistem melapor ke UI lewat callback (`onSense`).

## Memuat karakter dan episode
Karakter: definisi (`characters/<nama>/<nama>.config.js`) → `createCharacter(def)` → `AnimationController`.
Episode: `episodes/EpisodeRegistry.js` → `{ id, characters, scenes }` → `new Stage(engine, scenes, characters)` → `stage.load(id)`.

## Menambah episode
1. Buat `src/episodes/<id>/episode.config.js` (ikuti Episode 01) dan adegannya.
2. Daftarkan di `src/episodes/EpisodeRegistry.js`. `core/` tidak disentuh.
3. Pratinjau masih memilih Episode 01 secara tetap di `preview/scenes.js`.

## Sisa dan keputusan
- `systems/SixthSenseSystem` masih mengimpor helper ekspresi dari `characters/`, dan memakai pemain `lina` serta `ari`.
- `characters/shared/` tetap di tempatnya: memindahkannya ke `systems/animation` mengubah banyak path tanpa mengubah perilaku.
- Detail seragam Petugas di `shared/details.js` dan acuan proporsi Ari dibiarkan agar geometri tidak berubah.
- `TimeManager`, `EventBus`, `ResourceManager` tidak dibuat: belum ada pemakai, hanya akan jadi pembungkus.
- `Engine` belum punya `start/stop`; loop ada di `app/Bootstrap.js`.

## Belum ada
InputManager, InteractionSystem tingkat engine, TimelineUI, dan DebugPanel belum dibuat karena belum ada fungsinya. Interaksi karakter ada di `characters/shared/Interaction.js`.

## Struktur fitur karakter
`characters/<nama>/`: `index.js`, `<nama>.config.js`, `rig/`, `animation/`, `model/`, `behavior/` (hanya bila ada isinya).
Teknologi: HTML, CSS, JavaScript ES Modules, Three.js. Tanpa framework dan bundler.

## Dari struktur rekomendasi yang sengaja tidak dibuat
- `JointController`, IK, `Locomotion`, wajah, gerak sekunder per karakter: dipakai bersama, tetap di `characters/shared/`.
- `Renderer`, `TimeManager`, `EventBus`, `ResourceManager`, `CameraManager`: belum ada tanggung jawab baru untuk dipisah.
- Folder kosong (`physics/`, `models/`, `textures/`, `fonts/`, subfolder `ui/`): belum ada isinya.
