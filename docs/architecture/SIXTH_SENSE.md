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

## Mata Lina dan Other Presence (Stage 08)
| Keadaan | Iris | Kapan |
|---|---|---|
| Normal | cokelat asli | selalu, bila tidak diminta state aktif |
| Sixth Sense | cyan pucat | singkat, di awal reaksi indra keenam (diam maupun lari) |
| Other Presence | marun | hanya kejadian cerita atau anomali `ability: 'otherPresence'` |

Other Presence bukan kemampuan Lina, melainkan pengaruh asing atas dirinya. Intensitas anomali biasa tidak pernah memicunya.

```js
manager.sense.triggerOtherPresence({ position, line });   // kejadian cerita
manager.sense.configure('id', { ability: 'otherPresence', active: true }); // anomali
lina.returnToNormal();                                     // akhiri lebih awal
```

Fase: deteksi (0 dtk) → mata berubah (1,5) → pengaruh (2,7) → pulih (5,8) → selesai (8,6). Ari menoleh dan bingung, tidak mendekat.
Warna, durasi, dan intensitas: `characters/lina/behavior/EyeStates.js`. Warna diatur `characters/shared/EyeController.js` (tiap frame kembali ke Normal kecuali diminta), gerak oleh `otherPresenceState.js`.
Baris Lina setelah pulih: "Ari…? Tadi… aku barusan ngapain?" (penyebabnya sengaja tidak dijelaskan).
Uji di `rig.html` (baris "Mata Lina"). Bukti: `qc/stage-08/`.

## Belum ada
- Perilaku khusus untuk Anomaly Detection, Presence Detection, Echo Perception, Memory Echo, dan Danger Intuition: `ability` masih berupa label (semuanya memakai reaksi dan mata cyan yang sama). Hanya `otherPresence` yang punya perilaku sendiri.
- Anomali di adegan selain Kamar 307 dan Pintu 404 (lihat `episodes/episode-01-hotel/scripts/anomalies.js`).
- Pemeriksaan garis pandang atau dinding.
- `manager` memakai `lina` sebagai sensor dan `ari` sebagai rekan.
