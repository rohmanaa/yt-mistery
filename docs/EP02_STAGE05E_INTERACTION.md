# EP02 Stage 05E: interaksi lingkungan dan kontinuitas spasial (rumah Ari)

Lingkup: rumah Ari. Lokasi lain (warung, pos ronda, sawah, sungai, jembatan, hutan) dan objek lain belum dikerjakan.

## Fase 1: pintu depan

- `environment/interaction/doors.js`: `wrapDoor()` membungkus pivot pintu dari `house.js` menjadi objek `Door` dari `components/environment/builders.js`. Kontrak sama dengan `Interaction.js` (`value`, `target`, `apply`, `frame.pivot`, `handle`, `passable`, `dir`). Hook suara `onEvent`, status collision, `dispose()`.
- `environment/interaction/registry.js`: `InteractionRegistry` dengan ID stabil, posisi, yaw, jangkauan, orientasi wajib. `nearest()` dan `canUse()` dipanggil saat diminta.
- `environment/interaction/houseDoors.js`: `ari.pintu-depan`. Gagang di 46% tinggi pintu (`h*0.46 - h/2` relatif pivot, karena pivot di tengah tinggi daun). Titik berdiri di lantai 0,6 m di depan gagang.

## Fase 2: jendela, tirai, sakelar, navigasi

- `windows.js`: dua shutter jendela belakang (`house.shutters`) sebagai `ari.jendela-belakang-kiri` dan `-kanan`. Keduanya berayun keluar (ke -z), sudut berlawanan tanda sesuai sisi. Gagang di 1,5 m, jangkauan 1,8 m.
- `curtains.js`: `wrapCurtain()` dan `registerCurtains()`. Panel meluncur di rel (sumbu x) dari posisi tertutup ke posisi terbuka di luar tepi jendela. Tidak memotong geometri. `addCurtain()` di `house.js` tidak dipakai di adegan desa; tirai hanya muncul bila dipanggil secara eksplisit (showcase).
- `lightSwitch.js`: `ari.sakelar-lampu` mengatur `light.visible` lampu interior rumah. Lampu interior dicari dengan denah rumah (`houseFootprint()`), bukan bounding box grup desa, sehingga lampu jalan tidak ikut.
- `houseNav.js`: grid navigasi dari denah. Dinding diambil dari `layout.js` (tebal 0,3 m, bukaan pintu depan `|x| ≤ 0,9`). Perabot diambil dari mesh di dalam interior. Daun pintu depan menjadi rintangan hanya saat tertutup. Ambang bawah rintangan di atas `HOUSE.floor` (lantai tidak dianggap rintangan).
- `index.js`: `registerHouseInteractions()` mendaftarkan semua interaksi rumah dan menyediakan `nav()` dan `dispose()`.

## Keputusan teknis penting

- **Pivot dan gagang:** semua gagang dihitung relatif terhadap pivot, bukan relatif terhadap lantai.
- **Lampu dan pengontrol pencahayaan:** pengontrol (`lighting/controller.js`) menulis ulang intensitas setiap frame, sehingga sakelar hanya mengatur visibilitas. Ini sengaja: tidak menyentuh Stage 05C.
- **Navigasi tidak memakai mesh dinding:** mesh dinding digabung ke grup desa, dan bounding box-nya melebihi denah, sehingga filter denah membuangnya. Dinding dibaca dari denah.
- **Jangkauan dari tanah ke tinggi tangan:** karakter diukur dari titik berdiri di lantai ke gagang. Jendela punya jangkauan lebih besar (1,8 m) karena kait lebih tinggi.

## Verifikasi

- `npm test`: **434/434 lulus** (termasuk fase 5) (sebelumnya 419 sebelum fase 4) (fase 1: 15 test, fase 2: 12 test, fase 3: 8 test).
- Mutasi: rotasi pintu nol membuat dua test gagal (fase 1). Menghapus rintangan pintu tertutup membuat satu test navigasi gagal (fase 2). Setelah dikembalikan, semua lulus.
- Browser sungguhan (`interaction.html`, Chromium dari paket npm): pintu, jendela, tirai, dan lampu bisa dikendalikan. Rute luar→dalam: `false` saat pintu tertutup, `true` saat terbuka. Tidak ada error di browser. Reset mengembalikan semua keadaan.
- Tangkapan layar (`qc/ep02-stage05e/`): pintu tertutup dan terbuka dari luar; bagian dalam dinding belakang dengan tirai terbuka di luar tepi jendela.

## Yang belum

- **Sakelar tanpa fade:** nyala dan mati langsung. Fade membutuhkan integrasi dengan pengontrol pencahayaan.
- **Karakter berjalan melewati pintu:** belum diuji dengan locomotion karakter (Stage 03). Rute baru dibuktikan di grid navigasi.
- **Pintu bawah tanah:** belum didaftarkan karena belum punya pivot di `house.js`. Di navigasi, pintu itu tetap dinding.
- **Validasi kamera (collision, occlusion, cakupan bidikan):** belum.
- **Preview lengkap (15 kategori) dan video:** baru beberapa tangkapan layar.
- **Lokasi lain dan objek warung, pos ronda:** belum.
- **Tangkapan layar kamera luar dan tangkapan dalam sakelar:** tidak ada visual lampu menyala yang jelas karena adegan malam sangat gelap.

## Koreksi

- Kaca depan rumah **tidak** menutupi bukaan pintu. Bounding box `x -4,5..4,5` hanya gabungan dua panel kaca di `±2,7..±4,5`; bukaan pintu berada di antaranya. Navigasi dan locomotion sudah membuktikannya.

