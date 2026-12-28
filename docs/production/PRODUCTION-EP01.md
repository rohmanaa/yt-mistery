# Produksi Episode 01: audit dan rencana

Acuan: MASTER DIRECTIVE "Full Episode Cinematic Production", basis commit `989dd92` (Stage 12).

## 1. Audit
- Mesin sinematik yang dipakai tetap satu: StoryPlayer + StoryDirector + CinematicDirector + AudioManager. Produksi hanya menjalankannya frame demi frame (`index.html?render`).
- Cerita: EV-00 sampai EV-09, 532,2 dtk (8:52). Dengan judul 9 dtk dan end card 8 dtk menjadi sekitar 9:09. Directive menyebut ±11:45; Stage 12 memutuskan ±9 menit (`qc/stage-12/STATUS.md`). Cerita tidak dipanjangkan tanpa persetujuan.
- Voice: tidak ada file di `audio/voice/`. Film memakai subtitle. Lip-sync tidak bisa divalidasi terhadap audio.

### Inventaris audio (`src/episodes/episode-01-hotel/audio/`)
| Folder | File (detik) | Fungsi | Dipakai |
|---|---|---|---|
| ambience (mono) | basement 22.1, corridor 28.8, exterior 87.0, lift 87.0, secret404 31.7 (44.1 kHz) | bed per lokasi (`cues.js: beds`) | ya |
| music (stereo 44.1 kHz) | theme 60.3, explore 88.4, presence 98.1, tension 162.5, ending 61.5 | cue per kejadian | ya |
| sfx | apparition 3.8, wind-gust 9.0, bell 5.4, elevator-door 6.2, door-creak 3.5, door-handle 6.3, stinger 32.1 | cue per kejadian | ya |
| sfx | senseWhisper 8.1 | indra keenam (AudioManager) | ya |
| _cadangan | 7 file alternatif | cadangan | tidak |
| voice | (kosong) | dialog | tidak tersedia |

Hujan, ketukan, langkah, dan drone disintesis AudioManager. Lisensi: `audio/CREDITS.md`.

### Petunjuk Stage 11 yang belum lengkap
- Register resepsionis dengan nama bertinta basah: tidak ada insert.
- Brosur denah tiga lantai: hanya disampaikan lewat dialog EV-06.
- Cahaya putih dan siluet lewat celah pintu 404: hanya dialog dan beat akting.
- Tangga tersembunyi di balik pintu putih: tidak diperlihatkan; transisi putih langsung ke atap.

## 2. Rencana edit (`production/config/episode01.edit.json`)
Hitam, EV-00, judul (9 dtk), EV-01 (dissolve), EV-02 (fade hitam), EV-03 (dissolve), EV-04 (cut), EV-05 (fade hitam), EV-06 (cut), EV-07 (dissolve), EV-08 (fade hitam), EV-09 (lewat putih), end card.

## 3. Rencana audio
- Volume dan waktu per cue: `audio/cues.js`. Ducking, attack, release, dan target loudness: `production/config/episode01.audio.json`.
- Hening sebelum tiga ketukan di EV-07. Master dinormalkan ke -16 LUFS dengan limiter.

## 4. Rencana shot
Shot mengikuti `scripts/timeline.js`, `expansion.js`, `room307Lina.js`, `hallwayWatcher.js`, `silhouette.js`: establishing, medium, close-up, over-the-shoulder, follow, insert halaman, reaksi.

## 5. Rencana VFX dan cahaya
Memakai cue CinematicDirector yang ada (cahaya, vignette, grain): hujan di luar dan atap, hangat di lobi, merah di 404, siluet putih di pintu akhir. Jumpscare tidak ditambah.

## 6. Berkas
`PRODUCE_EP01.bat`, `production/{produce,qc,lib,harness}`, `production/config/`, keluaran di `output/` (tidak masuk Git).

## 7. Risiko dan ketergantungan
- Butuh Node, Chrome atau Edge (atau Chromium dari Playwright), dan FFmpeg (dari sistem atau paket `ffmpeg-static`).
- Render 1080p lama tanpa GPU. Segmen yang sudah jadi dipakai ulang jika sumbernya tidak berubah.
- `PRODUCE_EP01.bat` belum pernah dijalankan di Windows.
