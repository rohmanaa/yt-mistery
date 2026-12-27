# Audit repo untuk Adaptive Horror Cinema (Fase 0)

HEAD yang diaudit: `716dbeb` (main). Tes: 98/98 lulus. Episode 01: EV-00 s.d. EV-09, 522 dtk (8:42), 114 cut.
Metode: membaca source dan membangun tiap adegan di Node. Tidak ada uji visual, audio, atau FPS pada audit ini.

## Yang sudah ada dan dipakai ulang
| Area | Modul | Kondisi |
|---|---|---|
| Renderer | `core/Engine.js` | Satu renderer; pass: Render, Bokeh, Bloom, Distortion, Output; ACES; PCF soft shadow |
| Loop | `app/Bootstrap.js` | timeline, stage, kamera, audio, render |
| Waktu | `systems/TimelineController.js` | cue `{at, run}`; tanpa pause atau seek |
| Cerita | `systems/StoryDirector.js`, `scripts/timeline.js` | data per event; 16 operasi (`OPS`) |
| Kamera | `core/Camera.js` + `frontShot`/`faceShot` | dolly `from`→`to`, ikut kepala, hindar oklusi dengan raycast, lampu isian wajah |
| Cahaya | `core/Lighting.js`, `look` per adegan | hemi, sun opsional, lampu dibuat oleh builder adegan |
| Audio | `systems/AudioManager.js` | WebAudio sintetis: hujan, langkah, indra keenam, ketukan spasial dengan reverb |
| Efek | `systems/EffectsManager.js`, `core/Distortion.js` | debu anomali, riak layar |

## Temuan yang memengaruhi rencana
1. **Seek belum ada.** Aksi cerita bersifat perintah (`walk`, `set`) dan tokoh serta indra keenam menyimpan state. Seek harus memuat ulang event lalu mensimulasikannya dengan langkah tetap.
2. **Replay belum deterministik.** Kedip dan lirikan memakai `Math.random`; kedipan lampu adegan memakai jam global (`clock` di Bootstrap), bukan waktu timeline.
3. **Durasi gerak kamera cerita dipatok 6 dtk** (`io.cut` di `App.js`), tidak mengikuti panjang shot.
4. **Tidak ada transisi antar shot.** Setiap cut langsung pindah. Cut tetap sah; transisi mulus harus jadi pilihan per shot, bukan dipaksakan.
5. **Hampir tidak ada bayangan di dalam ruangan.** Hanya sun (lobby, exterior, rooftop; menurut `look`) dan satu SpotLight di `ending` yang dapat melempar bayangan; lorong, lift, 404, 307, basement tidak punya sumber bayangan.
6. **Lampu tidak bernama.** Director tidak bisa menyasar "lampu meja" atau "lampu ujung lorong" tanpa registri.
7. **Audio tanpa mixer.** Semua langsung ke output; tidak ada bus per lapisan, fade umum, atau pause (ketukan yang sudah dijadwalkan tetap berbunyi).
8. **Tidak ada file audio dan tidak ada musik.** `public/assets/audio/` hanya berisi README. Dialog tanpa suara; lip-sync mengikuti teks.
9. **Post-processing** belum punya grain atau vignette. Mode kualitas hanya dua (tinggi, hemat).
10. **Resolusi** mengikuti lebar kontainer; produksi 1920×1080 perlu mode render berukuran tetap.

Stash V5 tidak ada di salinan ini (catatan Stage 12 menyebut hal yang sama).

## Cakupan Episode 01 terhadap blueprint
| EV | Sudah ada (menurut source dan `qc/stage-12/STATUS.md`) | Kurang |
|---|---|---|
| 01 | siluet di jendela, hujan | crane turun, angin, gemuruh, musik |
| 02 | petugas menyebut nama, denah | insert register, kunci, debu, bel |
| 03 | kartu indikator lift | perjalanan lift sebagai adegan |
| 04 | Watcher, lukisan berulang | drone, hening terarah |
| 05 | buku tamu, denah, pintu kedua | rack focus, senter terkontrol |
| 06 | basement, lampu berkedip | insert panel 404 dan sakelar |
| 07 | ketukan, gagang, Other Presence | cahaya putih di celah, siluet, hening |
| 08 | pintu putih, kartu putih | tangga tersembunyi |
| 09 | sosok di atap, potong ke hitam | **fasad sayap seberang** |

Fasad sayap, tangga, dan perjalanan lift adalah pekerjaan set, bukan sistem sinematik.

## Catatan naskah
`docs/story/EP01-STORY-RECONSTRUCTION.md` masih berlabel "USULAN, menunggu persetujuan", sedangkan blueprint menyebutnya disetujui. EV-00 (cold open) ada di timeline tetapi tidak ada di blueprint.
