// Jembatan antar lokasi: indikator lift, potongan denah, dan berjalan ke pintu putih.
const lift = (title, note, floor) => ({ title, today: note, rows: [['LANTAI', floor]] });
const append = (event, seconds, steps) => ({ ...event, duration: event.duration + seconds, steps: [...event.steps, ...steps(event.duration)] });

const BRIDGES = {
  'EV-06': (e) => {
    const map = { title: 'DENAH', today: 'garis turun dari 307', rows: [['307', '↓'], ['RUANG BAWAH', 'panel listrik']] };
    return append({ ...e, steps: [{ at: 0, page: map, for: 2.8 }, ...e.steps] }, 3.6, (at) => [
      { at, page: lift('INDIKATOR LIFT', 'gedung ini hanya tiga lantai', '3'), for: 1.3 },
      { at: at + 1.3, page: lift('INDIKATOR LIFT', 'gedung ini hanya tiga lantai', '4'), for: 2.2 } ]);
  },
  // EV-07 -> EV-08: menjauh dari 404, melihat cahaya di ujung lorong, berbalik, lalu berjalan ke sana
  'EV-07': (e) => append(e, 12.5, (at) => [
    { at, shot: { from: [1.7, 2.3, -11.4], look: [0, 1.5, -16.5], fov: 46 } }, { at, actor: 'ari', look: [0, 1.8, -20] }, { at, actor: 'lina', look: [0, 1.8, -20] },
    { at: at + 1.4, world: 'whiteGlow' }, { at: at + 2, actor: 'lina', look: [0, 1.8, 4] }, { at: at + 2.2, mood: ['lina', 'penasaran'] },
    { at: at + 2.6, shot: { face: 'lina', turn: 0.3, distance: 2.3, fov: 38 } }, { at: at + 4.4, actor: 'ari', look: [0, 1.8, 4] },
    { at: at + 5.6, shot: { from: [0.3, 2.9, -19.6], to: [0.3, 2.8, -18.4], look: [0, 1.4, 0], fov: 46 } },
    { at: at + 5.8, actor: 'ari', walk: [-0.5, -1.5] }, { at: at + 6.2, actor: 'lina', walk: [0.7, -2.1] },
    // dari depan: keduanya mendekat, pintu 404 tertinggal di belakang dan tetap tertutup
    { at: at + 8.8, shot: { from: [0.25, 2.5, 1.5], to: [0.25, 2.45, 2.4], look: [0, 1.6, -20], fov: 34 } } ]),
  'EV-08': (e) => append({ ...e, steps: [{ at: 0.1, actor: 'ari', walk: [-0.5, -3.6] }, { at: 0.2, actor: 'lina', walk: [0.9, -3.2] }, ...e.steps] }, 4.5, (at) => [
    { at, shot: 'medium' }, { at, actor: 'ari', walk: [-0.5, -4.4, 'jalan pelan'] }, { at: at + 0.3, actor: 'lina', walk: [0.7, -4, 'jalan pelan'] },
    { at: at + 3.2, page: { white: true }, for: 6 } ]),
};
export const bridge = (event) => BRIDGES[event.id]?.(event) ?? event;
