// EV-05: Ari mendekati buku, membuka sampul, membalik halaman, membaca. Tanpa kartu di layar.
// tepi bebas sampul (engsel di z=0, buku di [3.35, 1.09, 0]): naik setengah lingkaran dari +z ke -z
const arc = (y, r, x) => [0, 0.25, 0.5, 0.75, 1].map((k) => [x, y + Math.sin(Math.PI * k) * r * 0.8, Math.cos(Math.PI * k) * r]);
const COVER_ARC = arc(1.24, 0.46, 3.22), LEAF_ARC = arc(1.23, 0.42, 3.25);
export function guestBookScene(e) {
  const from = 78, to = 99;
  // posisi baca yang sama dengan saat buku dulu diambil, agar langkah sesudahnya tidak berubah
  const steps = e.steps.map((s) => (s.pick ? { at: s.at, actor: 'ari', walk: [2.4, 0] } : s)).filter((s) => !(s.at >= from && s.at < to && (s.shot || (s.actor === 'ari' && (s.walk || s.look)))));
  // sesudah "tidak ada pintu di dinding ini": denah, lalu pintu kedua sebagai buktinya
  const kept = steps.filter((s) => !(s.shot && s.at >= 66.9 && s.at < 74.4));
  steps.length = 0; steps.push(...kept);
  const cut = (at, f, look, fov) => ({ at, shot: { from: f, look, fov } });
  steps.push(
    cut(66.9, [-0.6, 2.3, 0.9], [-3.9, 1.5, -1.6], 46),
    cut(68.6, [1.9, 2.5, -0.6], [3.94, 2.2, -1.9], 36),
    cut(71.4, [0.2, 2.2, -0.2], [-3.95, 1.4, -1.6], 40),
    // Ari tetap di sisi aman ranjang; perintah ini juga mencegah reaksi otomatis membawanya menembus kasur
    { at: 29.2, actor: 'ari', walk: [2.2, 0.7] },
    // denah dinding diperlihatkan sebelum Ari menyimpulkan apa pun
    cut(22.6, [1.9, 2.5, -0.6], [3.94, 2.2, -1.9], 36),
    cut(78, [0.6, 2.7, 2.6], [3.2, 1.2, 0], 44), { at: 78.2, actor: 'ari', walk: [2.55, 0.1] },
    { at: 82.2, actor: 'ari', look: [3.4, 1.1, 0.1] },
    cut(83, [4.3, 2.6, -1.0], [3.0, 1.3, 0], 42), // dari seberang meja: buku di depan, wajah dan tangan Ari terlihat // tangan memegang tepi sampul dan mengikutinya sampai rebah, lalu membalik lembar
    { at: 83.3, actor: 'ari', trace: { path: COVER_ARC, seconds: 1.7 } }, { at: 84, world: 'bookOpen', sound: 'pageTurn' },
    { at: 85.8, actor: 'ari', trace: { path: LEAF_ARC, seconds: 1.3 } }, { at: 86.3, world: 'bookFlip', sound: 'pageTurn' }, { at: 87.4, world: 'bookFlip', sound: 'pageTurn' },
    { at: 89.2, shot: { face: 'lina', turn: 0.3, distance: 2.8, fov: 38 } }, // reaksi Lina saat bertanya
    // sudut pandang mata Ari: badannya tidak ikut digambar selama sisipan ini
    cut(92.4, [3.03, 2.3, 0.01], [3.37, 1.12, 0.01], 46), { at: 92.4, visible: ['ari', false] }, { at: 96.4, visible: ['ari', true] },
    cut(96.4, [0.8, 2.5, 2.2], [2.2, 1.4, 0], 44),
  );
  return { ...e, steps: steps.sort((a, b) => a.at - b.at) };
}
