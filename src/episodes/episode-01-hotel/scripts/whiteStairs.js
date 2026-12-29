// EV-08: pintu terbuka, mereka masuk dan menaiki tangga tersembunyi sebelum kilatan putih.
// Dialog penutup dimajukan 4 detik untuk memberi tempat; durasi event tidak berubah.
const walk = (at, actor, x, z) => ({ at, actor, walk: [x, z, 'jalan pelan'] });
const climb = (at, actor) => ({ at, actor, climb: { z0: -6.3, slope: 0.6 } });

export function directWhiteStairs(e) {
  const kept = e.steps.filter((s) => !(s.at >= 37.4 && (s.shot || s.walk || s.world)))
    .map((s) => (s.at >= 26 && s.at < 37.4 ? { ...s, at: s.at - 4 } : s));
  return { ...e, steps: [...kept,
    { at: 32.4, world: 'whiteOpen', sfx: ['door-creak', 0.4] },
    { at: 32.6, shot: { from: [0.3, 2.2, 0.6], look: [0, 1.5, -6], fov: 42 } },
    walk(33, 'ari', -0.42, -8.8), walk(33.4, 'lina', 0.45, -8.3), climb(33, 'ari'), climb(33.4, 'lina'),
    { at: 37.6, shot: { from: [0.05, 2, -6.05], to: [0.05, 2.3, -6.5], look: [0, 2.2, -9], fov: 58 } },
  ].sort((a, b) => a.at - b.at) };
}
