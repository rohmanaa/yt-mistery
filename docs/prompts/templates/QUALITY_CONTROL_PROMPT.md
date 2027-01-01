# Template: Quality Control

Acuan: [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md) · [15 Teknik Gerak Manusia](../animation/NATURAL_HUMAN_MOTION_15_TECHNIQUES.md)

Hasil test otomatis **bukan** penilaian kualitas visual. Laporkan dua kolom terpisah.

```text
[EPISODE/STAGE] — QC

MANDATORY REFERENCES:
- docs/prompts/MASTER_PRODUCTION_STANDARD.md
- docs/prompts/animation/NATURAL_HUMAN_MOTION_15_TECHNIQUES.md
- [standar visual/audio/environment yang relevan]
- [dokumen episode yang relevan]

A. OTOMATIS: npm test (jumlah lulus/gagal/todo), pengukuran (geser kaki, galat kontak, tembus).
B. BROWSER: halaman diuji, error konsol.
C. VISUAL (dinilai mata): tangkapan layar dan video; depan, samping, 3/4, badan penuh, close-up.
D. PERFORMA: CPU, draw call, segitiga, FPS (sebut perangkat; bila tidak diukur, tulis belum).
E. REGRESI: episode dan tahap sebelumnya.
F. KESIMPULAN per kriteria: PASS / PARTIAL / FAIL / BELUM DIUJI, dengan bukti.
   Keseluruhan tidak boleh PASS bila ada yang belum diuji atau belum dinilai pemilik.
```
