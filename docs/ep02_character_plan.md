> **Diselaraskan 2026-12-30:** bila dokumen ini berbeda dari `ep02_story_blueprint_final.md` atau `ep02_scene_breakdown.md`, kedua dokumen itu yang berlaku (durasi 11:00, pesan foto baru, Ayah yang menemukan foto, tanpa foto sepia). Nomor adegan lama di bawah tidak sama dengan yang baru.

# EP02 — CHARACTER PLAN
## *DESA YANG TIDAK PERNAH ADA*

- **Project:** YouTube MISTERI (*Cinematic Voxel Mystery*)
- **Repository:** `https://github.com/rohmanaa/yt-mistery` (`main`)
- **Tahap:** PROMPT 02 — Character & Asset Planning
- **Referensi Utama:** `EP02-STORY-BLUEPRINT.md`, `EP02-SCENE-BREAKDOWN.md`, `EP02-ASSET-AUDIT.md`, `EP02-CONTINUITY-AND-RISK.md`, `README.md`

> **Status Verifikasi Repositori:**
> Peta folder `src/characters/ari/`, `src/characters/lina/`, dan `src/characters/shared/` serta sistem skala (`Ari ≈ 8`, `Lina ≈ 7`, `Petugas ≈ 9` blok karakter, dikali skala `0.25`) terkonfirmasi dari `README.md`. Isi file internal `config`, `anatomy`, `animation`, `abilities`, dan `gear` **wajib diverifikasi secara lokal** sebelum implementasi `PROMPT 03` karena akses subfolder jarak jauh mengembalikan `PERMISSION_DENIED`.

---

## 1. Arah Misteri & Prinsip Desain Karakter
- **Arah Misteri Warga:** Warga desa yang menyambut keluarga **bukan ancaman utama**. Mereka adalah bagian dari misteri desa yang sebenarnya berusaha **memperingatkan dan menyelamatkan keluarga**.
- **Peringatan Basement:** Tulisan **`"JANGAN BIARKAN MEREKA KELUAR"`** mengisyaratkan adanya sesuatu yang terperangkap di bawah rumah.
- **Dua Bayangan Tambahan (`S13`):** Merupakan petunjuk keberadaan **dua entitas lain**. Tahap ini **tidak** membuat desain final maupun mengungkap identitas entitas tersebut.
- **Identitas Visual:** Semua karakter wajib mengikuti identitas *Cinematic Voxel Mystery* (proporsi voxel blocky, pencahayaan sinematik realistis). **Dilarang** meniru desain karakter atau ekspresi dari referensi TikTok.

---

## 2. Inventaris & Rencana Karakter Episode 2

### A. Ari — Protagonis Aktif (`Existing / Reusable`)
- **Sumber:** `src/characters/ari/` (model asli Episode 1 — **dilarang** diubah atau disalin ke folder episode).
- **Skala & Proporsi:** `≈ 8` blok karakter × `0.25` (sesuai `README.md`).
- **Tampilan:** Pertahankan sepenuhnya warna, pakaian, rambut, ransel/gear bawaan, dan identitas Episode 1.
- **Sifat & Peran di EP02:** *Curious, brave, logical, meticulous*, sesekali impulsif, protektif terhadap Lina.
  - `S01–S03`: Mengamati gerbang Desa Rancamaya dan reaksi kaku warga.
  - `S04–S06`: Menyelidiki suara langkah kaki di jendela belakang dan memeriksa jejak kaki pagi hari.
  - `S09–S10`: Mendampingi Lina membuka pintu tersembunyi dan membawa lentera turun ke basement.
  - `S13–S16`: Menghitung enam bayangan, mengarahkan evakuasi lewat jendela belakang, dan menemukan foto *twist* di dalam mobil.
- **Kebutuhan Animasi:** Idle, Walk, Run, Turn, Look, Point, Surprise, Scared/Recoil, Crouch, Window interaction, Hold item, Carry lantern, Group movement.

