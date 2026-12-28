// Jembatan antar lokasi: indikator lift, potongan denah, dan berjalan ke pintu putih.
const lift = (title, note, floor) => ({ title, today: note, rows: [['LANTAI', floor]] });
const append = (event, seconds, steps) => ({ ...event, duration: event.duration + seconds, steps: [...event.steps, ...steps(event.duration)] });

const BRIDGES = {
  'EV-03': (e) => append(e, 3.6, (at) => ['1', '2', '3'].map((n, i) => ({ at: at + i * 1.1, page: lift('LIFT', 'naik', n), for: 1.15 }))),
  'EV-06': (e) => {
    const map = { title: 'DENAH', today: 'garis turun dari 307', rows: [['307', '↓'], ['RUANG BAWAH', 'panel listrik']] };
    return append({ ...e, steps: [{ at: 0, page: map, for: 2.8 }, ...e.steps] }, 3.6, (at) => [
      { at, page: lift('INDIKATOR LIFT', 'gedung ini hanya tiga lantai', '3'), for: 1.3 },
      { at: at + 1.3, page: lift('INDIKATOR LIFT', 'gedung ini hanya tiga lantai', '4'), for: 2.2 } ]);
  },
  'EV-08': (e) => append(e, 4.5, (at) => [
    { at, shot: 'medium' }, { at, actor: 'ari', walk: [-0.5, -4.4, 'jalan pelan'] }, { at: at + 0.3, actor: 'lina', walk: [0.7, -4, 'jalan pelan'] },
    { at: at + 3.2, page: { white: true }, for: 6 } ]),
};
export const bridge = (event) => BRIDGES[event.id]?.(event) ?? event;
