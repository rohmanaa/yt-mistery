# Cahaya volumetrik (EP01)

Sumber: `environment/lightShafts.js`. Teknik: kerucut aditif (bukan ray marching); tanpa lampu tambahan.

| Lokasi | Sumber | Kekuatan |
|---|---|---|
| Lobby | lampu gantung, lampu meja | 0,2 / 0,14; lampu gantung ikut berkedip |
| Koridor | tiga lampu plafon pertama, berselang | 0,055; ikut meredup lewat `light.hall` |
| Basement | tiga lampu industri | 0,085; lampu pertama ikut berkedip |

- Memudar di tepi, ke arah lantai, dan bila dekat lensa. Hanya pada kualitas tinggi.
- Kekuatan sengaja rendah: di koridor berkas menumpuk searah kamera dan bisa memudarkan sosok di ujung.

Belum: pintu putih, hujan exterior, pintu depan lobby. Cahaya tidak terhalang benda (keterbatasan teknik ini).
