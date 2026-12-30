# EP01 — Laporan Editorial dan QC

Dasar: `docs/EP01_DEAD_AIR_AND_PACING_AUDIT.md`. Dua sesi mengerjakannya: `7164815` (P0 dan jump cut, `scripts/refine.js`) lalu `557a0f7` (perbaikan visual di bawah).

## Durasi

| | Sebelum | Sesudah |
|---|---|---|
| Total film | 712,1 dtk (11:52) | 661,9 dtk (11:02) |
| Sepuluh event | 686,1 dtk | 635,9 dtk |

Angka 104–144 dtk di audit adalah perkiraan, bukan target. Yang dipangkas hanya jeda tanpa dialog.

## Perubahan per event

| Event | Perubahan | Commit |
|---|---|---|
| EV-00 | Sisipan buku tamu 307 (nama ARI & LINA, 13 Maret) saat Lina menyebutnya | 557a0f7 |
| EV-01 | Tidak diubah pada putaran ini | — |
| EV-02 | P0-A: petugas baru terlihat sesudah "Halo?"; OTS petugas saat Lina menyebut diperhatikan | 7164815 |
| EV-03 | Sisipan sudut pandang Ari ke tombol (lobi dan kabin); Ari tidak digambar selama sisipan | 557a0f7 |
| EV-04 | Makhluk plafon digeser ke tepi kanan dan diredupkan; sorot senter menyapu saat "Aku senteri ujungnya" | 557a0f7 |
| EV-05 | Cut ke pintu kedua, denah, buku (7164815); engsel berkarat dibuat dan diperlihatkan 2,4 dtk (557a0f7) | keduanya |
| EV-06 | Panel dan kabel diperlihatkan saat dibicarakan; close-up berulang dipangkas | 7164815 |
| EV-07 | P0-B: Ari berjongkok dan mengintip (7164815); celah pintu dari batang putih menjadi garis tipis dengan pendar lantai (557a0f7) | keduanya |
| EV-07/08 | Pintu putih hanya renggang (28%) sampai benar-benar dibuka di EV-08 | 557a0f7 |
| EV-09 | Jeda diam dipangkas (7164815); garis tepi siluet diredam (557a0f7) | keduanya |

## Shot suspense yang dipertahankan

Jendela lantai tiga (EV-01), petugas diam (EV-02), sosok di belakang kabin (EV-03), Hallway Watcher (EV-04), dolly ke 404, celah pintu, mata Lina, cahaya pintu putih (EV-07), establishing atap, Ari menoleh, jendela menyala, jendela merah, siluet akhir (EV-09).

## Catatan per permintaan

- **Kertas di sekitar Door 404:** sudah diaudit di `docs/continuity/EP01-DOOR404-PROP-AUDIT.md`. Tidak ada petunjuk kertas baru.
- **Empat langkah:** petunjuk ini sudah diganti lebih dulu dengan telusur jari pada denah dinding (`docs/continuity/EP01-MAP-CLUE-FLOW.md`).
- **Buku tamu:** objek fisik dengan sampul, punggung, tebal halaman; dibuka dan dibalik tangan Ari.
- **Audio:** tidak ada aset atau dialog baru.

## Pengujian

`npm test`: 139/139 lulus.

## QC preview

Render seluruh film dari timeline terbaru: 640×360, 15 fps, 11:02, `npm run produce -- --scale 0.3333 --fps 15`. QC otomatis (`qc/editorial/QC-preview.md`): LOLOS semua, 9930/9930 bingkai, −16,8 LUFS, tanpa error browser.

Pemeriksaan visual: satu gambar tiap 1,5 detik dari file MP4. Ditemukan dan diperbaiki:

| Waktu | Masalah | Perbaikan |
|---|---|---|
| 0:06–0:09 | Layar hitam: meja dan buku sisipan terhapus saat penyuntingan kode celah pintu | Dipulihkan, ditambah tes |
| 0:10, 0:18, 10:54 | Panggung studio bawaan bocor di balik kartu disclaimer dan penutup | Kanvas disembunyikan pada kartu teks (`production/harness.js`) |
| 9:00 | Kepala Ari memenuhi shot celah pintu | Shot menjadi sudut pandang Ari |

Ketiganya sudah dicek ulang pada video hasil render ulang.

Masih terlihat dan belum diubah:
- 0:34–0:42: teras EV-01 satu framing sekitar 9 detik.
- 2:34–2:40: meja resepsionis dari atas, hampir tanpa gerak.

## Yang belum dan batasannya

- Audio **belum didengarkan**: Claude tidak bisa mendengar. Hanya pengukuran otomatis.
- Pemeriksaan gambar dilakukan dari frame sampel tiap 1,5 detik, bukan menonton bergerak; glitch yang lebih singkat bisa lolos. **Full playback oleh manusia belum dilakukan.**
- Render final 1920×1080 30 fps belum dibuat.
- Sisipan tombol menyembunyikan tubuh Ari sehingga tangannya tidak terlihat menekan; hanya tombol yang menyala.
