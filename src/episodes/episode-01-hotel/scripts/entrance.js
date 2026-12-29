// Sambungan EV-01 -> EV-02: Ari membuka pintu utama, keduanya masuk, pintu menutup di belakang mereka.
import { toLobby } from '../environment/hotelPlan.js';
const A = 'ari', L = 'lina';
const walk = (at, actor, x, z, gait = 'jalan') => ({ at, actor, walk: [x, z, gait] });
const cut = (at, from, look, fov) => ({ at, shot: { from, look, fov } });

export function directEntrance(e) {
  const t = e.duration;
  const last = e.steps.filter((s) => s.shot?.front).sort((a, b) => b.at - a.at)[0]; // close-up penutup -> dua tokoh
  // beri ruang pada shot dialog: di teras, close-up memotong kepala dan tangan
  const roomy = e.steps.map((s) => (s === last ? { ...s, shot: { from: [3.8, 3, 25.2], look: [0.1, 1.7, 21.2], fov: 40 } } : s.shot?.front ? { ...s, shot: { ...s.shot, distance: Math.max(3.6, s.shot.distance) } } : s));
  return { ...e, duration: t + 16, steps: [...roomy,
    cut(t, [5.5, 3.8, 29], [0, 2.3, 17.5], 40),
    walk(t + 0.2, A, 0.75, 16.95), walk(t + 0.8, L, -1.1, 19.2),
    cut(t + 4, [-2.7, 2.6, 17.4], [0.45, 1.8, 16.7], 36),
    { at: t + 4.4, actor: A, press: [0.3, 1.75, 16.5] },
    { at: t + 5.2, world: 'doorOpen', sfx: ['door-creak', 0.5] },
    cut(t + 7, [3.8, 3.6, 25], [0, 2.3, 16.5], 40),
    walk(t + 7.2, A, 0.6, 8), walk(t + 8.4, L, -0.6, 17), walk(t + 10.4, L, -0.6, 9.5),
    // kamera ikut masuk lewat pintu yang sama; EV-02 meneruskan dari titik ini
    { at: t + 10.6, shot: { enter: true, from: [0, 3.1, 15.8], to: [0, 3.4, 14.6], look: [0, 1.6, -8.3], fov: 44 } },
    { at: t + 13.4, world: 'doorClose', sfx: ['door-handle', 0.6] },
  ] };
}

/** EV-02 dibuka dari dalam lobi: pintu terbuka, keduanya melangkah masuk, pintu menutup. */
export function directArrival(e) {
  const lead = 8;
  return { ...e, duration: e.duration + lead, steps: [
    // posisi dan kamera = akhir EV-01, dipetakan ke koordinat lobi
    { at: 0, actor: A, place: [...toLobby(0.6, 8), Math.PI] }, { at: 0, actor: L, place: [...toLobby(-0.6, 9.5), Math.PI] },
    { at: 0, world: 'doorIsOpen' },
    { at: 0, shot: { from: [0, 2.8, 20.9], to: [-1.8, 3.2, 3], look: [0, 1.0, -2], fov: 44 } },
    walk(0.8, A, -1, 2), walk(2.2, L, 1.2, 3),
    { at: 6.6, world: 'doorClose', sfx: ['door-handle', 0.6] },
    ...e.steps.map((s) => ({ ...s, at: s.at + lead })),
  ] };
}
