# 15 Teknik Gerak Manusia Alami

Wajib dirujuk oleh setiap prompt animasi karakter. Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md).

## Aturan pakai
1. Setiap prompt episode **mempertimbangkan ke-15 teknik**, bukan memaksakan semuanya ke tiap shot.
2. Untuk tiap shot atau adegan, tulis: teknik yang **relevan** beserta alasannya, dan teknik yang **tidak berlaku** beserta alasannya.
3. Pertahankan gerak khas karakter. Empat karakter tidak boleh bergerak identik.
4. Pilih jumlah teknik sesedikit yang diperlukan.
5. **Nama teknik di dokumen bukan bukti implementasi.** Status di bawah hanya boleh diubah dengan bukti: sumber, pengukuran runtime, dan test.

## Format tabel untuk prompt
| Teknik | Relevan? | Alasan | Karakter | Cara dibuktikan |
|---|---|---|---|---|
| 1 Gait Control | ya | berjalan ke pintu | Ari | geser kaki + video samping |
| 15 Active Ragdoll | tidak | tidak ada benturan | — | — |

## Gaya karakter (jangan diseragamkan)
- **Ari:** penasaran, berani berhati-hati, kadang impulsif; cepat, langkah mantap.
- **Lina:** peka, jeli, ragu, ekspresif; gerak lebih kecil, sering memeriksa Ari.
- **Ayah:** terkendali, sengaja, mantap secara fisik; lambat memulai, tumpuan berat.
- **Ibu:** lembut, hati-hati, melindungi; halus, sering memeriksa anak.

Parameter yang sudah ada: `naturalGait.PROFILES` (gerak) dan `personality.PROFILES` (akting).

## Status
Status hasil audit 2027-01-01 (commit 14006ec). VERIFIED = ada dan terukur; PARTIAL = terbatas; NOT FOUND = belum ada.

