# EP02 Stage 03 — Lokomosi Natural V1

## Cara pakai
```js
const a = createCharacter(father).useNatural(navGrid); // navGrid opsional
a.move('walk', { x, z });   // slow walk run sprint sneak backWalk backRun panic; tanpa target = di tempat
a.jump();
a.set('berhenti');
```
Navigasi: `new NavGrid([x0, z0, x1, z1]).addObject(grupLingkungan)` atau `.addBox(...)`. `move` mengembalikan `false` bila tujuan tidak terjangkau.
Showcase: `npm start`, buka `/locomotion.html`. Preview: `qc/ep02-locomotion/`.

## Penyebab gerakan lama kaku
Hanya tiga gait; jalan tanpa pendaratan tumit dan dorongan ujung kaki; percepatan berubah seketika; belok tanpa condong; tidak ada navigasi.

## Berkas
- `src/characters/shared/naturalGait.js`: turunan `Locomotion` (gait, profil karakter, momentum, lompat, panik).
- `src/characters/shared/navigation.js`: kisi penghalang, A*, pelurusan jalur.
- `AnimationController`: `useNatural`, `move`, `jump`.
- `Locomotion.js`: satu opsi `keepLift` (hanya aktif di jalur natural). Episode 01 tidak memakai jalur ini.

## Hasil ukur (tests/animations/locomotion.test.mjs, 60 FPS)
- Gait tunak, 8 mode x 4 karakter: geser kaki tumpu < 0,012; tembus < 0,008 (unit dunia); sendi < 0,85 rad/frame.
- Transisi: geser < 0,04 (saat belok tajam), celah < 0,09 (sesaat ketika maju <-> mundur).
- Waktu CPU update 4 karakter: sekitar 0,14 ms/frame di server (bukan ukuran FPS render).

## Belum selesai
- FPS render di perangkat nyata belum diukur (penghitung FPS ada di showcase).
- Referensi "Gemini Real Humanity V3" tidak tersedia, jadi tidak dibandingkan.
- Belum dipasang di adegan cerita EP02.
- Tidak ada penghindaran antarkarakter atau benda bergerak; lantai diasumsikan datar (tanpa tangga).
- Uji navigasi di rumah EP02: tanpa tembus; tidak semua rute acak sampai pada `panic` (Ibu, 13/14).
- Saat berbalik maju <-> mundur, satu kaki bisa sesaat masih beberapa cm di atas lantai.