### B. Lina — Protagonis Intuitif (`Existing / Reusable`)
- **Sumber:** `src/characters/lina/` (model asli Episode 1 — **dilarang** diubah atau disalin ke folder episode).
- **Skala & Proporsi:** `≈ 7` blok karakter × `0.25` (sesuai `README.md`).
- **Tampilan:** Pertahankan desain, proporsi, **syal merah**, dan ciri visual asli Episode 1.
- **Sifat & Peran di EP02:** *Intelligent, cautious, sensitive, intuitive*.
  - `S01–S03`: Merasakan keanehan atmosfer sambutan warga sejak awal.
  - `S04`, `S08–S10`: Peka terhadap perubahan suara dan menemukan pintu kecil tersembunyi ke basement.
  - `S13–S16`: Membeku merasakan kejanggalan enam bayangan, tetap bereaksi bersama Ari saat kabur dan melihat foto terakhir.
- **Batasan `SixthSenseSystem`:** Tetap menggunakan `src/systems/SixthSenseSystem.js` yang sudah ada. Indra keenam Lina **tidak boleh** langsung mengungkap identitas dua entitas atau seluruh rahasia desa—hanya memberikan kepekaan arah/kejanggalan pada `S09` dan rasa bahaya ruang pada `S13`.
- **Kebutuhan Animasi:** Idle, Walk, Run, Turn, Look, Surprise, Scared/Recoil, Crouch, Door interaction (pintu basement), Carry lantern (opsional), Group movement.

### C. Ayah — Karakter Pendukung Keluarga (`New / Required — P0`)
- **Basis Pembuatan:** Dibangun memakai *shared builder/rig* di `src/characters/shared/` (bukan model eksternal).
- **Skala & Proporsi:** Dewasa (`≈ 9` blok karakter × `0.25`, setara skala `Petugas` di `README.md`).
- **Rencana Visual:** Penampilan sederhana dan realistis khas ayah keluarga Indonesia/voxel sinematik; pakaian/jaket warna **cokelat atau krem**, celana gelap, rambut pendek rapi, janggut tipis opsional.
- **Ekspresi Utama:** Tenang (kedatangan), khawatir (malam kedua / pintu terkunci), terkejut (enam bayangan & foto terakhir).
- **Peran di EP02:** Mengantar keluarga (`S01–S03`), memeriksa jejak kaki bersama Ari (`S06`), mengecek pintu depan yang terkunci (`S12`), melindungi keluarga & memimpin pelarian ke mobil (`S14–S15`), bereaksi terhadap foto *twist* (`S16`).
- **Kebutuhan Animasi:** Idle, Walk, Run, Turn, Look, Point, Surprise, Scared/Recoil, Crouch (cek jejak), Door interaction (tarik pintu terkunci), Window interaction (bantu keluar), Group movement.

### D. Ibu — Karakter Pendukung Keluarga (`New / Required — P0`)
- **Basis Pembuatan:** Dibangun memakai *shared builder/rig* di `src/characters/shared/` (bukan model eksternal).
- **Skala & Proporsi:** Dewasa (`≈ 8.5–9` blok karakter × `0.25`, sedikit lebih ramping dari Ayah).
- **Rencana Visual (diputuskan pemilik proyek 2026-12-30, menggantikan hijab maroon):** rambut cokelat **ikal sebahu**, **syal krem**, kardigan krem, celana cokelat gelap, sepatu cokelat, tas selempang kecil.
- **Ekspresi Utama:** Lembut (kedatangan), khawatir (ketukan & sunyi malam ketiga), terkejut (desa rusak & foto terakhir).
- **Peran di EP02:** Mendampingi keluarga saat kedatangan (`S01–S03`), **menemukan foto penghuni lama** (`S07`), menjaga keluarga saat malam kedua & ketiga (`S08`, `S11–S13`), berlari bersama keluarga (`S14–S15`), menatap foto *twist* (`S16`).
- **Kebutuhan Animasi:** Idle, Walk, Run, Turn, Look, Hold item (foto lama), Surprise, Scared/Recoil, Group movement.

