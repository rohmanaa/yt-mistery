# Uji tabrakan sendi (otomatis, semua frame 30 fps)

Proxy: balok inti dari geometri voxel tiap sendi (OBB + SAT). `lebih` = kedalaman di atas kontak yang sengaja diizinkan, dalam balok (1 balok = 0,25 unit).
Severity: ringan ≤ 0,2 · sedang ≤ 0,45 · parah > 0,45. Sebelum = kode Stage 04A diukur dengan detektor yang sama (skenario `unexpected` belum ada di sana).

| | Parah | Sedang | Ringan | Total |
|---|---|---|---|---|
| Sebelum | 7 | 29 | 23 | 59 |
| Sesudah | 0 | 1 | 6 | 7 |

## Kejadian (sisa dan yang sudah diperbaiki, parah/sedang)

| Karakter | Animasi | Jenis | Waktu (s) / frame | Lebih sebelum | Lebih sesudah | Severity sekarang | Status |
|---|---|---|---|---|---|---|---|
| Ayah | fear7 | LeftLowerLeg~RightLowerLeg | 1.5 / 45 | 1.18 | 0 | - | diperbaiki |
| Ibu | fear7 | LeftLowerLeg~RightLowerLeg | 1.37 / 41 | 0.97 | 0 | - | diperbaiki |
| Ari | fear7 | LeftLowerLeg~RightLowerLeg | 1.27 / 38 | 0.91 | 0 | - | diperbaiki |
| Lina | fear7 | LeftLowerLeg~RightLowerLeg | 1.37 / 41 | 0.86 | 0 | - | diperbaiki |
| Ari | fear7 | RightLowerLeg~LeftUpperLeg | 1.53 / 46 | 0.49 | 0 | - | diperbaiki |
| Ayah | fear7 | LeftLowerLeg~RightUpperLeg | 1.53 / 46 | 0.49 | 0 | - | diperbaiki |
| Ayah | thinking | RightForearm~Chest | 5.63 / 169 | 0.46 | 0 | - | diperbaiki |
| Ayah | feel:thinking | RightForearm~Chest | 0.4 / 12 | 0.44 | 0 | - | diperbaiki |
| Ari | fear7 | LeftLowerLeg~RightUpperLeg | 1.3 / 39 | 0.44 | 0 | - | diperbaiki |
| Ayah | fear7 | LeftUpperLeg~RightUpperLeg | 2.37 / 71 | 0.44 | 0.06 | ringan | berkurang |
| Ari | fear7 | LeftUpperLeg~RightUpperLeg | 1.23 / 37 | 0.43 | 0 | - | diperbaiki |
| Ayah | fear7 | LeftFoot~RightFoot | 1.47 / 44 | 0.37 | 0.24 | sedang | berkurang |
| Ari | thinking | RightForearm~Chest | 5.43 / 163 | 0.36 | 0 | - | diperbaiki |
| Ari | feel:thinking | RightForearm~Chest | 3.97 / 119 | 0.36 | 0 | - | diperbaiki |
| Ibu | fear7 | LeftLowerLeg~RightUpperLeg | 1.37 / 41 | 0.35 | 0 | - | diperbaiki |
| Ayah | thinking | RightUpperArm~Chest | 5.57 / 167 | 0.34 | 0 | - | diperbaiki |
| Ayah | feel:thinking | RightUpperArm~Chest | 3.97 / 119 | 0.34 | 0 | - | diperbaiki |
| Ibu | feel:thinking | RightForearm~Chest | 0.2 / 6 | 0.34 | 0 | - | diperbaiki |
| Lina | fear7 | LeftLowerLeg~RightUpperLeg | 1.3 / 39 | 0.33 | 0 | - | diperbaiki |
| Ibu | fear7 | LeftUpperLeg~RightUpperLeg | 1.33 / 40 | 0.33 | 0 | - | diperbaiki |
| Lina | fear7 | LeftFoot~RightFoot | 1.57 / 47 | 0.33 | 0 | - | diperbaiki |
| Ibu | thinking | RightForearm~Chest | 5.63 / 169 | 0.32 | 0 | - | diperbaiki |
| Ari | fear7 | LeftFoot~RightFoot | 1.33 / 40 | 0.32 | 0.09 | ringan | berkurang |
| Ari | thinking | RightUpperArm~Chest | 5.47 / 164 | 0.32 | 0 | - | diperbaiki |
| Ari | feel:thinking | RightUpperArm~Chest | 3.97 / 119 | 0.32 | 0 | - | diperbaiki |
| Ibu | fear7 | LeftFoot~RightFoot | 1.33 / 40 | 0.30 | 0 | - | diperbaiki |
| Ibu | thinking | RightUpperArm~Chest | 5.57 / 167 | 0.30 | 0 | - | diperbaiki |
| Ibu | feel:thinking | RightUpperArm~Chest | 3.97 / 119 | 0.30 | 0 | - | diperbaiki |
| Lina | fear7 | LeftUpperLeg~RightUpperLeg | 1.3 / 39 | 0.29 | 0 | - | diperbaiki |
| Lina | fear7 | RightLowerLeg~LeftUpperLeg | 1.37 / 41 | 0.28 | 0 | - | diperbaiki |
| Ayah | fear7 | RightLowerLeg~LeftUpperLeg | 1.73 / 52 | 0.27 | 0 | - | diperbaiki |
| Lina | feel:thinking | RightForearm~Chest | 0.07 / 2 | 0.27 | 0 | - | diperbaiki |
| Lina | thinking | RightForearm~Chest | 5.7 / 171 | 0.26 | 0 | - | diperbaiki |
| Lina | thinking | RightUpperArm~Chest | 5.57 / 167 | 0.23 | 0 | - | diperbaiki |
| Lina | feel:thinking | RightUpperArm~Chest | 3.97 / 119 | 0.23 | 0 | - | diperbaiki |
| Ibu | fear7 | RightLowerLeg~LeftUpperLeg | 1.63 / 49 | 0.23 | 0 | - | diperbaiki |
| Lina | jalan-panic | RightUpperArm~Head | 1.77 / 53 | 0.18 | 0.08 | ringan | berkurang |
| Ayah | protect | LeftFoot~RightFoot | 4.07 / 122 | - | 0.09 | ringan | baru |
| Ayah | protect | LeftLowerLeg~RightLowerLeg | 3.93 / 118 | - | 0.04 | ringan | baru |
| Ayah | protect | LeftLowerLeg~RightUpperLeg | 3.87 / 116 | - | 0.03 | ringan | baru |

Kombinasi karakter × skenario tanpa temuan apa pun: 45/48.

Yang tidak diuji: benda adegan (set belum dipasang), tabrakan antarkarakter, jari.
