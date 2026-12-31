# EP02 Stage 04: kepribadian dan akting (V1)

Pakai: `a.useNatural().usePersonality(seed)`, lalu `a.personality.feel(n) | grin(n) | fear(n) | react(adegan, titik) | gaze(x)`; napas lewat `.breath`.
Isi `.family = { ari, children }` agar Lina melirik Ari dan Ibu melirik anak. Profil ada di `PROFILES` (src/characters/shared/personality.js).
Showcase: `acting.html`. Preview: `qc/ep02-acting/`.

| Karakter | Sadar (s) | Jeda (s) | Intensitas | Takut | Kebiasaan pandang |
|---|---|---|---|---|---|
| Ari | 0,15 | 0,25 | 0,95 | menahan diri | cepat dan lebar |
| Lina | 0,22 | 0,5 | 1,0 | mengecil | melirik Ari |
| Ayah | 0,45 | 0,8 | 0,6 | menghadang | stabil |
| Ibu | 0,28 | 0,4 | 0,85 | merengkuh | memeriksa anak |

Perbaikan V1.1: mulut berdenyut saat tertawa, senyum lebih lebar, pose berpikir ke dagu, gestur menggantikan pose pegang, gerak kecil saat diam.

V1.2: Lina dan Ari mundur selangkah saat kaget/takut, gerak tangan kecil saat gugup, lengan berbaur halus saat bergerak, showcase bisa menatap karakter/pintu/benda bergerak.

Belum: dipasang di adegan EP02; tawa tanpa suara; senyum Ayah masih halus; buku Lina masih menutupi sebagian gestur; FPS perangkat nyata belum diukur.
