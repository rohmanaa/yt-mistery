# Arsitektur dan rencana (Fase 1)

## Prinsip
Satu renderer, satu Timeline. Yang sudah ada diperluas; modul baru hanya bila belum ada padanannya.

```
scripts/timeline.js (cerita) + scripts/cinematics.js (arahan, baru)
        -> StoryDirector (op baru: `cue`)
        -> cinematic/CinematicDirector  -- waktu event t -->
             camera   : core/Camera.js (diperluas)
             lighting : cinematic/LightingDirector (atmosfer: kabut, debu, hujan)
             audio    : systems/AudioManager (bus) + cinematic/MusicDirector
             horror   : cinematic/HorrorDirector (cooldown, jump scare)
             post     : core/Distortion.js -> grade (grain, vignette)
```

| Nama di blueprint | Tempat di repo |
|---|---|
| CinematicTimeline | `TimelineController.js` (tidak dibuat baru) |
| CameraDirector, CameraTransition | `core/Camera.js` |
| Sound, PostProcessing | `AudioManager.js`, `Distortion.js` |
| CueRegistry, config | `cinematic/cues.js`, `cinematic/presets.js` |
| PerformanceManager | `cinematic/quality.js` (tinggi, sedang, hemat) |

Folder `cinematic/` harus didaftarkan pada aturan lapisan di `tests/core/architecture.test.mjs`.

## Skema cue
```js
{ id: 'EV04_WATCHER', duration: 8, priority: 2,
  camera: { move: 'pushIn', target: [0.7, 2, -27], from: 0, for: 5, ease: 'inOut' },
  light:  [{ tag: 'corridorEnd', to: 0.25, from: 1, for: 3 }],
  audio:  [{ bus: 'ambience', to: 0.2, from: 1, for: 2 }, { sfx: 'drone', from: 2 }],
  music:  { state: 'suspense_low', fade: 3 },
  horror: { event: 'delayedReveal', jumpScare: false } }
```
Aturan:
- Nilai kontinu (kamera, lampu, volume, post) dihitung sebagai fungsi dari `t`, sehingga seek, pause, dan replay memberi hasil sama.
- Bunyi sekali (ketukan) punya id dan dimainkan paling banyak sekali per putaran; dilewati saat seek.
- Cue divalidasi saat dimuat. Target atau aset yang hilang dicatat jelas dan bagian itu dilewati.
- Prioritas: dialog < cue adegan < reveal cerita < penutup.
- Jump scare hanya lewat cue eksplisit, dengan jeda minimum dan masa aftermath.

## Fase dan syarat lolos
| Fase | Isi | Lolos bila |
|---|---|---|
| 2 Inti | Director, skema, validasi, jam event, acak berbiji, pause/seek/replay/reset | dua putaran dan seek menghasilkan state sama; tanpa efek baru |
| 3 Kamera | pushIn, pullOut, pan, tracking, transisi quaternion, rack focus, durasi mengikuti shot, cek tembus dinding | GIF sebelum/sesudah; tanpa lompatan di dalam shot |
| 4 Cahaya, atmosfer | registri lampu, preset, flicker deterministik, debu, kabut, maks. 1 SpotLight berbayang | wajah terbaca; jumlah lampu per adegan tetap |
| 5 Suara, musik | bus, fade, hening, ambience, foley, state musik | tidak ada sumber audio tersisa setelah stop; rekaman WAV |
| 6 Horor, post | delayed/silent reveal, pengendali jump scare, grain, vignette | tidak ada kejadian tanpa cue |
| 7 Episode 01 | cue EV-00 s.d. EV-09 | putar penuh ditinjau |
| 8 QC | pause, seek, replay, desktop, Android | laporan di `qc/cinematic-system/` |

Contoh vertikal disarankan setelah Fase 2: EV-04 Watcher melewati Fase 3-6 lebih dulu, supaya rasa sinematiknya bisa dinilai sebelum diterapkan ke semua event.

## Audio per episode: voice, musik, efek
Setiap episode menyimpan audionya di foldernya sendiri, jadi episode bisa ditambah atau dipindah tanpa mencampur file.

```
src/episodes/episode-01-hotel/audio/
  manifest.js        daftar id -> file, volume, loop
  voice/             satu file per baris dialog
  music/             satu file atau stem per state musik
  ambience/          suara ruang per lokasi (loop)
  sfx/               foley dan efek khusus episode ini
  CREDITS.md         sumber dan lisensi tiap file
src/episodes/episode-02-village/audio/    (struktur sama)
src/episodes/episode-03-train/audio/      (struktur sama)
public/assets/audio/shared/               hanya yang benar-benar dipakai lintas episode
```

| Jenis | Pola nama | Contoh |
|---|---|---|
| Voice | `<event>_<nomor>_<tokoh>.mp3` | `ev02_01_ari.mp3` |
| Musik | `<state>[_<stem>].mp3` | `suspense_low_cello.mp3` |
| Ambience | `<lokasi>.mp3` | `corridor.mp3` |
| SFX | `<benda>_<aksi>[_<nomor>].mp3` | `door404_knock_01.mp3` |

Aturan:
- `episode.config.js` mengisi `audio` dari `audio/manifest.js`; `AudioManager` hanya memuat manifest episode yang diputar.
- Urutan cari: file episode, lalu `shared/`, lalu suara sintetis (bila ada). Voice tanpa file tetap tampil sebagai subtitle, dan kekurangannya dicatat.
- Bila voice tersedia, durasi baris dan lip-sync mengikuti panjang audio; cue sesudahnya tidak boleh menimpa dialog.
- Musik diredam otomatis saat ada voice.
- Format MP3 atau OGG agar repo tidak membengkak; WAV mentah disimpan di luar repo.

Pengerjaan (bagian Fase 5): buat struktur folder dan manifest, pindahkan pengisian `audio` ke manifest, tambahkan loader, lalu tes bahwa setiap id di manifest menunjuk file yang ada.

## Risiko
- **Performa HP:** SpotLight berbayang dan pass tambahan mahal; FPS harus diukur di perangkat asli, bukan di render perangkat lunak.
- **Shader:** menambah atau menghapus lampu saat berjalan memicu kompilasi ulang; lampu disiapkan sejak adegan dimuat.
- **Musik:** tanpa file, hanya bisa drone dan pad sintetis. Violin atau piano perlu file berlisensi.
- **Gelap vs terbaca:** referensi mood sangat gelap; batas bawahnya wajah dan petunjuk tetap terlihat di layar HP.

## Referensi mood (9 gambar, tidak disimpan di repo)
Dasar sangat gelap; satu sumber cahaya yang jelas asalnya; siluet backlit; kontras amber dan biru dingin; kedalaman lewat kabut atau hujan; ruang kosong yang luas. Untuk pintu 404: daun pintu merah, lampu tunggal di atasnya, sekeliling hampir hitam. Catatan: blueprint meminta cahaya putih dari celah dan merah minimal, jadi merah berasal dari cat pintu, bukan cahaya lorong.

## Asumsi (mohon dikoreksi)
1. Rekonstruksi Stage 11 beserta perubahan Stage 12 dianggap naskah resmi; EV-00 dipertahankan.
2. Pintu 404 tetap tertutup (keputusan Stage 12).
3. Musik dan suara sintetis dulu; file asli bisa menggantikan lewat `audio/manifest.js` tiap episode.
