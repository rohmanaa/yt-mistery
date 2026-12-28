# Phase 0: audit dan uji produksi nyata (basis 2931421)

## Uji film utuh
`node production/produce.mjs --scale 0.25` (GL software, Linux), dilanjutkan per segmen: MP4 9:09, 480x270, 30 fps,
16476/16476 frame, -16,8 LUFS, puncak -1,3 dBFS, konsol bersih, QC otomatis LOLOS. 110 tes lulus.
Belum diuji: 1080p, `PRODUCE_EP01.bat` di Windows, mendengarkan audio oleh manusia.

## Temuan
1. `package.json` menunjuk `production/thumbnail.mjs`, tetapi file itu **tidak ada**: thumbnail belum bisa dibuat, padahal .bat menyebutnya siap.
2. End card (8:59) memperlihatkan tiga karakter di balik judul, termasuk Petugas (seharusnya hanya di lobi).
3. EV-05 (sekitar 4:40-5:22): komposisi Lina hampir sama berulang.
4. 0:07 sangat gelap.
5. Voice tidak ada; dialog berupa subtitle, lip-sync belum tervalidasi.
6. Petunjuk belum divisualkan: register resepsionis, brosur tiga lantai, cahaya/siluet di celah 404, tangga tersembunyi.
7. Durasi 9:09, sedangkan directive menargetkan sekitar 11:45 (Stage 12 memilih sekitar 9 menit): perlu keputusan.
8. "V5 stash" tidak ada di lingkungan ini (hanya stash animation-v4 milik sesi ini).

## Inventaris audio
| File | Detik | Hz | Kanal | Fungsi |
|---|---|---|---|---|
| ambience/basement.mp3 | 22 | 44100 | 2 | ambience |
| ambience/corridor.mp3 | 28 | 44100 | 2 | ambience |
| ambience/exterior.mp3 | 86 | 44100 | 2 | ambience |
| ambience/lift.mp3 | 86 | 44100 | 2 | ambience |
| ambience/secret404.mp3 | 31 | 44100 | 1 | ambience |
| music/ending.mp3 | 61 | 44100 | 2 | music |
| music/explore.mp3 | 88 | 44100 | 2 | music |
| music/presence.mp3 | 98 | 44100 | 2 | music |
| music/tension.mp3 | 162 | 44100 | 2 | music |
| music/theme.mp3 | 60 | 44100 | 2 | music |
| sfx/apparition.mp3 | 3 | 44100 | 2 | sfx |
| sfx/bell.mp3 | 5 | 44100 | 1 | sfx |
| sfx/door-creak.mp3 | 3 | 44100 | 2 | sfx |
| sfx/door-handle.mp3 | 6 | 44100 | 2 | sfx |
| sfx/elevator-door.mp3 | 6 | 44100 | 1 | sfx |
| sfx/senseWhisper.mp3 | 8 | 44100 | 2 | sfx |
| sfx/stinger.mp3 | 32 | 44100 | 2 | sfx |
| sfx/wind-gust.mp3 | 9 | 44100 | 2 | sfx |
| _cadangan/Aakash Gandhi - The Rising-sinematik.mp3 | 179 | 44100 | 2 | cadangan, tidak dipakai |
| _cadangan/Audionautix - Horror Music.mp3 | 159 | 44100 | 2 | cadangan, tidak dipakai |
| _cadangan/Biz Baz Studio - Apprehensive at Best suspen.mp3 | 102 | 44100 | 2 | cadangan, tidak dipakai |
| _cadangan/Kevin MacLeod - Classic Horror 1 - Dark World.mp3 | 90 | 44100 | 2 | cadangan, tidak dipakai |
| _cadangan/Kevin MacLeod - Comfortable Mystery 1 - Film Noire.mp3 | 236 | 44100 | 2 | cadangan, tidak dipakai |
| _cadangan/bell - horror.mp3 | 10 | 48000 | 2 | cadangan, tidak dipakai |
| _cadangan/dragon-studio-creepy-wind-410541.mp3 | 4 | 48000 | 2 | cadangan, tidak dipakai |
| _cadangan/freesound_community-075283_quotbehind-youquot-whisper-86744.mp3 | 3 | 24000 | 2 | cadangan, tidak dipakai |
| _cadangan/tanweraman-cricket-sound-at-night-night-bugs-at-forest-238793.mp3 | 130 | 48000 | 2 | cadangan, tidak dipakai |
