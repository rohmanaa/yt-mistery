# MASTER ASSET & SCENE MANIFEST
The Hotel That Never Ends · Episode 01 · Pustaka referensi v1.1 (27 Des 2026)

## Referensi yang berlaku (folder references/ di root repo)
| Kode | File | Menentukan |
|---|---|---|
| A | character-sheet-A.png | Ari, Lina, Petugas Hotel |
| B | character-sheet-B.png | Ari, Lina, Petugas Hotel, properti |
| E | rivermist-environment-blueprint.png | Arsitektur dan modul (Environment Master + Technical Blueprint) |
| S | episode-storyboard.png | Alur adegan, lift, properti, pintu 404, pintu akhir |

**Dikeluarkan:** konsep Grand Hotel / Aren / Raka, termasuk usulan file HTML per adegan dan model GLB.

## Keputusan untuk referensi yang berbeda (mohon dikonfirmasi)
1. Daftar ekspresi Sheet A dan B tidak sama: dipakai gabungannya.
2. Tinggi karakter: Sheet A/B 4×2×8, storyboard ±2×2×4, pintu blueprint tinggi 3 blok. Dipakai proporsi 8 satuan karakter = 2 blok dunia.
3. Celana Lina: master prompt "gelap", Sheet A/B jeans biru. Dipakai Sheet A/B.
4. Kedalaman hotel: denah 40 blok, tampak samping 32. Dipakai 32.

## Status
`Menunggu` = sudah dibuat, menunggu validasi visual Anda. `Sebagian` = ada perbedaan yang sudah diketahui.
Belum ada aset berstatus `Lolos`.

## Karakter
| ID | Aset | Ref | Isi | Status |
|---|---|---|---|---|
| CH-01 | Ari | A, B | jaket biru, kaus putih, ransel, senter, sepatu biru-putih | Menunggu |
| CH-02 | Lina | A, B | jaket merah lengan putih, tas selempang, buku catatan, pena | Menunggu |
| CH-03 | Petugas Hotel | A, B | seragam merah marun, detail emas, topi | Menunggu |

**Detail V2 (src/characters/shared/details.js):** rambut berlapis, mata beriris, 9 bentuk mulut, alis bertekuk, detail pakaian, sepatu, dan perlengkapan. Ukuran pivot dan tinggi badan tetap (selisih kotak pembatas ±1% dari tambalan detail permukaan). Lina memegang pena biru sesuai Sheet.

## Ekspresi (pilih di menu pratinjau)
| Karakter | Ekspresi | Status |
|---|---|---|
| Ari | netral, penasaran, kaget, serius, berpikir, yakin, takut, bingung | Menunggu |
| Lina | netral, berpikir, khawatir, yakin, waspada, kaget, tersenyum | Menunggu |
| Petugas | netral, ramah, menyelidik, misterius, senyum tipis, menatap, bingung, tenang | Menunggu |

**Polish akhir karakter (V3):** lapisan rambut, detail mata/alis/mulut, Yakin dan Tenang terpejam, hoodie dan gesper Ari, tas Lina diturunkan agar terlihat, emblem dan pita emas topi, insignia dan epaulet. Ukuran dasar, pivot, dan lingkungan tidak berubah.

**Expression System V3 (src/characters/shared/FacialExpression.js):** alis, kelopak, arah mata, mulut, pose kepala, dan bahasa tubuh diinterpolasi; kedip dan lirikan saat diam. API: setExpression, transitionExpression, setEyeDirection, setEyebrows, setMouth, setHeadPose. Lembar pembanding: renders/expressions-v3.png.

**Hair V4 (src/characters/shared/hair.js):** rambut voxel berlapis dengan volume di atas, belakang, samping, dan poni. Render: renders/hair-v4.png.

**Rambut Lina dirampingkan:** satu lapis tipis di mahkota, belakang, dan samping; panjang sebahu dan poni tetap.

## Anatomi V5 (src/characters/<nama>/<nama>.anatomy.js)
Setiap karakter membangun tubuhnya dari profil sendiri. Tinggi diukur dari geometri (termasuk rambut dan topi).

| | Ari | Lina | Petugas Hotel |
|---|---|---|---|
| Tinggi terukur (satuan karakter) | 8,05 (target 8) | 7,09 (target 7) | 9,01 (target 9) |
| Ukuran mata relatif kepala | sedang-besar | besar | kecil |
| Bentuk wajah | sedikit panjang | kecil | lebar |
| Hidung / mulut / rahang | sedang / sedang / sedang | kecil / sedikit kecil / sempit | sedikit besar / tipis / tegas |

Semua bagian tetap balok voxel. Metrik rig (panjang tulang, pinggul, bahu, leher) dihitung per karakter dari profil.