### E. Warga Tua — Pembawa Peringatan (`New / Required — P0`)
- **Basis Pembuatan:** *Shared builder/rig* di `src/characters/shared/` dengan modifikasi postur/aksesori lokal EP02.
- **Skala & Proporsi:** Dewasa (`≈ 8.5–9` blok karakter × `0.25`), **postur sedikit bungkuk**.
- **Rencana Visual:** Pakaian sederhana tradisional desa berwarna gelap/kusam (abu-abu kecokelatan atau cokelat tua), kepala/rambut beruban tipis, dapat membawa **lentera**.
- **Ekspresi Utama:** Serius, lelah, dan misterius (seolah menahan rahasia demi menyelamatkan pendatang).
- **Peran di EP02:** Memberi peringatan untuk tidak membuka jendela belakang setelah matahari terbenam (`S03`), opsional terlihat di barisan siluet malam (`S05`).
- **Kebutuhan Animasi:** Idle (postur bungkuk), Walk lambat, Turn, Look, Point (ke arah belakang rumah), Carry lantern.

### F. Warga Desa (3–5 Varian) — Pendamping Misteri (`New / Required — P0`)
- **Basis Pembuatan:** Satu *shared base character* di `src/characters/shared/` dengan **variasi warna pakaian & aksesori ringan** (tanpa membuat 5 model berbeda dari nol).
- **Skala & Proporsi:** Dewasa (`≈ 8.5–9` blok karakter × `0.25`).
- **Rencana Visual:** Pakaian desa sederhana (cokelat, hijau kusam, abu-abu, biru gelap), beberapa membawa lentera hangat.
- **Ekspresi & Gerak:** Ramah namun **gerakan sedikit kaku/serempak** untuk menciptakan nuansa misterius tanpa menjadikan mereka monster.
- **Peran di EP02:** Menyambut keluarga (`S02`), berdiri diam sebagai siluet di luar jendela malam pertama (`S05`), berdatangan memperingatkan/menyuruh keluar pada malam ketiga (`S12`).
- **Kebutuhan Animasi:** Idle (kaku), Walk lambat, Turn, Look, Carry lantern, Group movement (formasi berdiri).

### G. Dua Bayangan Tambahan (`S13` — `New / Required — P0`, *Tanpa Desain Fisik Final*)
- **Aturan Tahap Ini:** **Tidak** dibuat sebagai model karakter terpisah atau diberi desain final/identitas di EP02.
- **Representasi:** Hanya berupa **2 siluet/bayangan datar** tambahan di dinding pada `S13` bersama 4 bayangan keluarga sehingga total terbaca **tepat 6 bayangan**.

---

## 3. Ringkasan Matriks Peran Karakter per Adegan

| Karakter | S01 | S02 | S03 | S04 | S05 | S06 | S07 | S08 | S09 | S10 | S11 | S12 | S13 | S14 | S15 | S16 |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **Ari** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Lina** | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Ayah** | ✓ | ✓ | ✓ | – | – | ✓ | – | ✓ | – | – | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Ibu** | ✓ | ✓ | ✓ | – | – | – | ✓ | ✓ | – | – | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Warga Tua** | – | – | ✓ | – | ops | – | – | – | – | – | – | ops | – | – | – | – |
| **Warga Desa** | – | ✓ | – | – | ✓ | – | – | – | – | – | – | suara/siluet | – | – | – | – |
| **2 Bayangan Asing** | – | – | – | – | – | – | – | – | – | – | – | – | ✓ | – | – | – |

*(Keterangan: `✓` = hadir aktif, `ops` = opsional siluet/latar, `–` = tidak tampil.)*
