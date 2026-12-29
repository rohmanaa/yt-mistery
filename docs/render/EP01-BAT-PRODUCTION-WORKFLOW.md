# EP01: produksi lewat PRODUCE_EP01.bat

Klik dua kali `PRODUCE_EP01.bat` (perlu Node.js LTS; Chrome/Edge disarankan).

| Keluaran di `output/` | Keterangan |
|---|---|
| `EP01_HOTEL_YANG_TAK_PERNAH_BERAKHIR_FINAL.mp4` | 1080p30 H.264 + AAC, track subtitle Indonesia (default) dan Inggris |
| `..._GAGAL-QC.mp4` | dipakai bila QC gagal; nama FINAL tidak diberikan |
| `EP01_ID.srt`, `EP01_EN.srt`, `EP01_master_audio.wav`, `..._QC.md`, `EP01_render_manifest.json`, `EP01_render.log` | pendukung |

Opsi: `--subtitle` (SRT saja), `--bakar` (teks Indonesia ditanam di gambar), `--only EV-00,disclaimer --scale 0.25` (uji cepat).

Urutan: hook (EV-00) → disclaimer 9 dtk → judul → EV-01..EV-09 → penutup.
Terjemahan: `production/config/subtitles.en.json`. Baris tanpa terjemahan menghentikan produksi.
YouTube tidak selalu membaca track di dalam MP4: unggah kedua `.srt`.
