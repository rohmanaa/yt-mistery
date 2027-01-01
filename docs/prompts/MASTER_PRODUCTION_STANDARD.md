# Master Production Standard

Standar tertinggi di `docs/prompts/`. Berlaku untuk semua prompt baru. Standar rinci memperjelas, tidak boleh melonggarkan.

## A. Identitas
- Cinematic Voxel Mystery, voxel bergaya Minecraft.
- Misteri dan horor psikologis; cahaya dan atmosfer sinematik.
- 16:9, target 1920×1080, target 30 FPS.
- Vanilla JavaScript (ES Modules) + Three.js, tanpa framework dan bundler.

## B. Identitas visual
- Pertahankan geometri kubus, identitas, dan proporsi karakter; tanpa model manusia realistis.
- Realisme dari material, cahaya, animasi, dan kamera.
- Area gelap tetap terbaca; hindari bloom, glow, dan noise berlebih.
- Rinci: [Voxel Visual](visual/VOXEL_VISUAL_STANDARD.md), [Lighting](visual/LIGHTING_STANDARD.md), [Material](visual/MATERIAL_STANDARD.md), [Camera](visual/CAMERA_STANDARD.md), [VFX](visual/VFX_STANDARD.md).

## C. Kualitas animasi
Semua pekerjaan animasi karakter **wajib** merujuk [15 Teknik Gerak Manusia](animation/NATURAL_HUMAN_MOTION_15_TECHNIQUES.md).
Rinci: [Locomotion](animation/LOCOMOTION_STANDARD.md), [Body Mechanics](animation/BODY_MECHANICS_STANDARD.md), [Physical Interaction](animation/PHYSICAL_INTERACTION_STANDARD.md), [Facial Acting](animation/FACIAL_ACTING_STANDARD.md), [Active Ragdoll](animation/ACTIVE_RAGDOLL_STANDARD.md).

## D. Konsistensi karakter
- Ari, Lina, Ayah, Ibu: identitas tetap, rig kompatibel, kepribadian dan cara bergerak masing-masing.
- Sumber: [Character Bible](../characters/CHARACTER_BIBLE.md), [Kemampuan](../characters/ABILITIES.md), [Kontinuitas EP02](../EP02_CHARACTER_CONTINUITY_REFERENCE.md).

## E. Kontinuitas dunia
Geometri, koordinat, identitas properti, posisi pintu/jendela, cahaya, posisi karakter, dan kesinambungan ruang antar adegan. Rinci: [World Continuity](environment/WORLD_CONTINUITY_STANDARD.md).

## F. Audio dan sinematik
Atmosfer, ambience, Foley, musik, dan hening adalah unsur cerita utama; dialog tidak boleh menjadi satu-satunya pembawa cerita. Rinci: [Cinematic Audio](audio/CINEMATIC_AUDIO_STANDARD.md).

## G. Arsitektur
- Pertahankan Three.js. Satu renderer, satu mesin animasi, satu sistem state.
- Perluas modul yang ada dengan API publik tetap; fitur baru opt-in agar EP01 tidak berubah.
- Acuan: [Arsitektur engine](../architecture/ENGINE.md), [Sistem animasi](../architecture/ANIMATION.md) (ringkasan; urutan lapisan sebenarnya ada di `AnimationController.update`).

## H. Quality control
1. Test otomatis (`npm test`).
2. Pratinjau browser sungguhan.
3. Pemeriksaan visual.
4. Video animasi kontinu bila menyangkut gerak.
5. Ukuran performa.
6. Verifikasi regresi.

Hasil test otomatis dilaporkan terpisah dari penilaian visual. Yang tidak diuji ditulis "belum diuji".

## Aturan kerja repo
Baca [AGENTS.md](../../AGENTS.md) sebelum mulai. Jangan `git init`, menambah remote, force push, reset perubahan pengguna, atau menghapus V5 stash.

## Keputusan yang berlaku bila dokumen berbeda
| Perbedaan | Yang berlaku |
|---|---|
| Prompt induk 10 mengizinkan motion blur selektif; post-processing EP01 sengaja tidak memakainya | Tidak dipakai, sampai pemilik memutuskan lain |
| `ep02_story_blueprint.md` berbeda dari `ep02_story_blueprint_final.md` / `ep02_scene_breakdown.md` | Versi final dan scene breakdown |
| Rencana menyebut syal merah Lina; model tidak punya | Model dipertahankan |
| Prompt induk berisi tahapan EP01; AGENTS.md menyatakan EP01 selesai | EP01 tidak disunting tanpa permintaan eksplisit |
