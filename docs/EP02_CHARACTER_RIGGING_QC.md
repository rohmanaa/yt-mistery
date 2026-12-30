# EP02 — QC Rig, Animasi, dan Interaksi

Rig: `shared/CharacterRig.js` dan `AnimationController` yang sudah ada. Tidak ada sistem animasi baru.

## Hasil ukur (setiap aksi diputar 4 detik)
| Karakter | Aksi | Sol terendah | Dagu masuk torso maks | NaN | Mesh | Segitiga |
| --- | --- | --- | --- | --- | --- | --- |
| Ari | 18 | -0.074 | 0.026 | tidak | 129 | 4776 |
| Lina | 21 | -0.069 | 0.000 | tidak | 133 | 5052 |
| Ayah | 19 | -0.085 | 0.000 | tidak | 126 | 4104 |
| Ibu | 19 | -0.071 | 0.000 | tidak | 111 | 3840 |

Satuan dunia; negatif pada sol = di bawah lantai.

## Lolos tes otomatis
- Buka dan tutup pintu (tangan menempel, lengan tidak tembus daun pintu): Ari, Ayah, Ibu, Lina, Petugas.
- Ambil dan pegang benda; arah senter: lima karakter yang sama.
- Rambut Ayah dan Ibu: setiap balok tersambung ke kepala.
- Skala keluarga dan kaki menapak saat diam.

## Diperiksa lewat gambar
Netral, diam, jalan, lari, putar, toleh kiri/kanan, dongak, tunduk, kaget, takut, duduk.

## Belum ada / sisa cacat
1. **Lari:** ujung sepatu turun 7–9 cm di bawah lantai pada keempat karakter. Berasal dari lokomosi bersama (juga dipakai Episode 01); belum diubah.
2. **Dagu Ari** masuk torso sampai 2,6 cm pada aksi takut, gemetar, dan berpikir.
3. **Duduk** hanya pose uji sendi di halaman QC; belum ada aksi duduk di sistem animasi.
4. **Gerak melindungi** (merangkul/menghadang) belum ada.
5. **Koper, kardus, pintu mobil, tirai, jendela, foto** belum diuji dengan propnya; yang sudah diuji: pintu ayun, benda kecil, senter.
6. **Gambar PBR:** material memakai `MeshStandardMaterial` warna polos, tanpa peta tekstur. Di cahaya horor, rambut dan celana gelap menyatu dengan latar; adegan gelap perlu lampu tepi.
7. Belum dilihat di GPU asli; render QC memakai perangkat lunak (SwiftShader).
