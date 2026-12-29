# Refleksi dan permukaan basah (EP01)

Sumber: `environment/wetGround.js`.

- Peta genangan dari noise berbiji (DataTexture 256²): albedo lebih gelap dan roughness rendah di genangan.
- Exterior (kualitas tinggi): `Reflector` planar di bawah permukaan; `alphaMap` membuat genangan lebih tembus sehingga refleksinya jelas, bagian lembap hanya samar.
- Exterior (hemat): tanpa cermin; genangan hanya licin terhadap lampu.
- Rooftop: tanpa cermin (hemat biaya); genangan lebih samar.

Biaya: cermin merender adegan sekali lagi (640×360). FPS di perangkat asli belum diukur.
Belum ada: refleksi kaca jendela, lantai lobi, riak yang mengganggu bayangan cermin.
