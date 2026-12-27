# Episode Manifest

| ID | Judul | Status |
|---|---|---|
| episode-01-hotel | The Hotel That Never Ends | validasi aset |
| episode-02-village | Abandoned Village | belum diproduksi |
| episode-03-train | Train Station | belum diproduksi |

## Isi `episode.config.js`
`id`, `title`, `status`, `characters`, `environment`, `scenes`, `audio`, `timeline`, `storyEvents`.
Preset kamera (`shots`) dan cahaya (`look`) didefinisikan di modul environment tiap adegan, bukan di config.

## Menambah episode
1. Isi `scenes/`, `environment/`, `props/`, `scripts/` di folder episode.
2. Karakter pendukung baru: `characters/<nama>/`, lalu masukkan ke `characters` di config.
3. Daftarkan di `src/episodes/EpisodeRegistry.js`.

Pratinjau saat ini dipatok ke Episode 01 (`src/preview/scenes.js`); pemilih episode di UI belum ada.
Tombol aksi dan `spawn` mengikuti id karakter, jadi karakter pendukung baru perlu posisi `spawn` di adegannya.

## Episode 01
Peran: `scripts/characterRoles.js`. Alur SC-01 sampai SC-05: `scripts/storyEvents.js`. Timeline: `scripts/timeline.js` (EV-01 sampai EV-09), tabelnya di [TIMELINE.md](TIMELINE.md).
