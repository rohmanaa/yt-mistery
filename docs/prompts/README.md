# docs/prompts — Sumber Acuan Tunggal Prompt

Pusat standar dan prompt untuk Cinematic Voxel Mystery.

## Mulai dari sini
1. Baca [AGENTS.md](../../AGENTS.md) (pekerjaan berjalan).
2. Baca [Master Production Standard](MASTER_PRODUCTION_STANDARD.md).
3. Untuk animasi karakter, baca [15 Teknik Gerak Manusia](animation/NATURAL_HUMAN_MOTION_15_TECHNIQUES.md).
4. Buka standar yang relevan dan dokumen episodenya.
5. Pakai template yang sesuai.

## Susunan
| Folder | Isi |
|---|---|
| akar | Master standard dan indeks ini |
| `animation/` | gerak, badan, interaksi, wajah, ragdoll |
| `visual/` | voxel, cahaya, material, kamera, VFX |
| `audio/` | audio sinematik |
| `environment/` | kontinuitas dunia |
| `templates/` | kerangka prompt |
| `episodes/` | prompt dan penunjuk dokumen per episode |

## Hubungan dengan dokumen lain
- `docs/prompts/` = standar dan prompt.
- [docs/master-promopt(important)/](../master-promopt%28important%29/00-INDEX-AND-USAGE.md) = paket prompt induk sebelumnya (berorientasi EP01). **Tetap disimpan**; standar di sini merujuknya, tidak menggantikan atau menyalinnya.
- `docs/` lainnya = laporan tahap, QC, dan spesifikasi. Itu bukti implementasi, bukan standar.

## Cara Claude memakai standar
- Standar dibaca dari berkas, bukan diingat.
- Urutan bila bertentangan: permintaan pemilik terbaru → Master → standar rinci → dokumen episode → prompt induk lama. Laporkan pertentangan yang ditemukan.
- Tiga kategori selalu dipisah: **sudah ada**, **standar wajib**, **disarankan (belum ada)**.
- Tidak boleh mengklaim implementasi tanpa bukti (sumber, runtime, test).

## Cara prompt episode merujuk standar
Setiap prompt memuat:
```text
MANDATORY REFERENCES:
- docs/prompts/MASTER_PRODUCTION_STANDARD.md
- docs/prompts/animation/NATURAL_HUMAN_MOTION_15_TECHNIQUES.md
- [standar visual/audio/environment yang relevan]
- [dokumen episode yang relevan]
```
Isi prompt hanya kebutuhan khusus episode.

## Alur prompt baru
1. Cek apakah standarnya sudah ada.
2. Rujuk standar global wajib.
3. Tulis hanya kebutuhan khusus.
4. Simpan prompt yang disetujui di `episodes/EP[NN]/` (atau folder standar).
5. Perbarui indeks ini.
6. Selaraskan dengan arsitektur sebenarnya.
7. Jangan klaim selesai tanpa bukti.

## Menambah standar
Buat berkas `NAMA_STANDARD.md` di folder yang sesuai dengan bagian: Tujuan, Sudah ada, Persyaratan teknis, Persyaratan visual, Pertimbangan implementasi, Disarankan untuk masa depan, Validasi, Kegagalan umum, Acuan terkait. Tambahkan ke indeks dan, bila wajib, ke Master. Pastikan tidak menduplikasi standar lain.

## Pembaruan dan versi
- Versi dilacak lewat git; tidak membuat salinan `_v2`.
- Perubahan standar ditulis di tabel riwayat di bawah.
- Status implementasi diperbarui hanya setelah ada bukti, dengan tanggal dan commit.

| Versi | Tanggal | Isi |
|---|---|---|
| 1.0 | 2027-01-01 | Susunan awal; status implementasi per commit 14006ec |

## Indeks
### Induk
- [Master Production Standard](MASTER_PRODUCTION_STANDARD.md)
### Animasi
- [15 Teknik Gerak Manusia](animation/NATURAL_HUMAN_MOTION_15_TECHNIQUES.md)
- [Locomotion](animation/LOCOMOTION_STANDARD.md)
- [Body Mechanics](animation/BODY_MECHANICS_STANDARD.md)
- [Physical Interaction](animation/PHYSICAL_INTERACTION_STANDARD.md)
- [Facial Acting](animation/FACIAL_ACTING_STANDARD.md)
- [Active Ragdoll](animation/ACTIVE_RAGDOLL_STANDARD.md)
### Visual
- [Voxel Visual](visual/VOXEL_VISUAL_STANDARD.md)
- [Lighting](visual/LIGHTING_STANDARD.md)
- [Material](visual/MATERIAL_STANDARD.md)
- [Camera](visual/CAMERA_STANDARD.md)
- [VFX](visual/VFX_STANDARD.md)
### Audio dan lingkungan
- [Cinematic Audio](audio/CINEMATIC_AUDIO_STANDARD.md)
- [World Continuity](environment/WORLD_CONTINUITY_STANDARD.md)
### Template
- [Prompt episode](templates/MASTER_EPISODE_PROMPT.md)
- [Prompt tahap](templates/MASTER_STAGE_PROMPT.md)
- [Audit teknis](templates/TECHNICAL_AUDIT_PROMPT.md)
- [Quality control](templates/QUALITY_CONTROL_PROMPT.md)
### Episode
- [EP01](episodes/EP01/README.md)
- [EP02](episodes/EP02/README.md)
- [EP03](episodes/EP03/README.md)
