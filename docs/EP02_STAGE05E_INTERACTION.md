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

- `npm test`: **411/411 lulus** (fase 1: 15 test, fase 2: 12 test).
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

## Masalah terbuka

- **Kaca depan menutupi bukaan pintu:** satu panel kaca `x -4,5..4,5`, `y 1,2..2,8` di `house.js` menutupi bukaan pintu pada ketinggian badan. Perilakunya sudah terlihat di navigasi (rute tertutup karena kaca), dan kemungkinan juga secara visual. Ini bukan perubahan yang saya buat karena Stage 05E tidak meminta perubahan desain jendela depan, tetapi perlu diperiksa.
- Titik berdiri luar dan dalam pintu mengikuti posisi gagang; apakah cocok dengan layout teras perlu verifikasi visual.
