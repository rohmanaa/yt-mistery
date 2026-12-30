# Penyuntingan shot EP01

Alat: `python3 tools/cut-sheet.py <folder> EV-05 EV-06` (frame sebelum dan sesudah tiap cut dari aplikasi asli).
Potongan dan pemajuan cut: `scripts/finalCut.js` (diterapkan paling akhir).

## Sudah dikerjakan: EV-05 → EV-06

| Butir | Sebelum | Sesudah |
|---|---|---|
| Keluar 307 | ±3 dtk pintu kosong; Ari menembus lemari; EV-06 memutar keluarnya lagi | berjalan lewat lorong kamar, cut ke pintu, keduanya keluar, pintu menutup; EV-06 mulai di koridor |
| Posisi sebelum/sesudah cut | keluar di kamar lalu muncul lagi di ambang 307 | lewat ambang lalu sudah berjalan menuju lift |
| Pintu | menutup dua kali di layar | menutup sekali (EV-05) |
| Menuju lift | tokoh memenuhi lensa sebelum cut | cut ke pintu lift 1,2 dtk lebih awal |
| Audio | bunyi pintu 307 diulang | sekali; dialog tidak berubah |

Bukti: `qc/editing/EV05-keluar-307.jpg`, `qc/editing/EV05-EV06-sesudah.jpg`.
EV-05 +2,6 dtk, EV-06 −5,4 dtk.

## Belum dikerjakan
- **Lift:** ada tiga kabin berbeda (`story.js` `buildLift` lebar 5,4; `corridor.js` lebar 3; `liftCab.js` lebar 3,4). Perlu satu kabin bersama dan blocking EV-03 disusun ulang.
- Audit cut EV-01 → EV-05 dan EV-06 → EV-09 (frame EV-03 dan EV-07 baru direkam, belum disunting).
- Tabel transisi lain, J-cut/L-cut, dan putar penuh dengan suara.

## Pass editing seluruh episode (2026-12-30)

Dasar: lembar frame sebelum/sesudah tiap cut (`tools/cut-sheet.py`). Belum ada playback penuh; gerak dan audio di sambungan belum dinilai.

### Perubahan

| Shot | Masalah | Koreksi |
|---|---|---|
| EV-01 38,4 dtk | shot Lina hanya 0,4 dtk (kilatan) | cut dihapus |
| EV-02 awal | lobi kosong terlalu lama | wide maju 2 dtk, jeda 1,7 dtk dipotong |
| EV-02 serah-terima kartu | kepala Ari menutupi tangan | sudut insert diganti dari samping |
| EV-07 awal | indikator "4" tampil lagi setelah akhir EV-06 | 2,4 dtk dipotong, mulai saat pintu lift membuka |

### Audit sambungan antar-adegan

| Sambungan | Akhir → awal | Posisi/pintu | Temuan | Koreksi |
|---|---|---|---|---|
| 01→02 | di selasar menuju lobi → sama | cocok | tidak terlihat dari frame | — |
| 02→03 | di meja → berjalan ke lift | cocok | belum ada masalah jelas | — |
| 03→04 | indikator 3 → pintu lift lantai 3 membuka | cocok | pintu tertutup sebentar di awal | dibiarkan |
| 04→05 | Ari di pintu 307 → masuk | cocok | — | — |
| 05→06 | pintu 307 → lorong | sudah diperbaiki sebelumnya | — | — |
| 06→07 | indikator 4 → indikator 4 | — | aksi terulang | dipotong |
| 07→08 | di lorong menuju pintu putih | cocok | — | — |
| 08→09 | tangga → atap | kilatan putih | belum dinilai dengan playback | — |

"Audio continuity" tidak diisi: audio belum didengarkan.

### Masih terbuka

- Panel basement (EV-06) masih terlalu gelap.
- Beberapa close-up masih didominasi kepala/punggung (tombol lift EV-03, meja EV-02 62–69 dtk).

## Perbaikan panel basement dan close-up (2026-12-30)

| Shot | Masalah | Koreksi |
|---|---|---|
| EV-06 panel | Close-up hanya sebentar, sakelar gelap | Potongan ke Lina pada 59.5 dibuang sehingga panel bertahan selama dua baris dialog; ditambah lampu kecil di atas panel |
| EV-02 meja | Kamera dari atas kepala Ari | Sudut baru memperlihatkan wajah Ari dan meja |
| EV-03 lift (31 dtk) | Tombol tertutup | Sudut dinaikkan; tombol terlihat, kepala Ari masih mendominasi |

Belum beres: insert tekan tombol EV-03 (9–11 dtk) masih didominasi kepala. Diperiksa lewat frame diam, bukan playback penuh.

## Tindak lanjut audit dead air V2 (`scripts/pacingV2.js`)

- Shot kilatan (kurang dari 0,35 dtk) dibuang otomatis; dijaga `tests/scenes/pacingV2.test.mjs`.
- EV-02: jalan petugas memutari meja dilompati 3,2 dtk.
- EV-05: "Jangan sentuh pintu" di wajah Lina; denah muncul sebelum "404" (shot Ari sebelumnya masuk ke lemari); denah basement dipendekkan 2,2 dtk.
- EV-06: menunggu lift dan keluar di B1 dipendekkan 4,4 dtk.
- EV-07: punggung Ari 13,5 dtk dipecah dengan reaksi Lina dan sudut depan Ari; 2,6 dtk hening dipangkas.
- Durasi cerita: 635,9 menjadi 623,5 dtk. Diperiksa dari frame di sekitar cut, belum dari playback.

## Akting dan aksi tangan

- Pose "berpikir": tangan di bawah dagu, turun ke dada saat tokoh bicara, sehingga mulut terlihat.
- Sisipan dekat: brosur (EV-02), tombol panggil dan tombol lantai (EV-03, Ari tidak lagi disembunyikan), kartu di gagang 307 (EV-04), gagang 404 (EV-07, sebelumnya tertutup shot Lina).
- Durasi dan dialog tidak berubah. Diperiksa dari frame, belum dari playback.
