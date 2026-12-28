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

## Belum diverifikasi
- GIF belum ditonton pada kecepatan normal; suara belum didengar; mode kualitas rendah dan HP belum diuji.
- Tangan Ari di depan wajah saat dialog "Mungkin tirai" (pose lama) masih ada.

## Belum dikerjakan
EV-02 kunci dan debu; EV-05→06→07; EV-07→08; cek EV-08→09; playback penuh.
