# Stage 08 — Other Presence / perubahan iris Lina

GIF dirender dari `rig.html` (`python3 qc/stage-08/render.py`). Kiri: close-up wajah. Kanan: seluruh tubuh tanpa pembesaran.

- `lina-eye-normal.gif`
- `lina-eye-sixth-sense.gif`
- `lina-eye-other-presence.gif`
- `lina-other-presence-full-body.gif` (berjalan → anomali → pengaruh → pulih)
- `lina-return-to-normal.gif`

Hasil: `npm test` 76/76; konsol tanpa error; iris kembali ke warna asli setelah selesai, interupsi, dan reset.

Catatan:
- Cyan dibuat agak pekat (`0x45cfe0`) supaya tidak menyatu dengan putih mata.
- Render memakai SwiftShader (tanpa bloom/pencahayaan adegan). Belum dicek visual di adegan hotel atau di perangkat asli.
- Lima jenis indra keenam lain belum punya perilaku berbeda.
- Adegan Episode 01 belum memanggil Other Presence; baris dialognya belum beraudio.