| # | Teknik | Status |
|--:|---|---|
| 1 | [Gait Control](#1-gait-control) | VERIFIED |
| 2 | [Foot Locking](#2-foot-locking) | PARTIAL |
| 3 | [Counter Rotation](#3-counter-rotation) | VERIFIED |
| 4 | [Overlapping Action](#4-overlapping-action) | PARTIAL |
| 5 | [Additive Lean](#5-additive-lean) | VERIFIED |
| 6 | [Stride Warping](#6-stride-warping) | PARTIAL |
| 7 | [Anticipation](#7-anticipation) | PARTIAL |
| 8 | [Hang Time](#8-hang-time) | PARTIAL |
| 9 | [Landing Recovery](#9-landing-recovery) | PARTIAL |
| 10 | [Motion Warping](#10-motion-warping) | PARTIAL |
| 11 | [Surface Normal](#11-surface-normal) | NOT FOUND |
| 12 | [Hand IK](#12-hand-ik) | PARTIAL |
| 13 | [Inertialization](#13-inertialization) | NOT FOUND |
| 14 | [Kinetic Chain](#14-kinetic-chain) | NOT FOUND |
| 15 | [Active Ragdoll](#15-active-ragdoll) | NOT FOUND |

## Rincian
### 1. Gait Control
- **Arti:** Fase tumpu dan ayun, kontak tumit, dorong ujung kaki, pindah berat, kontak tanah.
- **Status saat ini:** VERIFIED — `naturalGait.walkFeet`, `Locomotion.solveFeet`
- **Kriteria lulus:** Setiap mode gerak punya fase tumpu dan ayun; tidak melayang, tidak tembus.
- **Batasan sekarang:** Lantai datar saja.

### 2. Foot Locking
- **Arti:** Kaki yang menapak tidak meluncur saat gerak, berhenti, belok, dan reaksi emosi.
- **Status saat ini:** PARTIAL — `standFeet`, `walkFeet`, `rollFoot`
- **Kriteria lulus:** Geser dan drift kaki tumpu terukur per skenario.
- **Batasan sekarang:** Masih drift saat belok tajam, putar balik, dan berhenti dari sprint.

### 3. Counter Rotation
- **Arti:** Pinggul dan bahu berputar berlawanan.
- **Status saat ini:** VERIFIED — `naturalGait.upper`
- **Kriteria lulus:** Korelasi yaw pinggul–dada negatif saat berjalan/lari.
- **Batasan sekarang:** Amplitudo sama untuk semua karakter.

### 4. Overlapping Action
- **Arti:** Rambut, kepala, lengan, tangan, ransel, dan aksesori menyusul gerak utama.
- **Status saat ini:** PARTIAL — `SecondaryMotion.js`
- **Kriteria lulus:** Bagian sekunder menyusul lalu mengendap tanpa menembus badan.
- **Batasan sekarang:** Rambut hanya Lina; ayunan tas saat jalan hampir tak terlihat.

### 5. Additive Lean
- **Arti:** Condong saat akselerasi, deselerasi, belok, dan lari.
- **Status saat ini:** VERIFIED — `naturalGait.upper`
- **Kriteria lulus:** Arah condong mengikuti percepatan dan belokan, kembali tanpa loncatan.
- **Batasan sekarang:** Batas bank sama untuk semua karakter.

### 6. Stride Warping
- **Arti:** Panjang langkah menyesuaikan kecepatan dan sisa jarak.
- **Status saat ini:** PARTIAL — `naturalGait` (stride, titik mendarat)
- **Kriteria lulus:** Berhenti di target tanpa meluncur.
- **Batasan sekarang:** Belum menyesuaikan langkah terakhir; berhenti beberapa cm sebelum target.

### 7. Anticipation
- **Arti:** Ancang-ancang sebelum lompat, lari, meraih, mengangkat, jatuh, atau gerak mendadak.
- **Status saat ini:** PARTIAL — `ANTICIPATION`, `JUMP.crouch`, `states.surprise`
- **Kriteria lulus:** Ada gerak persiapan berlawanan arah sebelum aksi utama.
- **Batasan sekarang:** Belum ada untuk meraih, mengangkat, jatuh.

### 8. Hang Time
- **Arti:** Lintasan udara dengan puncak yang terbaca.
- **Status saat ini:** PARTIAL — `naturalGait.jumpStep`
- **Kriteria lulus:** Lepas dari lantai dengan lintasan halus.
- **Batasan sekarang:** Parabola sederhana, sama untuk semua karakter.

### 9. Landing Recovery
- **Arti:** Kaki, lutut, pinggul, torso, dan kepala menyerap pendaratan.
- **Status saat ini:** PARTIAL — `jumpPose` (tahap `land`)
- **Kriteria lulus:** Pinggul turun lalu pulih tanpa tembus.
- **Batasan sekarang:** Tidak bergantung tinggi atau kecepatan jatuh.

### 10. Motion Warping
- **Arti:** Gerak disesuaikan ke titik sasaran tanpa merusak proporsi dan kontak.
- **Status saat ini:** PARTIAL — `Interaction.standPoint`, `handleContact.contactStance`
- **Kriteria lulus:** Posisi akhir tepat sasaran dalam toleransi yang disebut di prompt.
- **Batasan sekarang:** Hanya per interaksi; tidak ada sistem umum.

### 11. Surface Normal
- **Arti:** Kaki dan tangan mengikuti lereng, permukaan tidak rata, dan bidang kontak.
- **Status saat ini:** NOT FOUND — belum ada (`layout.groundY` belum dipakai lokomosi)
- **Kriteria lulus:** Telapak sejajar permukaan; tidak melayang.
- **Batasan sekarang:** Lokomosi menganggap lantai datar.

### 12. Hand IK
- **Arti:** Tangan tepat pada gagang, benda, dinding, dan perabot.
- **Status saat ini:** PARTIAL — `solveArm`, `solveHand`, `handleContact`
- **Kriteria lulus:** Galat telapak ≤ toleransi; siku tidak terbalik.
- **Batasan sekarang:** Posisi saja: tanpa orientasi pergelangan, pole siku, atau cek jangkauan.

### 13. Inertialization
- **Arti:** Pergantian gerak tanpa pose meloncat, momentum diteruskan.
- **Status saat ini:** NOT FOUND — belum ada (dipakai crossfade `AnimationController.play`)
- **Kriteria lulus:** Tidak ada loncatan sendi saat interupsi.
- **Batasan sekarang:** Crossfade dari pose beku.

### 14. Kinetic Chain
- **Arti:** Urutan pinggul → torso → bahu → lengan → pergelangan → tangan.
- **Status saat ini:** NOT FOUND — belum ada
- **Kriteria lulus:** Onset sendi berurutan dari proksimal ke distal.
- **Batasan sekarang:** Semua sendi mulai bersamaan.

### 15. Active Ragdoll
- **Arti:** Reaksi terkendali terhadap dorongan, jatuh, benturan, dan hilang keseimbangan.
- **Status saat ini:** NOT FOUND — belum ada
- **Kriteria lulus:** Reaksi proporsional lalu pulih, tanpa tembus.
- **Batasan sekarang:** Tidak ada fisika atau reaksi dorong.

## Validasi umum
- Test otomatis untuk angka (geser, celah, tembus, loncatan sendi, galat kontak).
- Video kontinu untuk kewajaran. Test lulus tidak berarti terlihat alami.

## Acuan terkait
- [Locomotion](LOCOMOTION_STANDARD.md) · [Body Mechanics](BODY_MECHANICS_STANDARD.md) · [Physical Interaction](PHYSICAL_INTERACTION_STANDARD.md) · [Facial Acting](FACIAL_ACTING_STANDARD.md) · [Active Ragdoll](ACTIVE_RAGDOLL_STANDARD.md)
- [Stage 03](../../EP02_STAGE03_LOCOMOTION.md) · [Stage 04](../../EP02_STAGE04_ACTING.md) · [Prompt induk 12: animasi](../../master-promopt%28important%29/12-ANIMATION-AND-INTERACTIONS.md)
