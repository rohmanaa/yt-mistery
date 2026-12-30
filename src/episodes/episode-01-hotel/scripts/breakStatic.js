// Memecah dua framing yang terlalu lama diam. Hanya menambah potongan kamera: dialog dan durasi tetap.
const cut = (at, shot) => ({ at, shot });
const EXTRA = {
  // teras: saat Lina bicara soal lampu, tunjukkan jendelanya, lalu reaksi Ari
  'EV-01': [cut(10.6, { from: [9, 10, 31], to: [9, 10.6, 29], look: [9, 14.3, 16], fov: 22 }), cut(13.2, { front: 'ari', distance: 4.6 })],
  // meja resepsionis: kamera mendekat pelan, lalu reaksi Ari
  'EV-02': [cut(62.82, { from: [-2.3, 3.6, -5], to: [-2.4, 3.35, -5.2], look: [-2.7, 1.75, -6.5], fov: 36 }), cut(66.6, { from: [-0.5, 2.5, -5.2], to: [-0.8, 2.4, -5.4], look: [-2.75, 1.7, -6.4], fov: 38 })],
};

export function breakStatic(e) {
  const extra = EXTRA[e.id];
  if (!extra) return e;
  // cut bawaan pada detik yang sama diganti, bukan ditumpuk
  const steps = e.steps.filter((s) => !(s.shot && extra.some((x) => Math.abs(x.at - s.at) < 0.06)));
  return { ...e, steps: [...steps, ...extra].sort((a, b) => a.at - b.at) };
}
