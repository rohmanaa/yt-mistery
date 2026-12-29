# Hujan (EP01)

Sumber: `environment/rain.js` (exterior, rooftop, luar pintu lobi).

- Tetes: InstancedMesh; kecepatan, panjang, dan tebal bervariasi; miring searah angin `WIND`.
- Cipratan: riak bundar yang melebar lalu hilang (InstancedMesh kedua), hanya di daerah `splash.allow`.
- Atap: `shelter(x, z)` menghentikan tetes di atas teras.
- Tetes dalam 4 satuan dari lensa disembunyikan di shader.
- Posisi = fungsi waktu adegan, sehingga ulang dan seek sama.

| Kualitas | Tetes exterior | Riak exterior |
|---|---|---|
| Tinggi | 2200 | 700 |
| Hemat | 900 | 220 |

Belum ada: percikan butiran.

Tetesan tepi atap (`addEaveDrips`): di tepi atap teras depan.

Hujan di kaca (`addGlassRain`): butiran diam dan tetesan meluncur di jendela Kamar 307 dan lobi.