**Catatan terbuka:**
- Pintu: Lina harus berdiri sedikit lebih dekat ke gagang karena tangannya lebih pendek dan bahunya lebih rendah. Penyesuaian jarak berdiri (BLEND 0,45) dipilih agar celah tangan dan tembusan tubuh sama-sama lolos tes. Perlu dicek visual.
- Lonjakan sudut sendi per frame saat gemetar dan berbelok sekitar 25–50% lebih tinggi pada Lina dibanding Ari; ambang tes dinormalisasi terhadap tinggi pinggul. Perlu dicek visual.
- Panjang lengan dan ukuran tangan/kaki: lengan Lina disesuaikan (0,9); tangan dan kaki belum punya parameter terpisah.
- Penyesuaian ke Sheet A/B: rambut rapi dan lebih rendah, kepala diperkecil, torso dan kaki dipanjangkan, rahang jadi lapisan bawah kepala. Render: renders/v5-perbandingan.png dan v5-wajah.png (perender geometri sederhana, bukan Three.js). Status: Menunggu validasi.

## Lingkungan
| ID | Lokasi | Ref | Status |
|---|---|---|---|
| EN-01 | Eksterior Rivermist (64×24×32) | E | Sebagian: tekstur batu, bingkai jendela, dan pepohonan lebih sederhana |
| EN-02 | Lobi / resepsionis | E, S | Sebagian: tata ruang tidak mengikuti denah 64×40 secara persis |
| EN-03 | Lorong modular 301–320 | E, S | Menunggu |
| EN-04 | Kamar 307 (8×8) | E, S | Menunggu |
| EN-05 | Ruang lift | S | Menunggu |
| EN-06 | Basement | E, S | Menunggu |
| EN-07 | Rooftop | E, S | Menunggu |
| EN-08 | Lorong merah, pintu 404 | S | Menunggu |
| EN-09 | Pintu bercahaya (ending) | S | Menunggu |

Interior adalah set terpisah, bukan satu bangunan yang tersambung.

## Properti (lokasi "Properti" untuk memeriksa)
| ID | Properti | Ref | Penting untuk cerita | Status |
|---|---|---|---|---|
| PR-01 | Senter | A, B | ya | Menunggu |
| PR-02 | Ransel | A, B | | Menunggu |
| PR-03 | Tas selempang | A | | Menunggu (di Lina) |
| PR-04 | Buku catatan dan pena | A, B | ya | Menunggu |
| PR-05 | Kunci 307 | A, B, E | ya | Menunggu |
| PR-06 | Kartu akses | B, S | ya | Menunggu |
| PR-07 | Buku 307 | A | ya | Menunggu |
| PR-08 | Bel resepsionis | A | | Menunggu |
| PR-09 | Koper | E, S | | Menunggu |
| PR-10 | Troli hotel | S | | Menunggu |
| PR-11 | Tempat tidur, kursi, meja, nakas | E, S | | Menunggu |
| PR-12 | Lampu meja, tanaman | E, S | | Menunggu |
| PR-13 | Jam dinding tua, papan nomor | E | ya | Menunggu |
| PR-14 | Pintu 404 | S | ya | Menunggu |
| PR-15 | Pintu bercahaya | S | ya | Menunggu |

## Adegan (dari storyboard, belum diproduksi)
| Adegan | Waktu | Lokasi | Aset utama | Aksi |
|---|---|---|---|---|
| SC-01 Kedatangan | 0:00–1:00 | EN-01 | Ari, senter, ransel | jalan, angkat senter |
| SC-02 Eksplorasi lobi | 1:00–2:30 | EN-02, EN-05 | Ari, Lina, Petugas, bel, buku 307 | melihat sekitar, mencatat |
| SC-03 Lorong berulang | 2:30–5:00 | EN-03 | Ari, Lina, kunci 307 | jalan, menoleh, menunjuk |
| SC-04 Rahasia hotel | 5:00–7:30 | EN-04, EN-06, EN-08 | pintu 404, kartu akses | buka pintu, kaget |
| SC-05 Ending / twist | 7:30–10:00 | EN-09, EN-07 (opsional) | pintu bercahaya, siluet Ari | jalan pelan, diam |

Penempatan Lina, Petugas, dan properti per adegan adalah usulan; storyboard tidak merincinya.

## Gerbang produksi
Produksi adegan final dimulai hanya setelah semua baris CH, EN, PR, dan ekspresi berstatus `Lolos`.

**Animation Overhaul V4 (src/characters/shared/):** 16 state dengan prioritas dan transisi, penanaman kaki (IK), lari dengan percepatan, kaget 4 fase, gemetar 3 tingkat, gerak sekunder ransel/tas. Tes: `npm test`. Status: Menunggu.

**Interaksi V4:** buka/tutup pintu (dorong/tarik, tangan mengunci ke gagang), ambil benda, senter mengikuti sasaran; lokasi "Uji animasi".
