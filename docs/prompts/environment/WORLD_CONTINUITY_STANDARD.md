# World Continuity Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Satu dunia yang konsisten: geometri, koordinat, properti, pintu, jendela, cahaya, dan posisi karakter antar adegan.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- EP02: satu master world Desa Sukamukti dengan tata letak dan `groundY` di `environment/layout.js`: [Desa Sukamukti](../../EP02_VILLAGE_SUKAMUKTI.md).
- Registry interaksi (pintu, jendela, tirai, sakelar) dan navigasi rumah.
- EP01: [kontinuitas properti](../../continuity/EP01-PROP-CONTINUITY-REPAIR.md).
- Belum ada ruang bawah tanah dan tangga di geometri EP02 (hanya pintu).

## Persyaratan teknis (standar wajib)
- Satu sumber koordinat; jangan menduplikasi lokasi per adegan.
- Identitas properti dan pivot pintu tetap.
- Versi desa rusak memakai tata letak yang sama dengan versi ramah.
- Posisi dan hadap karakter diteruskan antar adegan.

## Persyaratan visual (standar wajib)
- Posisi pintu dan jendela sama dari dalam dan luar.
- Properti tidak muncul atau hilang tanpa penjelasan.
- Jendela belakang tetap di sisi yang sama sepanjang EP02.

## Pertimbangan implementasi
- Geometri yang hilang dilaporkan, bukan ditutupi kamera.

## Disarankan untuk masa depan (BELUM ada)
- Ruang bawah tanah dan tangga EP02.

## Validasi
- Telusuri dari kedua sisi tiap pintu; cek rute navigasi.
- Matriks kontinuitas per adegan.

## Kegagalan umum
- Pintu membuka ke dinding.
- Lorong berbeda setelah potongan.
- Benda melayang.

## Acuan terkait
- [Camera](../visual/CAMERA_STANDARD.md)
- [Lighting](../visual/LIGHTING_STANDARD.md)
- [Physical Interaction](../animation/PHYSICAL_INTERACTION_STANDARD.md)
- [Risiko kontinuitas EP02](../../ep02_continuity_and_risk.md)
- [Prompt induk 05](../../master-promopt%28important%29/05-ENVIRONMENT-AND-SPATIAL-CONTINUITY.md)
