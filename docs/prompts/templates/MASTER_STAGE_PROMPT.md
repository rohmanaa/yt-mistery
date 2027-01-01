# Template: Prompt Tahap

Acuan: [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md) · [15 Teknik Gerak Manusia](../animation/NATURAL_HUMAN_MOTION_15_TECHNIQUES.md)

```text
EP[NN] STAGE [XX] — [NAMA TAHAP]

MANDATORY REFERENCES:
- docs/prompts/MASTER_PRODUCTION_STANDARD.md
- docs/prompts/animation/NATURAL_HUMAN_MOTION_15_TECHNIQUES.md
- [standar visual/audio/environment yang relevan]
- [dokumen episode yang relevan]

1. AUDIT ARSITEKTUR YANG ADA
   git fetch, baca git log dan AGENTS.md; baca sumber terkait. Jangan ulang yang sudah selesai.
2. CAKUPAN
   Termasuk: [...]   Tidak termasuk: [...]
3. STANDAR RELEVAN
   [standar dan butir yang berlaku]
4. IMPLEMENTASI
   Perluas modul yang ada; opt-in; API publik tetap.
5. TEST OTOMATIS
   npm test + test baru untuk kriteria terima.
6. PRATINJAU BROWSER
   [halaman], tanpa error konsol.
7. QC VISUAL
   depan, samping, 3/4; video kontinu bila ada gerak.
8. REGRESI
   EP01 dan tahap sebelumnya.
9. DOKUMENTASI
   dokumen tahap; yang belum selesai ditulis jujur.
10. VERIFIKASI GIT
    commit, push origin/main, cocokkan hash lokal dan remote.
    Jangan git init, remote baru, force push, reset perubahan pengguna, hapus V5 stash.
```
