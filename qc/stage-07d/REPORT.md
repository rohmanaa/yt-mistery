# Stage 07D

## Perubahan
- `runArm.js`: batas ayunan lengan atas dan tekukan siku saat lari, bahu sedikit berputar keluar (aktif hanya untuk Lina lewat `style.runArm`).
- `senseRun.js` + `SixthSenseSystem.js`: indra keenam ditumpangkan di atas lari. Lemah/sedang: tetap berlari. Kuat: bereaksi 1,4 dtk, lalu berhenti dan masuk Sensing. Saat diam/berjalan: perilaku lama.
- `FacialExpression.js`: `blendExpression`; alis panik.
- `runMood.js`: panik lebih lengkap; intensitas, durasi, gerak kepala; bisa dipakai saat diam/berjalan.
- `SecondaryMotion.js`: rambut panjang tertinggal saat kepala berputar, bereaksi saat lari/berhenti.
- `rig.html`: kontrol ekspresi dan reset.

## Verifikasi
- Tes: 59 lulus (53 lama tanpa perubahan + 6 baru).
- Kaki (UpperLeg, LowerLeg, Foot) dan tinggi pinggul saat sprint: identik dengan fdf2bb9 (lina, ari, attendant; normal, takut, panik; 6 dtk).
- Console rig.html: tanpa error.
- Ditinjau visual dari frame diam: lengan Lina (8 fase, 3 sudut, `frames/lina-arms-*.png`), panik, indra kuat, indra sedang, rambut.

## BELUM SELESAI
- Setelah berhenti karena indra kuat (pose Sensing lama), buku catatan Lina masih terangkat dekat dagu di sudut 3/4. Perbaikan lengan hanya berlaku saat lari.

## BELUM DIVERIFIKASI
- Toleh kepala pada indra sedang tampak halus saja di GIF karena sumber hampir di depan; sumber di samping belum diuji visual.
- Kelancaran gerak GIF pada kecepatan normal (hanya frame diam yang ditinjau).
- GIF ari panik, attendant, indra lemah, transisi: dirender, belum ditinjau.
- Rambut menembus bahu saat menoleh penuh: tidak diukur.
- Indra keenam saat diam/berjalan: diuji otomatis saja, tanpa GIF.
- Tampilan di perangkat/browser asli.
