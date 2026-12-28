# EV-03 — Adegan masuk lift
Satu set menerus: berjalan dari area resepsionis, tekan tombol panggil (IK tangan kiri), pintu buka, masuk, tombol 3, pintu tutup, indikator 1-2-3, tiba, keluar ke koridor. Tidak ada pemindahan posisi instan.
Digabung di atas d33b51d. EV-03 = 52 dtk; episode 549,6 dtk. Dialog yang ada dipertahankan; overlay indikator lift EV-03 di bridges.js diganti lift fisik (bridges.test disesuaikan); cue pintu di cues.js diselaraskan. Kartu 307 di tangan kiri Ari. Audio sintesis: tombol, motor dengan nada tegang rendah, pintu, bel.
Tes: OPS menambah 'press' dan 'card'. 110 lulus, 0 gagal. Console tanpa error saat perekaman.
Ditinjau: frame diam (frames.jpg). ev03.gif sekitar 4-5 fps, tanpa suara.
Belum: didengarkan; insert jari tidak ada (tangan voxel tanpa jari); tidak ada sistem musik; getaran lift belum dibuat; tembus pintu/dinding tidak diuji otomatis; sambungan ke EV-04 (koridor beda set) belum ditinjau; pemberian kunci di EV-02 belum ada.
