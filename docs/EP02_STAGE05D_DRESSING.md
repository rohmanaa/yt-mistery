# EP02 Stage 05D — Environment Dressing & World Polish (Desa Sukamukti)

Commit awal: `489d704` (374/374 test lulus). Sesudah: 384/384 lulus.

## Isi
Kode di `src/episodes/episode-02-village/environment/dressing/`:

| Berkas | Isi |
|---|---|
| `props.js` | Pustaka prop. Baru (14): kardus, keranjang, gerobakDorong, papanArah, papanInfo, kotakSurat, jerami, alatTani, tempatSampah, krat, gentong, bakTanaman, tikar, sapu. Dipakai ulang: peti, tong, karung, kayu, jemuran, pot, bangku, meja, kursi, ember, sandal, batu, tunggul, semak, bunga, pisang. |
| `areas.js` | Rencana per area: halaman 7 rumah, rumah Ari, warung (depan/samping/belakang), pusat desa, jalan, pos ronda, sawah dan kebun, lumbung, balai/mushola/sumur, sungai, hutan. |
| `placement.js` | Aturan: tidak menembus benda lama atau prop lain, tidak di jalan/sungai/bangunan, tidak menutup pintu, jendela depan rumah Ari, titik karakter, atau kamera pratinjau (>2% layar di latar depan); halaman belakang rumah Ari tetap kosong (jejak kaki). |
| `index.js` | Prop digabung ke mesh material yang sudah ada. Detail kecil (rumput, kerikil, daun, bunga, ilalang, pakis, akar) dalam 2 InstancedMesh. |

`createVillage(state, { dressing: false })` memberi desa sebelum 05D. Versi rusak tidak didressing.

## Angka (SwiftShader, bukan FPS perangkat)
| | Sebelum | Sesudah |
|---|---|---|
| Mesh desa | 80 | 86 |
| Segitiga geometri | 328.524 | ±456.000 |
| Draw call isometrik (termasuk pass bayangan) | 214 | 240 |

Anggaran 05C (≤80 mesh, ≤360 ribu segitiga) kini diuji pada desa tanpa dressing; 05D punya anggaran sendiri: ≤90 mesh, ≤480 ribu segitiga.

## Preview
`qc/ep02-stage05d/` (sesudah) dan `qc/ep02-stage05d/sebelum/`. Render ulang: `CHROMIUM=... node qc/ep02-stage05d/render.mjs`.

## Belum / catatan
- FPS perangkat nyata belum diukur. Tidak ada LOD; 2 InstancedMesh tidak dibagi per wilayah, jadi tidak ter-culling per area.
- Sekitar 45 usulan posisi ditolak aturan penempatan dan tidak dipasang (tercatat di `group.userData.dressing.skipped`).
- Perubahan paling terasa dari dekat; pada tampilan seluruh desa bedanya kecil.
- Gambar referensi jauh lebih padat bunga, lentera gantung, dan suasana hangat. Lampu dan bangunan tidak diubah (di luar scope).
- Temuan stage sebelumnya (tidak diubah): anggaran mesh 05C sudah penuh (80/80).
- Penilaian visual pemilik belum ada.
