// Sambungan EV-04 -> EV-05: ke pintu 307, pakai kartu, buka, masuk, lalu terlihat datang dari dalam kamar.
const A = 'ari', L = 'lina';
const walk = (at, actor, x, z, gait = 'jalan') => ({ at, actor, walk: [x, z, gait] });
const cut = (at, from, look, fov) => ({ at, shot: { from, look, fov } });
export const EXIT = 15, ENTER = 9;

/** Tambahan di akhir EV-04. Pintu 307 lorong ada di (-2, 0, -23). */
export function directLeaveCorridor(e) {
  const t = e.duration;
  return { ...e, duration: t + EXIT, steps: [...e.steps,
    { at: t, actor: A, card: true },
    cut(t, [0.3, 2.35, -21.3], [-2, 2.15, -23], 34), // nomor 307, sebelum mereka sampai
    walk(t + 0.2, A, -1.05, -23.3), walk(t + 0.9, L, -0.35, -21.6),
    cut(t + 2.4, [1.3, 2.7, -14.5], [-1.4, 1.6, -23], 40), { at: t + 5.4, actor: A, look: [-3, 1.6, -23.3] },
    cut(t + 5.8, [0.4, 2.3, -20.6], [-1.8, 1.4, -23.4], 40), { at: t + 6.2, actor: A, press: [-1.72, 1.3, -23.45], sfx: ['door-handle', 0.6] },
    { at: t + 7.4, world: 'doorOpen', sfx: ['door-creak', 0.6] },
    walk(t + 8.8, A, -3.1, -23), walk(t + 10, L, -1.2, -22.9), walk(t + 11.6, L, -3, -23),
    cut(t + 9.6, [1.5, 2.6, -19.8], [-2.2, 1.4, -23], 44),
    { at: t + 13.8, world: 'doorClose' },
  ] };
}

/** Awal EV-05: kamera di dalam kamar menghadap pintu; keduanya berakhir di posisi awal adegan. */
export function directEnterRoom(e) {
  return { ...e, duration: e.duration + ENTER, steps: [
    { at: 0, visible: ['attendant', false] }, { at: 0, actor: A, place: [-4.8, 3], card: true }, { at: 0, actor: L, place: [-5.8, 3] },
    cut(0, [0.2, 2.4, 4], [-4.2, 1.35, 2.95], 44),
    { at: 0.3, world: 'doorOpen', sfx: ['door-creak', 0.5] },
    walk(1.2, A, -2.5, 2.9), walk(2.4, L, -4.4, 3), walk(3.6, A, 1.1, 1.4), walk(4.2, L, -2.6, 2.9),
    walk(6.4, L, -0.8, 2),
    cut(5.6, [3.1, 3, 3.9], [-2.2, 1.2, 2.2], 50),
    { at: 7.6, world: 'doorClose', sfx: ['door-handle', 0.5] },
    { at: ENTER - 0.3, actor: A, look: [3.94, 1.6, -1] }, { at: ENTER - 0.3, actor: L, look: [-0.8, 1.6, -4] },
    ...e.steps.map((s) => ({ ...s, at: s.at + ENTER })),
  ] };
}
