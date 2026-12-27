# Stage 07F: bahasa tubuh khas dan reaksi bertahap universal

## Perubahan
- `bodyLanguage.js`: satu lapisan postur dan reaksi bertahap (kepala, bahu, torso, lengan, kaki, pulih) untuk semua state.
- Urutan mata, alis, mulut berlaku untuk semua ekspresi.
- Attendant: gerak reaksi diperkecil, alis nyaris diam, mulut netral, kedipan lambat.
- `rig.html`: mode siluet. `render.py`: 7 GIF (depan, samping, serong).

## Verifikasi
- 64 tes lulus.
- Pinggul dan kaki saat sprint identik dengan afd5856 (hash pose tiga karakter).
- Telapak di dalam kepala saat takut: Lina 46% -> 4% frame, Ari 26% -> 0%.
- Console: tidak ada error pada render terakhir yang tercatat.
- Diperiksa dari cuplikan frame: ketiga siluet berbeda.

## Belum
- GIF belum diputar dan ditinjau: kelancaran, urutan reaksi, dan snapping belum terverifikasi visual. Stage belum dinyatakan selesai.
- Tangan Lina masih dekat/menyentuh wajah saat takut.
- Telapak masih sedikit masuk ke kepala: Ari lari 2%, lari panik 5%; Lina takut 4%.
- Rambut Lina ikut membedakan siluetnya.
- Tembus antarbagian tubuh lain belum diperiksa menyeluruh.
