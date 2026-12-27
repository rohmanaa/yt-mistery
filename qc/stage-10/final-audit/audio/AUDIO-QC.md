# QC audio: tiga ketukan Door 404

Diukur dari render OfflineAudioContext (Chromium) pada jarak dekat (kamera di depan pintu). **Belum didengarkan oleh manusia:**
angka di bawah tidak membuktikan bunyinya terasa meyakinkan. Mohon dengarkan `knock-before.wav` dan `knock-after.wav`.

## Temuan pada versi lama
Tiga sinus 110→45 Hz, langsung ke output: 88% energi di bawah 120 Hz (lemah di speaker ponsel/laptop), ekor 0,12 dtk,
tanpa ruang, tanpa redaman pintu, tanpa hubungan dengan posisi pintu.

## Perbaikan
Badan pintu + dua mode kayu + benturan pendek, lowpass 1,1 kHz (di balik pintu), gema lorong sintetis 1,1 dtk,
keras mengikuti jarak kamera (0,45–1) dan pan mengikuti letak pintu di layar. Tempo tetap 0,8 dtk, sama dengan gerak daun pintu.

## Ukuran
```
knock-before.wav: puncak -6.2 dBFS | onset 0.00, 0.80, 1.60 | ekor -30 dB 0.12 dtk | energi <120 Hz 88% · 120-500 12% · 500-2k 1% · >2k 0.0%
knock-after.wav: puncak -6.2 dBFS | onset 0.00, 0.80, 1.60 | ekor -30 dB 0.34 dtk | energi <120 Hz 34% · 120-500 65% · 500-2k 2% · >2k 0.0%
before: di atas 250 Hz (speaker kecil) RMS -42.3 dBFS · 250-1500 Hz tanpa 20 ms pertama -42.7 dBFS
after: di atas 250 Hz (speaker kecil) RMS -34.6 dBFS · 250-1500 Hz tanpa 20 ms pertama -36.1 dBFS
```

![perbandingan](knock-compare.png)

Ulangi: `python3 render.py ../../../../src/systems/AudioManager.js knock-after.wav` lalu `python3 measure.py *.wav` / `python3 plot.py .`
