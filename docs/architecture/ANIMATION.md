# Sistem Animasi (`src/characters/shared/`)

| File | Isi |
|---|---|
| `CharacterBuilder.js`, `parts.js`, `details.js`, `hair.js` | geometri karakter |
| `CharacterRig.js`, `anatomy.js` | 20 sendi dan metrik per karakter |
| `AnimationController.js`, `states.js` | state, prioritas, transisi |
| `Locomotion.js`, `JointController.js` | jalan/lari, IK |
| `FacialExpression.js`, `facialLayer.js` | ekspresi dan kedip |
| `Interaction.js` | pintu, ambil benda, senter |
| `TrembleSystem.js`, `SecondaryMotion.js` | gemetar, ayunan ransel/tas |

Urutan per frame: lokomosi → pose state → ekspresi → gemetar → gerak sekunder → IK kaki → terapkan.

Gaya gerak, daftar aksi, dan ekspresi tiap karakter ada di `<nama>.animation.js`.
`acting` pada file Ari dan Lina adalah arahan cerita; yang bertanda `todo` belum punya animasi.
