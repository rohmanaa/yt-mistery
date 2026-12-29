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
