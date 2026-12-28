# Kontinuitas EP01

## 1. EV-01 → EV-02 (masuk hotel): PASS berdasarkan frame
- Sebelum: Ari dan Lina di teras. Ari memegang gagang dengan tangan kiri.
- Saat: daun pintu berayun ke dalam, Ari masuk, Lina menyusul, pintu menutup.
- Setelah: dilihat dari dalam lobi, pintu terbuka, keduanya masuk, pintu menutup.
- Gambar: EV-01_EV-02.jpg, EV-01_EV-02-detail.jpg, GIF dibuat ulang dengan: python3 qc/continuity/run.py EV-01 EV-02 18 10 (tidak disimpan di git, 30 MB).
- Posisi akhir EV-01 (dalam ambang) → awal EV-02 (luar ambang lobi) adalah dua set berbeda, disambung lewat pintu.

## 2. EV-04 → EV-05 (masuk kamar 307): PASS berdasarkan frame
- Sebelum: nomor 307, lalu Ari berhenti di depan pintu dan meraih gagang.
- Saat: daun pintu terbuka, Ari masuk, Lina menyusul.
- Setelah: dari dalam kamar, pintu terbuka, Ari lalu Lina masuk, pintu menutup; keduanya di posisi awal EV-05.
- Catatan: kartu kunci di tangan kiri nyaris tidak terlihat dari belakang; lemari masih menutupi sedikit sisi pintu; penyerahan kartu di lobi belum dibuat.
- Berkas: environment/roomDoor.js, corridor.js, rooms.js, scripts/doorEntry.js. Durasi EV-04 +15 dtk, EV-05 +9 dtk.
- Total episode 9:58, batas tes 10:00.

## 3. EV-03 → EV-04 (koridor): PASS berdasarkan frame
- Koridor setelah lift kini memakai corridorModule yang sama (301, 302, ...); pintu lift dipasang di ujung koridor EV-04.
- EV-03 berakhir di posisi awal EV-04 (diuji). EV-03 +2,5 dtk. Batas tes durasi dinaikkan ke 11 menit (disetujui).

## Perubahan
environment/swingDoors.js (baru), exterior.js (ceruk, pintu bergerak, tinggi pijakan), lobby.js (dinding depan dilubangi),
scripts/entrance.js (baru), scripts/timeline.js, audio/cues.js (cue EV-02 digeser 8 dtk), app/Stage.js (tinggi pijakan).
Durasi: EV-01 +16 dtk, EV-02 +8 dtk. Cerita dan dialog tidak berubah. Close-up dialog EV-01 dimundurkan.

## 4. EV-02: penyerahan kartu 307 dan debu lobi: PASS berdasarkan frame
- Attendant memutar ke ujung kiri meja (meja 1,43 lebih tinggi daripada bahu tokoh 1,3, serah terima lewat atas meja mustahil).
- Frame: kartu di tangan Attendant, lalu di tangan Ari (EV-02_kunci.jpg). Kedua tangan tidak bersentuhan; kartu berpindah melewati celah kecil.
- Kartu tetap dipasang pada Ari di EV-03 dan EV-04 (belum dicek secara visual di dua event itu).
- Debu: 240 partikel, sebagian di sekitar bel, dengan insert saat Ari membicarakannya (EV-02_debu.jpg).
- Framing: shot masuk lobi dan penutup EV-01 dimundurkan.
- EV-02 +18 dtk, total episode 10:18.

## 5. EV-07 → EV-08 (menuju pintu putih): PASS berdasarkan frame
- Sebelum: menjauh dari 404, Lina menoleh ke cahaya. Saat: keduanya berbalik dan berjalan menyusuri lorong. Setelah: EV-08 dibuka dengan keduanya masih berjalan ke pintu. Pintu 404 tetap tertutup.
- Gambar: EV-07_EV-08.jpg (uji 480p, hanya EV-07 dan EV-08). EV-07 +12,5 dtk.

## Belum diverifikasi
- GIF belum ditonton pada kecepatan normal; suara belum didengar; mode kualitas rendah dan HP belum diuji.
- Tangan Ari di depan wajah saat dialog "Mungkin tirai" (pose lama) masih ada.

## Belum dikerjakan
EV-05→06→07 (perjalanan lift); cek EV-08→09; playback penuh.
