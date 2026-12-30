# EP02 — Laporan Produksi Karakter (Stage 02)

Tanggal: 2026-12-30 · Commit awal: `a35e758`

## Sumber kebenaran
Tidak ada dokumen bernama "Stage 01" di repo. Yang dipakai: `ep02_story_blueprint_final.md` (utama), `ep02_character_plan.md`, `ep02_scene_breakdown.md`, dan dua gambar referensi dari pemilik proyek. Konflik tampilan Ibu (hijab maroon vs rambut ikal + syal krem) diputuskan pemilik: **ikuti gambar referensi**.

## Status aset
| Karakter | Status | Sumber |
| --- | --- | --- |
| Ari | dipakai apa adanya, geometri tidak diubah | `src/characters/ari/` |
| Lina | dipakai apa adanya, geometri tidak diubah | `src/characters/lina/` |
| Ayah | baru | `src/characters/father/` |
| Ibu | baru | `src/characters/mother/` |

Semua model dibuat prosedural dalam kode (tidak ada berkas GLB). Ayah dan Ibu ada di `FAMILY`, **tidak** dimasukkan ke `CAST`, sehingga panggung Episode 01 tidak berubah.

## Perubahan pada sistem bersama
Semuanya bersyarat pada field baru, sehingga karakter lama tidak terpengaruh:
- `CharacterBuilder`: `addGear` juga menerima `head` dan `legs`; `outfit` (tanpa balok tudung di punggung); `dressShoe`.
- `details.js`: torso `outfit: 'cardigan'`.
- `hair.js`: gaya `father` (belah samping, uban pelipis) dan `curly`.
- `preview/lab.js`: titik muncul untuk `father` dan `mother`.

## Cara mengulang QC
```
npm test
node qc/ep02-characters/metrics.mjs
node qc/ep02-characters/render.mjs --video && python3 qc/ep02-characters/sheets.py
```

## Pratinjau (`qc/ep02-characters/`)
- `png/lineup-{netral,hangat,malam,horor,samping,serong,belakang}.png`
- `png/{ari,lina,father,mother}-{depan,samping,belakang,serong,wajah}.png`
- `png/pameran-gerak.png`, `png/interaksi-tangan.png`, `pameran-gerak.mp4` (24 dtk, tanpa suara)
- `metrics.json`
