# Kontinuitas environment V2: satu rencana spasial

## Penyebab (model dan konfigurasi set, bukan hanya kamera)
| Masalah | Penyebab | Perbaikan |
|---|---|---|
| Pintu 307 | Koridor tidak memuat kamar, kamar tidak memuat koridor; di balik daun pintu hanya bidang gelap | Tiap set memuat tetangganya yang asli, diposisikan oleh `environment/hotelPlan.js` |
| Pintu utama | Gedung eksterior padat; lorong buntu di balik pintu | Lantai dasar dibuat berongga dan diisi lobi asli; lobi memuat teras dan pintu depan |
| Rooftop | Kotak polos tanpa jendela, bukan model gedung | Atap ditaruh di atas massa gedung yang sama (`environment/hotelMass.js`), sampai ke tanah |

## Sambungan antar-event
- EV-01 → EV-02: posisi, arah hadap, dan jalur kamera diteruskan melalui pintu yang sama.
- EV-04 → EV-05: EV-04 berakhir di ambang; EV-05 mulai dari posisi dan kamera yang sama, lalu melewati kusen pintu. Tidak ada lagi adegan masuk yang diulang.

## Perubahan pada model master
Dasar sayap mundur sampai x = ±15,7 (memberi ruang lobi selebar 30); lantai dasar tengah punya tonjolan belakang; sayap dalam mendapat satu lantai atas untuk menopang tepi rooftop.

## Verifikasi
- `npm test`: 117/117, termasuk `tests/scenes/hotelContinuity.test.mjs` (raycast menembus pintu 307, pintu utama, dan fasad di bawah rooftop).
- 10 event diputar sampai selesai di harness (686 s), tanpa error.
- QC: `before/`, `after/`, `comparison.jpg`, tiga video walkthrough MP4 (tanpa audio, dari harness, bukan aplikasi).

## Belum dikerjakan (bagian Master Environment Rule)
- Lift (EV-03), lantai 4 / Door 404, White Door → tangga → rooftop, dan 307 → basement belum diaudit atau digabung sebagai geometri.
- Koridor dan kamar 307 tersambung satu sama lain, tetapi belum ditempatkan di dalam badan gedung eksterior.
- Belum ditonton penuh di aplikasi dengan audio.
