# Audit arsitektur (basis 2b9eb70)

## Pohon dan graf dependensi
`src/{core,systems,characters,episodes,components,preview,story,ui}` + `main.js`, `rig.html`.

    main -> core, systems, characters, preview, ui
    preview -> core, components, episodes
    episodes -> core, components, characters
    story -> characters
    systems -> core, characters        (melanggar)
    characters -> core, episodes       (melanggar: Petugas)
    core -> characters, systems        (melanggar: hanya SceneManager)

## Temuan
- Circular dependency: tidak ada.
- Tanggung jawab ganda: `core/SceneManager` (adegan + pemain + indra keenam + efek); `main.js` (UI + loop + aksi).
- File terbesar: `details.js` 235, `AnimationController.js` 227, `Locomotion.js` 210 baris. Belum perlu dipecah.
- Duplikasi fungsi: belum diperiksa secara menyeluruh.
- Tercampur episode: Petugas di folder episode tetapi diekspor `characters/`; detail seragam di `shared/details.js`; proporsi acuan `shared/` diambil dari Ari.
- Batasnya sudah baik: `AssetManager`, `Scene`, `Camera`, `Lighting`, `Engine`, folder episode.
