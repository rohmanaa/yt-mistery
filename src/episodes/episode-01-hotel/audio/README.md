# Audio episode-01-hotel

1. Taruh file MP3 atau OGG di `voice/`, `music/`, `ambience/`, atau `sfx/`.
2. Jalankan `npm run audio` untuk memperbarui `manifest.js`.
3. Catat sumber dan lisensinya di `CREDITS.md`.

- Voice: nama file sesuai `voice/DAFTAR-VOICE.md` (bila ada).
- Ambience: nama lokasi, misalnya `corridor.mp3`.
- SFX: `rain`, `footstep`, `door`, `senseTone`, `senseWhisper`, `senseLow`.
- Music: `theme`, `explore`, `tension`, `presence`, `ending`.
- Waktu dan volume semua musik, SFX, dan ambience diatur di `cues.js`.
- `_cadangan/` tidak dimuat aplikasi.
- Jangan menamai file `rain`: akan berputar di semua lokasi.
