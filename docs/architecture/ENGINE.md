# Arsitektur Engine

| Modul | Tugas |
|---|---|
| `core/Engine.js` | satu renderer, scene, kamera, post-processing |
| `core/Camera.js` | Camera Director dan jenis shot |
| `core/Lighting.js` | menerapkan preset `look` |
| `core/SceneManager.js` | membuat pemain sekali, berpindah adegan |
| `core/Scene.js` | siklus hidup adegan |
| `core/AssetManager.js` | material, geometri balok, `Builder`, pembersihan |
| `systems/` | audio, timeline, indra keenam, efek |
| `core/Distortion.js` | riak layar halus |

## Siklus hidup adegan
`init(engine)` membangun dunia dan lampu → `enter()` menambahkannya → `update(dt, t)` → `exit()` melepasnya → `dispose()` membebaskan resource.

## Kontrak `build()`
Mengembalikan `{ group, look, spawn, shots, update }`, ditambah opsional `anomalies`, `doors`, `ceiling`, `item`, `target`, `extend`.
`spawn` memakai id karakter (`ari`, `lina`, `attendant`); `null` berarti tidak tampil.

## Arah dependensi
`core` dan `systems` tidak mengimpor folder episode.

Pengecualian yang masih ada: `characters/index.js` mengekspor ulang Petugas dari Episode 01, dan `characters/shared/` masih memuat detail seragam Petugas serta memakai proporsi Ari sebagai acuan kalibrasi.

## Belum ada
InputManager, InteractionSystem tingkat engine, TimelineUI, dan DebugPanel belum dibuat karena belum ada fungsinya. Interaksi karakter ada di `characters/shared/Interaction.js`.
