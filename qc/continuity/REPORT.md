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

## 6. Pintu 404 dari depan: PASS berdasarkan frame
- Tambahan shot akhir EV-07: Ari dan Lina berjalan mendekati kamera, pintu 404 tertinggal di belakang dan tetap tertutup. Durasi tidak bertambah.

## 7. EV-05 → EV-06 → EV-07 (perjalanan lift): PASS berdasarkan frame
- EV-05 +8 dtk: keduanya keluar kamar 307, pintu menutup. Adegan gelap, tetapi terbaca.
- EV-06: lorong lantai 3, tekan tombol, masuk lift, indikator 3-2-1-B1, keluar ke basement. Setelah panel: kembali ke lift, indikator 4. Kartu teks DENAH dan INDIKATOR LIFT dihapus.
- EV-07 +13 dtk: indikator 3 ke 4, pintu terbuka di lorong merah, berjalan ke pintu 404.
- Potongan waktu: satu lompatan di lorong lantai 3 (kamar 307 ke dekat lift) disembunyikan dengan pergantian kamera.
- Gambar: EV-05_EV-06.jpg, EV-06_EV-07.jpg. Berkas: environment/liftCab.js, scripts/liftTrips.js.
- Total episode 11:29. Batas tes dinaikkan dari 11 ke 12 menit (perlu persetujuan).

## 8. EV-08 → EV-09
- Tidak diubah. Frame sebelum dan sesudah wajar; kilatan putih (lapisan halaman) dan audionya tidak tertangkap oleh uji frame.

## Playback penuh
- Sampel frame tiap 5-8 detik, EV-00 sampai EV-09 (112 frame): tidak ada frame hitam. Ini bukan tontonan video pada kecepatan normal.

## Belum diverifikasi
- Video kecepatan normal belum ditonton, suara belum didengar, mode kualitas rendah dan HP belum diuji.
- EV-01 sekitar detik 23-26: framing dekat memotong kepala Ari dan kepala Lina miring (sudah ada sebelumnya).
- Tangan Ari di depan wajah saat dialog "Mungkin tirai" (pose lama).
- Kartu 307 di EV-03 dan EV-04 belum dicek dekat.

## 9. Perbaikan EV-01 → EV-02 (ambang pintu)
- Masalah: dari luar, pintu terbuka ke bidang polos; dari dalam lobi, di balik pintu hanya gelap.
- Sekarang: dari luar terlihat lobi (karpet, meja, papan RESEPSIONIS); dari lobi terlihat teras malam dan hujan. Dinding depan lobi diberi jendela, lampu, dan lis.
- PASS berdasarkan frame: EV-01_EV-02-pintu.jpg.
- Revisi: isi lobi di balik pintu depan diganti lorong masuk panjang (environment/entryHall.js, dipakai kedua set) dengan pintu dalam tertutup. Resepsionis baru terlihat setelah masuk lobi. PASS berdasarkan frame.

## EV-03 → EV-04 (menggantikan bagian sebelumnya): PASS berdasarkan frame
- EV-03 berakhir di indikator 3; pintu lift terbuka di awal EV-04, pada geometri koridor itu sendiri (tanpa muat ulang saat berjalan).
- Ari dan Lina berjalan 1,3 satuan/dtk tanpa berhenti dari kabin sampai dekat lukisan (diuji).
- Lukisan yang sama (diperjelas) dilewati di z=-3, lalu terlihat lagi di z=-19 saat dialog. Ceiling Crawler terlihat di plafon di belakang mereka.
- Belum: diputar pada kecepatan normal dengan audio; langkah kaki dan ambience belum diperiksa telinga.
- Belum: penyerahan kartu dan debu (cabang lokal wip/ev02-kartu), EV-07→08, EV-08→09, full playback.
