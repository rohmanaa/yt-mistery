# Indra Keenam

## Alur
`anomali adegan` → `systems/SixthSenseSystem.js` → state `Sensing` (`characters/shared/senseState.js`) → ekspresi, IK, efek, audio.

Tidak ada pemicu acak: tanpa anomali terkonfigurasi, tidak terjadi apa pun.

## Menambah anomali
Kembalikan `anomalies` dari `build()` adegan:

```js
anomalies: [{ id: 'pintu-404', position: [0, 0, -20], intensity: 0.8, radius: 5, cooldown: 10, active: false, indicator: false }]
```

Opsional: `ability`, `line` (teks peringatan), `stepBack: false` bila di belakang Lina ada dinding.
Untuk kejadian cerita: `manager.sense.configure('pintu-404', { active: true })`.

## Aturan
- Tingkat: lemah < 0,4 ≤ sedang < 0,7 ≤ kuat (`characters/lina/lina.sense.js`, berikut waktu tiap tahap).
- Keluar jangkauan = radius × 1,15.
- Pemicuan ulang butuh cooldown habis **dan** Lina sudah keluar dari jangkauan.
- Perintah lain (jalan, lari, kaget, pintu) selalu menyela reaksi; reaksi tidak memotong aksi yang sedang sibuk.
- Ari menoleh, mengikuti pandangan, lalu mendekat dan berhenti sebelum sumber. Solusi misteri tidak diungkap.

## Audio (opsional)
Tanpa file, nada, bisikan (desis tersaring), dan frekuensi rendah disintesis. Aktif hanya bila tombol Suara menyala.
Di `episode.config.js`: `audio: { senseTone, senseWhisper, senseLow }` untuk mengganti dengan file.
Lapisan bisa dimatikan lewat `new AudioManager({ sense: { whisper: false } })`.

## Belum ada
- Perilaku khusus per jenis kemampuan (Echo, Memory Echo, dll.): `ability` baru berupa label pada event.
- Anomali di adegan Episode 01.
- Pemeriksaan garis pandang atau dinding.
- `manager` memakai `lina` sebagai sensor dan `ari` sebagai rekan.