## Fase 3: locomotion dan kamera

- `interaction-viewer.js`: karakter uji berjalan lewat `useNatural(grid)` dan `walkTo`. `placeCharacter()` menyalin posisi ke `loco.last`, karena lompatan posisi > 0,6 m dianggap teleportasi.
- `cameraCheck.js`: `lineOfSight()` (raycast kamera ke target, mengabaikan 0,4 m di sekitar target) dan `insideBox()`.
- Margin grid rumah diubah ke 0, sehingga peta pencarian dan peta tubuh karakter sama. Dengan margin 0,05 jalur menyusuri tepi dinding dan karakter dinyatakan terblokir.
- Titik berdiri pintu dipindah ke `x = 0,25` dari pusat pintu (`STAND_X`). Titik lama `x = 0,61` berada di dalam dilatasi dinding karakter.
- `tests/scenes/ep02Stage05e3.test.mjs`: test locomotion (pintu tertutup, masuk dan keluar saat terbuka, tidak menembus rintangan) dan kamera (termasuk kontrol negatif yang harus terhalang dinding).

## Batasan rendering

- Satu snapshot adegan village memakan 16–65 detik di SwiftShader, dan ukuran resolusi hampir tidak mengubahnya. Video 60 frame tidak bisa direkam dalam satu sesi. Preview spesifikasi (15 kategori) belum selesai.
- Video jalan Ari masuk lewat pintu: `qc/ep02-stage05e/video/walk-ari-pintu-depan.mp4` (8 frame, ~1 detik per frame, tidak halus). Frame terakhir menunjukkan Ari berdiri di dalam rumah setelah melewati pintu yang terbuka. Ukuran kanvas 1264x711, bukan 320x180 seperti di URL.

## Masalah terbuka

- Sakelar lampu belum memiliki fade.
- Pintu bawah tanah belum didaftarkan karena belum punya pivot di `house.js`.
- Lokasi lain (warung, pos ronda, sawah, sungai, hutan) dan objek warung belum dikerjakan.
- Titik berdiri luar dan dalam pintu mengikuti posisi gagang; apakah cocok dengan layout teras perlu verifikasi visual.

## Fase 4: warung Bu Sari

- **Tidak ada pintu.** Fasad warung terbuka dengan kanopi merah-putih dan depannya lapang. Tidak ada pivot yang bisa dibuka, dan saya tidak membuat pintu baru.
- `environment/interaction/warung.js`: sembilan titik interaksi (etalase, rak belakang, meja kasir, dua kursi, bangku, tong dan karung untuk diambil, peti untuk diletakkan). Setiap titik punya ID, tipe, posisi dunia, yaw, jangkauan 1,6 m, arah wajib, hook animasi, dan kategori collision.
- **Konversi koordinat:** `localToWorld` memakai rumus yang sama dengan `lighting/practicals.js` (`X = o.x + lx·cos(ry) + lz·sin(ry)`, `Z = o.z − lx·sin(ry) + lz·cos(ry)`). Dinding belakang tidak bisa diverifikasi dengan bounding box karena geometri warung digabung ke mesh desa.
- `tests/scenes/ep02Stage05e4.test.mjs`: 8 test (konversi, registrasi, jangkauan dan arah, arah yaw, titik berdiri, tidak ada geometri baru, cleanup).
- Penanda debug di showcase (kotak merah = objek, hijau = titik berdiri). Cahaya ambient debug hanya aktif saat penanda dinyalakan.

**Batasan verifikasi:** dari sudut depan, penanda etalase dan rak berada di belakang kanopi sehingga tidak bisa dibedakan dari visual. Dari atas, atap menutupi interior. Jadi penempatan per objek baru dibuktikan oleh rumus dan konvensi proyek, belum oleh tangkapan layar yang jelas.

**Belum:** pengecekan visual per objek (perlu potongan atap atau kamera yang tidak terhalang), dan titik berdiri belum diuji dengan locomotion karakter.

## Fase 5: pintu basement

- `environment/interaction/basement.js`: membungkus pivot `house.doors.hidden` yang sudah ada di `house.js` (engsel di `(-6, _, -8,35)`, daun 1,1 m). Tidak ada pivot baru, tidak ada geometri baru. Arah bukaan ke dalam rumah (`dir = -1`).
- `ari.pintu-basement`: tipe `door`, jangkauan 1,6 m, arah wajib menghadap -x dari dalam rumah, collision `door`.
- `houseNav.js`: bukaan basement dimodelkan. Dinding kiri dipisah di lubang; daun tertutup menutupnya lagi.
- `index.js`: basement terdaftar di `registerHouseInteractions`, dan ikut `dispose()`.
- `tests/scenes/ep02Stage05e5.test.mjs`: 7 test (engsel tetap, arah bukaan, collision, jangkauan dan arah, navigasi, locomotion Ari, stabilitas mesh, cleanup). Mutasi pada nav membuat dua test gagal.
- Preview: `qc/ep02-stage05e/05-basement-tertutup.png` dan `06-basement-terbuka.png`. Daun berubah posisi dan lubang terbuka.

**Batasan:** tidak ada ruang basement atau tangga di geometri. Di balik lubang hanya kegelapan. Navigasi 2D tidak memeriksa tinggi kepala, padahal lubang hanya 1,7 m. Karakter dewasa bisa menabrak ambang jika benar-benar melewatinya.
