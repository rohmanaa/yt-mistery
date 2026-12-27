# Stage 12 — Rencana Implementasi (dasar: qc/stage-11/RECONSTRUCTION-REPORT.md + keputusan final)

Basis: origin/main 98b7c9d, 94 tes lulus. Stash V5 tidak ada di salinan ini dan tidak disentuh.

## Temuan pra-implementasi (preflight/)
- Lip-sync: di semua 81 baris dialog bentuk mulut berubah (data). Tetapi banyak baris diucapkan saat mulut tidak terlihat kamera (ukuran raycast; EV-01 5 dari 7, EV-08 5 dari 6). Sampel visual membenarkan: tokoh membelakangi kamera atau terlalu jauh.
- Petugas tidak akan lip-sync: SensePanel mencocokkan label huruf kecil ("petugas") dengan id aktor ("attendant").
- Harness QC stage-09 tidak memanggil speak(), jadi gambar dan GIF darinya tidak memperlihatkan lip-sync.
- Leher Lina: dari depan dagu masih menempel kerah dan kepala hampir selebar bahu. BELUM LOLOS.
- EV-01 ~43 dtk: tangan Ari menutupi wajahnya; petugas tampil di pintu eksterior.

## Urutan dan dependensi
| Tahap | Isi | Bergantung | File utama |
|---|---|---|---|
| 12.1 | Id pembicara (termasuk Petugas), lip-sync di harness, tes per baris | - | ui/SensePanel.js, systems/StoryDirector.js, qc harness, tests |
| 12.2 | Proporsi leher/kepala Lina | - | characters/lina/lina.anatomy.js, tests/characters |
| 12.3 | Aset bersama: siluet tunggal, fasad 4 deret jendela, brosur 3 lantai, register resepsionis, buku tamu | - | environment/silhouette.js (baru), exterior.js, rooms.js, lobby.js, props/hotelProps.js |
| 12.4 | EV-01: siluet di jendela, petugas dihapus dari luar, masuk lewat pintu | 12.1-12.3 | scripts/timeline.js, expansion.js, exterior.js |
| 12.5 | EV-02: resepsionis, sapaan "Selamat malam, Mas Ari. Mbak Lina.", debu, denah, brosur | 12.1, 12.3 | expansion.js, lobby.js, attendant |
| 12.6 | EV-03: perjalanan lift | 12.5 | environment/story.js, expansion.js |
| 12.7 | EV-04: lorong, masuk 307 | 12.6 | hallwayWatcher.js, corridor.js |
| 12.8 | EV-05: buku tamu memuat Ari & Lina bertanggal besok, garis tangga | 12.3 | room307Lina.js, rooms.js |
| 12.9 | EV-06: basement tanpa petugas, motivasi naik ke 404 | 12.8 | expansion.js, rooms.js |
| 12.10 | EV-07: pintu tetap tertutup; cahaya putih, 3 ketukan, gagang, siluet di celah | 12.3 | story.js, expansion.js, AudioManager.js |
| 12.11 | EV-08: pintu putih ke tangga tersembunyi | 12.10 | story.js, expansion.js |
| 12.12 | EV-09: rooftop, fasad sayap, siluet yang sama dengan EV-01 | 12.3, 12.11 | rooms.js, expansion.js |
| 12.13 | Putar semua, durasi, audio, dokumen | semua | storyEvents.js, docs/production/*.md |

## Acuan naskah
docs/story/EP01-*.md (rekonstruksi, dialog, petunjuk, transisi, sinematik). Keputusan final mengalahkan dokumen: pintu 404 TETAP TERTUTUP (dokumen masih menyebut maksimal sedikit terbuka).

## Dua petunjuk nama
- Register resepsionis (EV-02): nama mereka, tinta masih basah. Artinya: ditunggu malam ini.
- Buku tamu 307 (EV-05): nama Ari dan Lina, bertanggal besok.

## Tambahan dari dokumen
- Kunci 307: diterima di EV-02, dipegang di EV-03, dipakai di EV-05.
- Denah lipat (3 lantai, satu 307) dipakai di EV-02, 03, 04, 08.
- EV-06: Ari menyalakan sakelar 404, indikator lift menerima lantai 4. EV-07: Ari menarik Lina.
- EV-09: "Mereka tidak baru datang, Ri. Mereka menunggu kita.", potong ke hitam, satu ketukan.

## Transisi (aksi dan motivasi)
01→02 membuka pintu utama · 02→03 membawa denah ke lift · 03→04 lift naik ke lantai 3 · 04→05 membuka 307 · 05→06 mengikuti garis tangga di denah · 06→07 sakelar 404 menuntun ke pintunya · 07→08 cahaya putih · 08→09 menaiki tangga tersembunyi.

## Anggaran durasi (dtk; sekarang 579)
EV-01 60 · EV-02 100 · EV-03 50 · EV-04 60 · EV-05 125 · EV-06 55 · EV-07 130 · EV-08 45 · EV-09 80 = 705 (11:45). Tes gagal bila > 720.

## QC tiap tahap (lolos semua sebelum lanjut)
1. npm test dan console bersih.
2. Tiap baris dialog: mulut pembicara terlihat >= 70% waktu, atau dicatat sebagai off-screen yang disengaja.
3. Petugas hanya terlihat di lobi (tes otomatis).
4. Transisi masuk/keluar punya aksi.
5. Frame sebelum/sesudah ditinjau; yang belum ditonton ditulis BELUM DIVERIFIKASI.
6. Commit terpisah, push, cocokkan hash dengan origin/main.

## Risiko
- Performa HP (siluet, fasad, debu): pakai geometri gabungan, uji mode hemat.
- Dialog baru menggeser cue, caption, tes: ubah per event.
- Mengubah leher menggeser posisi buku dan kamera close-up: karena itu 12.2 dikerjakan lebih dulu.
- Durasi mepet 12 menit.
- Belum ada voice-over, room tone, suara lift; lip-sync mengikuti teks, bukan audio.
