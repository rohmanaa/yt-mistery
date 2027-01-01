# QC 05E fase 6 langkah 1

| Kriteria | Hasil | Bukti |
|---|---|---|
| 1A titik telapak & metode ukur | PASS | `palmPoint`, dokumen langkah 1 |
| 1A perilaku solver dipahami | PASS | di luar jangkauan + bidik sumbu |
| 1B statis ≤ 15 cm | PASS (5,7 cm) | test |
| 1B bergerak ≤ 15 cm, tertutup → penuh | PASS (5,7 cm) | test |
| 1B tanpa loncatan | PASS | test telapak & siku antar-frame |
| 1B tanpa tembus daun/dinding/kardus | PASS (toleransi 1 cm, sampel) | test |
| 1B test presisi jadi assertion biasa | PASS | `ep02Stage06a.test.mjs` |
| 1C pratinjau browser | PASS | `contact.html` |
| 1C video kontinu | PASS (render langkah tetap, bukan rekam layar) | `*.mp4` |
| 1C depan, samping, 3/4, badan penuh | PASS | 20 gambar |
| Visual: kontak tetap & lepas wajar | PASS (dinilai Claude dari gambar dan frame sampel video) | gambar, video |
| Visual: siku dan lengan wajar | **PARTIAL** | lengan lurus penuh, jongkok dalam |
| Visual: pergelangan/jari menghadap gagang | **PARTIAL** | tidak ada jari; telapak menghadap samping |
| Penilaian pemilik | BELUM | |
| Regresi Stage 03/04/05E, pintu basement | PASS | 442/442 |

**Keseluruhan: PARTIAL** sampai pemilik menerima pose lengan lurus dan jongkoknya.
