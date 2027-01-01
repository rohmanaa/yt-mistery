# Template: Audit Teknis

Acuan: [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md) · [15 Teknik Gerak Manusia](../animation/NATURAL_HUMAN_MOTION_15_TECHNIQUES.md)

**Default: audit saja.** Implementasi hanya bila ditulis eksplisit "IMPLEMENTASI DIIZINKAN".

```text
[EPISODE] — AUDIT [TOPIK] — AUDIT ONLY

MANDATORY REFERENCES:
- docs/prompts/MASTER_PRODUCTION_STANDARD.md
- docs/prompts/animation/NATURAL_HUMAN_MOTION_15_TECHNIQUES.md
- [standar visual/audio/environment yang relevan]
- [dokumen episode yang relevan]

SCOPE LOCK: jangan ubah kode sumber atau parameter; jangan commit atau push
(kecuali laporan diminta di-commit). Jangan menyentuh pekerjaan sesi lain.

1. Arsitektur: lapisan, pemilik sendi/objek, urutan update, ketergantungan.
2. Matriks kemampuan: VERIFIED / PARTIAL / NOT FOUND / NOT VERIFIED.
   Untuk tiap baris: sumber, yang benar-benar ada, bukti runtime, test, yang kurang,
   saran, ketergantungan, kerumitan.
   Nama fungsi atau kelas bukan bukti.
3. Performa: CPU per frame, alokasi, stabilitas, perkiraan di ponsel (tandai perkiraan).
4. Risiko kompatibilitas dan regresi.
5. Rencana bertahap dan langkah pertama paling aman.
6. Kesimpulan: siap atau belum untuk implementasi.
```
