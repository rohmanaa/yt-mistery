# EP02 Stage 05E fase 6, langkah 1A–1C: kontak tangan ke gagang pintu basement

Status: target angka **tercapai**; kewajaran visual **PARTIAL** (lengan lurus penuh, belum dinilai pemilik). Matriks: `EP02_STAGE05E_PHASE6_STEP1_QC.md`.
Pickup/place dan sitting belum dimulai.

## Penyebab error 0,516 m
1. **Di luar jangkauan (penyebab utama).** Bahu 0,94 m dari target, panjang lengan 0,56 m. Lengan mentok dan mengarah saja.
2. **Gagang berpindah jauh.** Lintasannya sekitar 1,2 m selama daun terbuka. Dengan kaki diam, sekadar mengubah offset tidak bisa menutupnya.
3. **Target salah.** `PALM_OFFSET` 0,2 m menaruh target 5 cm di depan permukaan kenop (kenop berakhir di x lokal 0,15).
4. **Solver membidik sumbu lengan**, bukan permukaan telapak (selisih 8,8 cm ke samping).
Titik ukur lama `(0,-0.3,0)` hanya berbeda sekitar 4 mm dari pusat genggam, jadi bukan penyebab.

## Titik telapak dan ruang koordinat
- Hierarki: RightShoulder → RightUpperArm → RightForearm → RightHand (blok 0,70 × 0,81 × 0,81 unit, skala 0,25; tanpa jari).
- `palmPoint(a)`: muka dalam blok tangan, setinggi `ARM.grip` (dibaca dari geometri). `RightHand` origin = pergelangan.
- `solveArm` bekerja di ruang Chest relatif bahu, diterapkan sesudah pose badan (tanpa jeda frame), dan dijepit pada panjang lengan. Tidak diubah.

## Kalibrasi (hanya `handleContact.js`)
- Target = permukaan kenop + 5 mm (`KNOB_SURFACE`), ikut pivot.
- Target solver dikoreksi tiap frame sebesar selisih sumbu lengan → permukaan telapak.
- Jongkok (`body.crouch` 1,2, badan ditegakkan `lean` -1,02) agar bahu turun tanpa kepala maju.
- **Karakter mundur mengikuti daun** (rotasi kaku terhadap engsel); kaki melangkah lewat `Locomotion.standFeet` yang sudah ada.
  Ini gerak selama menarik pintu, bukan navigasi menuju titik berdiri.
- Titik berdiri: `contactStance(door)` ≈ (-5,48; -6,65). Berbeda dari `standPos` di `basement.js` (tidak diubah); pakai ini saat integrasi lokomosi.
- Daun dibuka bertahap (±3,2 dtk) lewat `door.target`; versi awal sempat melompat 5% di frame pertama.
- Urutan per frame: `door.update` lalu `actor.update`.

## Hasil (60 fps, headless)
| Ukuran | Nilai |
|---|---|
| Statis (daun tertutup), terburuk | 5,7 cm |
| Bergerak (0° → 81°), terburuk | 5,7 cm (terbaik 4,7 cm) |
| Batas | 15 cm |
| Tembus daun / dinding / kardus | tidak ada di atas toleransi 1 cm |
| Test | 442 lulus, 0 gagal, 0 todo (259 + 104 + 34 + 45) |

Jarak diukur ke titik permukaan kenop, bukan ke target lama yang 20 cm dari daun. Ke pusat gagang nilainya paling besar sekitar 11 cm.

## Pratinjau
`contact.html` (tombol kamera, saat, debug). Rekam: `node qc/ep02-stage05e-contact/render.mjs shots` dan `... video <depan|samping|tigaperempat|badan>`.
Bukti di `qc/ep02-stage05e-contact/`: 20 gambar, 2 gambar debug, 4 video (30 fps, 200 frame berurutan dari runtime, Chromium SwiftShader). Tanpa error konsol.

## Keterbatasan
- Target solver ±6 cm di luar jangkauan: siku lurus terkunci selama menarik; sisa 5–6 cm berasal dari sini.
- Tangan voxel tanpa jari; kenop disentuh ujung/bawah blok tangan, muka telapak menghadap samping.
- Jongkoknya dalam.
- Pemeriksaan tembus: verteks tiap 3 frame; hanya daun, dinding, kardus; tabrakan badan sendiri tidak diperiksa.
- Hanya Ari dan pintu basement. Belum ada jalan menuju titik berdiri. Perangkat nyata belum diuji.
