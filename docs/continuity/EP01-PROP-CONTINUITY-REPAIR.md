# Perbaikan kontinuitas prop EP01 — SEBAGIAN
Akar masalah "kertas melayang": kartu HUD `page` di atas layar (buku tamu di EV-00 dan EV-05, kartu denah/indikator di bridges). Semua kartu berjudul disaring di timeline.js; kilatan putih dan layar hitam tetap.
Berubah: props/guestBook.js (baru), environment/rooms.js, scripts/guestBookScene.js (baru), scripts/timeline.js, systems/AudioManager.js (pageTurn), tes story dan guestBook.
Selesai: buku tamu fisik, insert denah dinding, tanpa kartu HUD. Belum: empat langkah, telunjuk menelusuri denah, audit brosur dan inventaris semua scene.

| Prop | Diperoleh | Status |
|---|---|---|
| Kunci 307 | resepsi (keyHandoff) | tidak diaudit ulang |
| Brosur | resepsi | belum diaudit |
| Buku tamu | meja 307 | tetap di meja |
| Peta dinding | 307 | diperlihatkan |
| Senter, buku merah | sejak awal | tidak diubah |
