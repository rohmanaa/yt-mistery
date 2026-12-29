// Sambungan EV-04 -> EV-05: ke pintu 307, pakai kartu, buka, masuk, lalu terlihat datang dari dalam kamar.
import { toRoom307 } from '../environment/hotelPlan.js';
const A = 'ari', L = 'lina';
const walk = (at, actor, x, z, gait = 'jalan') => ({ at, actor, walk: [x, z, gait] });
const cut = (at, from, look, fov) => ({ at, shot: { from, look, fov } });
export const EXIT = 12, ENTER = 9;

/** Tambahan di akhir EV-04. Pintu 307 lorong ada di (-2, 0, -23). */
export function directLeaveCorridor(e) {
  const t = e.duration;
  return { ...e, duration: t + EXIT, steps: [...e.steps,
    { at: t, actor: A, card: true },
    cut(t, [0.3, 2.35, -21.3], [-2, 2.15, -23], 34), // nomor 307, sebelum mereka sampai
    walk(t + 0.2, A, -1.05, -23.3), walk(t + 0.9, L, -0.35, -21.6),
    cut(t + 2.4, [1.3, 2.7, -14.5], [-1.4, 1.6, -23], 40), { at: t + 5.4, actor: A, look: [-3, 1.6, -23.3] },
    cut(t + 5.8, [-0.9, 2.5, -25.6], [-1.6, 1.3, -23.3], 40), { at: t + 6.2, actor: A, press: [-1.72, 1.3, -23.45], sfx: ['door-handle', 0.6] },
    { at: t + 7.4, world: 'doorOpen', sfx: ['door-creak', 0.6] },
    // EV-04 berakhir di ambang: keduanya masuk dalam satu gerakan yang diteruskan EV-05
    walk(t + 7.6, L, -0.95, -22.4),
  ] };
}

/**
 * Awal EV-05: lanjutan langsung dari EV-04. Posisi dan kamera sama persis (dipetakan lewat hotelPlan.js),
 * lalu kamera melewati bukaan pintu yang sama di belakang Ari dan Lina.
 */
export function directEnterRoom(e) {
  const [ax, az] = toRoom307(-1.05, -23.3), [lx, lz] = toRoom307(-0.95, -22.4);
  return { ...e, duration: e.duration + ENTER, steps: [
    { at: 0, visible: ['attendant', false] }, { at: 0, actor: A, place: [ax, az, Math.PI / 2], card: true }, { at: 0, actor: L, place: [lx, lz, 1.1] },
    { at: 0, world: 'doorIsOpen' },
    { at: 0, shot: { from: [-6.75, 2.3, 0.6], to: [-6.7, 2.55, 2.7], look: [-4.55, 1.4, 3.4], fov: 40 } },
    walk(0.3, A, -2.6, 2.95), walk(1.2, L, -4.7, 3), walk(3.2, A, 1.1, 1.4), walk(3.4, L, -2.6, 2.9), walk(5.8, L, -0.8, 2),
    { at: 3.4, shot: { from: [-6.4, 2.5, 2.9], to: [-3.3, 2.4, 3], look: [0.5, 1.2, 1.6], fov: 46 } },
    cut(6.4, [3.1, 3, 3.9], [-2.2, 1.2, 2.2], 50),
    { at: 7.8, world: 'doorClose', sfx: ['door-handle', 0.5] },
    { at: ENTER - 0.3, actor: A, look: [3.94, 1.6, -1] }, { at: ENTER - 0.3, actor: L, look: [-0.8, 1.6, -4] },
    ...e.steps.map((s) => ({ ...s, at: s.at + ENTER })),
  ] };
}
