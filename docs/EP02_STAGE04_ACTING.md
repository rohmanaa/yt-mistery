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

Belum: dipasang di adegan EP02; gerak torso/pandang halus saat diam masih sederhana; tawa tanpa suara/mulut berdenyut; pose berpikir belum tepat menyentuh dagu; properti (senter, buku Lina) membatasi gestur; FPS perangkat nyata belum diukur.
