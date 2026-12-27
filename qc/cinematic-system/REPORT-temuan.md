# Temuan audit yang dikerjakan

| Temuan | Perbaikan | Bukti |
|---|---|---|
| Tidak ada seek; replay berubah-ubah | `cinematic/StoryPlayer.js`: langkah tetap 1/30, tokoh baru per event, acak berbiji, jam adegan = waktu event; tombol Jeda cerita, Ulang, dan slider | `tests/scenes/playback.test.mjs`; uji klik di Chromium |
| Gerak kamera cerita dipatok 6 dtk | Durasi gerak = sampai cut berikutnya | tes yang sama |
| Audio tidak punya tempat per episode | `episodes/<episode>/audio/`, `npm run audio`, daftar 67 baris voice | `tests/scenes/audio.test.mjs` |
| EV-09 tanpa fasad sayap | `environment/oppositeWing.js`; EV-09 +10 dtk | `ev09-sayap-seberang.jpg` |

Belum: file suara dan musik, pemutar musik, lip-sync mengikuti panjang audio, mixer per bus (Fase 5); transisi kamera antar shot (Fase 3).
Belum diverifikasi: audio didengar, putar penuh ditonton, FPS di perangkat asli. Seek ke akhir event panjang mensimulasikan ulang event itu, jadi bisa tersendat di HP.
Gambar EV-09 diambil sebelum kamera lebar digeser ke kanan agar tandon air tidak masuk frame.
