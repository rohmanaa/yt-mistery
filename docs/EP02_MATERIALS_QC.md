# EP02 — Material dan keterbacaan gelap (Stage 02A §7–8)

Modul: `src/characters/shared/surfaces.js` (opt-in; Episode 01 tidak berubah).

```js
dress(actor.ch);                              // detail permukaan per bagian
setRim({ intensity: 1.4, from: rimFor(yaw) }); // cahaya belakang khusus karakter, diatur per shot
```

- Rambut, jaket, kemeja, celana, sepatu, sol: kekasaran, relief halus, dan ±7% terang-gelap. Warna dan geometri tetap.
- Cahaya belakang hanya mengenai karakter; lantai dan set tidak menjadi terang.

Beda luminans rata-rata di tepi (0–255), cahaya horor, Chromium SwiftShader:

| Sudut | Rambut sebelum → sesudah | Celana sebelum → sesudah |
|---|---|---|
| Depan | 0,6 → 6,8 | 4,5 → 10,7 |
| Serong | 1,1 → 2,1 | 4,4 → 7,1 |
| Dekat | 1,2 → 7,4 | 5,5 → 12,9 |

Gambar: `qc/ep02-materials/sebelum-sesudah.jpg`.

Status: **sebagian**. Kontras naik tetapi masih rendah; rambut dan celana Ayah masih samar, terutama di sudut serong.
Belum: dipakai di adegan EP02 (belum ada adegan berkarakter), ambient occlusion, keausan tepi, uji GPU asli.
