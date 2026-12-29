// EV-08: pintu terbuka, mereka masuk dan menaiki tangga tersembunyi sebelum kilatan putih.
// Dialog penutup dimajukan 4 detik untuk memberi tempat; durasi event tidak berubah.
const walk = (at, actor, x, z) => ({ at, actor, walk: [x, z, 'jalan pelan'] });
const climb = (at, actor) => ({ at, actor, climb: { z0: -6.3, slope: 0.6 } });

export function directWhiteStairs(e) {
  const kept = e.steps.filter((s) => !(s.at >= 37.4 && (s.shot || s.walk || s.world)) && !(s.shot && s.at > 12 && s.at < 37.4))
    .map((s) => (s.at >= 26 && s.at < 37.4 ? { ...s, at: s.at - 4 } : s));
  const cut = (at, from, look, fov) => ({ at, shot: { from, look, fov } });
  const reaction = (at) => ({ at, shot: { face: 'lina', turn: 0.5, distance: 2.4, rise: 0.25, fov: 38 } });
  return { ...e, steps: [...kept,
    reaction(16.9), // "Lebih… sepi."
    cut(20.4, [0.9, 2.3, 0.2], [-0.4, 1.6, -3.4], 36),
    cut(23.9, [0.6, 2.2, -3.4], [-0.2, 1.8, -6], 40), // pintu yang renggang
    reaction(26.5), // Lina mendengar derit, lalu "Kita jalan bersama."
    { at: 32.4, world: 'whiteOpen', sfx: ['door-creak', 0.4] },
    { at: 32.6, shot: { from: [0.3, 2.2, 0.6], look: [0, 1.5, -6], fov: 42 } },
    walk(33, 'ari', -0.42, -8.8), walk(33.4, 'lina', 0.45, -8.3), climb(33, 'ari'), climb(33.4, 'lina'),
    { at: 38.6, shot: { from: [0.05, 2.5, -5.5], to: [0.05, 2.7, -6], look: [0, 2, -9], fov: 56 } },
  ].sort((a, b) => a.at - b.at) };
}
