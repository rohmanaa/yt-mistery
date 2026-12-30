> **Diselaraskan 2026-12-30:** bila dokumen ini berbeda dari `ep02_story_blueprint_final.md` atau `ep02_scene_breakdown.md`, kedua dokumen itu yang berlaku (durasi 11:00, pesan foto baru, Ayah yang menemukan foto, tanpa foto sepia). Nomor adegan lama di bawah tidak sama dengan yang baru.

# EP02 — PROP MANIFEST
## *DESA YANG TIDAK PERNAH ADA*

Daftar lengkap properti Episode 2 beserta fungsi cerita, lokasi kemunculan, status ketersediaan, dan persyaratan keterbacaan visual.

> **Catatan Verifikasi:** Isi `docs/asset-manifest/` dan `src/components/environment/` tidak dapat dibuka pada audit jarak jauh (`PERMISSION_DENIED`). Properti standar (dinding, pintu, jendela, lampu/lentera) yang disebut dalam `README.md` ditandai `Existing / Perlu Verifikasi Lokal`, sedangkan properti naratif khusus Episode 2 ditandai `New / Required`.

---

## 1. Tabel Inventaris Properti

| No | Properti | Fungsi Cerita | Lokasi / Scene | Status | Prioritas | Catatan Teknis / Teks Wajib |
| :-: | :--- | :--- | :--- | :---: | :---: | :--- |
| **1** | **Papan `DESA RANCAMAYA`** | Menetapkan identitas desa di awal & lenyap saat desa hilang. | Gerbang desa (`S01`, hilang di `S15`) | `New / Required` | **P0** | Tekstur kanvas jelas bertuliskan **`DESA RANCAMAYA`**. |
| **2** | **Mobil Keluarga** | Kendaraan kedatangan & titik pelarian akhir di jalan utama. | Jalan utama (`S15`) | `New / Required` | **P1** | Geometri voxel sederhana; lampu depan/belakang menyala redup. |
| **3** | **Koper & Barang Pindahan** | Menegaskan konteks keluarga baru pindah ke rumah tersebut. | Teras & interior rumah (`S02–S04`, `S07`) | `New / Required` | **P2** | 2–3 kotak/koper voxel prosedural dengan variasi ukuran. |
| **4** | **Lentera (Minyak / Desa)** | Sumber cahaya hangat sambutan warga & penelusuran basement Ari/Lina. | `S02–S03`, `S05`, `S10–S12` | `Existing / Perlu Verifikasi Lokal` | **P0** | Cek modul lampu/lentera di `src/components/environment/`; tambahkan *point light* hangat + pegangan karakter. |
| **5** | **Tirai Jendela** | Elemen pembangun ketegangan saat Ari mengintip tanpa membuka jendela. | Jendela belakang (`S04–S05`, `S14`) | `New / Required` | **P1** | 2 panel kain voxel tipis yang bisa digeser sedikit (`S05`) & bergoyang tertiup angin (`S14`). |
| **6** | **Foto Penghuni Lama (Sepia)** | Memberi *ticking clock* tentang malam ketiga. | Interior rumah (`S07`) | `New / Required` | **P0** | Kanvas min. `1024×1024 px`; menampilkan **5 orang** di depan rumah kayu tua + teks tepat: **`Tinggal di rumah ini sampai malam ketiga ...`** |
| **7** | **Foto Keluarga (Twist Akhir)** | *Twist* pamungkas bahwa ancaman/ikatan desa masih mengikuti mereka. | Interior mobil (`S16`) | `New / Required` | **P0** | Kanvas min. `1024×1024 px`; menampilkan **Ari, Lina, Ayah, Ibu** di depan rumah rusak + teks tepat: **`DESA INI MASIH ADA UNTUKMU. KALIAN AKAN SELALU PUNYA TEMPAT DI SINI.`** |
| **8** | **Jejak Kaki Berlumpur** | Bukti fisik langkah malam pertama yang berhenti tepat di bawah jendela belakang. | Halaman belakang (`S06`) | `New / Required` | **P0** | Decal/plane datar di atas tanah, barisan menuju jendela dan terputus tanpa jejak balik. |
| **9** | **Pintu Basement** | Gerbang rahasia yang ditemukan Lina (`S09`) dan terbuka sendiri (`S12`). | Sudut interior rumah (`S09`, `S12`) | `Existing / Needs Mod` | **P0** | Manfaatkan komponen pintu existing dengan ukuran lebih kecil, tekstur berdebu, dan engsel putar. |
| **10** | **Tangga Basement** | Transisi vertikal dari ruang aman menuju rahasia bawah rumah. | Balik pintu basement (`S10`) | `New / Required` | **P0** | Deretan balok batu/kayu menurun menuju lantai basement. |
| **11** | **Simbol Mata** | Tanda peringatan mistis kuno di ruang bawah tanah. | Dinding basement (`S10`) | `New / Required` | **P0** | Decal/kanvas dinding resolusi tinggi dengan garis melingkar gelap. |
| **12** | **Cap Telapak Tangan** | Memperkuat rasa bahaya & upaya penghuni lama menahan sesuatu. | Dinding basement (`S10`) | `New / Required` | **P0** | Decal/kanvas dinding di sekitar simbol mata & tulisan peringatan. |
| **13** | **Tulisan Peringatan Basement** | Petunjuk utama bahwa ada sesuatu yang terperangkap di bawah rumah. | Dinding basement (`S10`) | `New / Required` | **P0** | Teks tepat dan kontras terbaca: **`JANGAN BIARKAN MEREKA KELUAR`**. |
| **14** | **Dashboard Mobil** | Sumber cahaya biru dingin & bingkai kedalaman adegan terakhir. | Interior mobil (`S16`) | `New / Required` | **P1** | Panel konsol sederhana dengan indikator menyala biru redup (tanpa teks UI rumit). |

---

## 2. Standar Keterbacaan Tekstur Kunci (Close-Up QA)
Dua properti foto dan satu mural dinding merupakan tulang punggung pengungkapan cerita tanpa dialog panjang. Wajib lolos uji keterbacaan di layar ponsel (16:9):
1. **Foto Lama (`S07`):** Resolusi ≥ `1024×1024 px`, font tulisan tangan gelap di atas kertas sepia terang, *close-up hold* minimal `4–6 detik`.
2. **Mural Basement (`S10`):** Simbol mata, cap telapak tangan, dan **`JANGAN BIARKAN MEREKA KELUAR`** di-render dengan pencahayaan lentera yang tidak terlalu *blown out* atau terlalu gelap.
3. **Foto Terakhir (`S16`):** Resolusi ≥ `1024×1024 px`, kontras tinggi di bawah cahaya *dashboard* biru agar **`DESA INI MASIH ADA UNTUKMU. KALIAN AKAN SELALU PUNYA TEMPAT DI SINI.`** langsung terbaca pada pandangan pertama sebelum *cut to black*.

---

## 3. Batasan Teknis Properti
- Semua properti dibuat secara **prosedural** (Three.js geometry + `CanvasTexture`), konsisten dengan arsitektur repositori.
- Tidak mengunduh atau mengimpor aset 3D eksternal (`.glb`/`.obj`) tanpa kebutuhan mendesak dan persetujuan terpisah.
