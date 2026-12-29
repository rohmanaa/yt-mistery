// Perjalanan antar lantai: kamar 307 -> lift -> B1 (EV-06) -> lift -> lantai 4 (EV-07). Tanpa kartu teks.
import { BASEMENT_LIFT, FLOOR4_LIFT, toWorld } from '../environment/liftCab.js';

const A = 'ari', L = 'lina';
const world = (at, name, sound) => ({ at, world: name, ...(sound && { sound }) });
const walk = (at, actor, x, z) => ({ at, actor, walk: [x, z] });
const cut = (at, from, look, fov) => ({ at, shot: { from, look, fov } });
const delay = (steps, by) => steps.map((s) => ({ ...s, at: s.at + by }));

/** Pembantu koordinat lokal kabin. */
function rig(place) {
  const p = (x, z) => toWorld(place, x, z);
  const v = ([x, y, z]) => { const [wx, wz] = p(x, z); return [wx, y, wz]; };
  return {
    walk: (at, actor, x, z) => walk(at, actor, ...p(x, z)),
    place: (at, actor, x, z) => ({ at, actor, place: p(x, z) }),
    look: (at, actor, x, z) => ({ at, actor, look: v([x, 1.6, z]) }),
    press: (at, x, y, z) => ({ at, actor: A, press: v([x, y, z]), sound: 'liftButton' }),
    cut: (at, from, look, fov) => cut(at, v(from), v(look), fov),
    inside: (at) => cut(at, v([-1.35, 2.7, -2.95]), v([0.35, 1.35, 0.2]), 68),
    indicator: (at) => cut(at, v([0.2, 2.2, -2.9]), v([0, 3.45, 0]), 40),
  };
}

/** EV-05, tambahan akhir: keduanya keluar kamar 307 dan menutup pintu. */
export function directLeaveRoom(e) {
  const t = e.duration;
  // lewat titik antara: jalur lurus dari meja ke pintu menembus lemari
  return { ...e, duration: t + 10.6, steps: [...e.steps,
    cut(t, [3.6, 3.1, 3.9], [-0.7, 1.1, 1.3], 50), // gerak sudah berlangsung; tidak menunggu di pintu kosong
    walk(t, A, 1.2, 1.6), walk(t + 3.2, A, -2.2, 3), walk(t + 3.4, L, 0.6, 1.9),
    cut(t + 4.6, [0.2, 2.6, 4.1], [-4.2, 1.35, 2.95], 46),
    { at: t + 5, world: 'doorOpen', sfx: ['door-creak', 0.5] },
    walk(t + 5.2, L, -2, 2.9), walk(t + 6.2, A, -5.8, 3), walk(t + 7.4, L, -5.2, 3),
    { at: t + 9.6, world: 'doorClose', sfx: ['door-handle', 0.5] },
  ] };
}

export const TRIP = 29, BACK = 12;
/** EV-06: keluar 307, naik lift, turun ke B1, investigasi (isi lama), lalu naik lift lagi. */
export function directBasementTrip(e) {
  const c = rig(BASEMENT_LIFT), t = TRIP + e.duration;
  return { ...e, duration: t + BACK, steps: [
    { at: 0, visible: ['attendant', false] }, { at: 0, music: [null, 0.3] },
    world(0, 'atFloor3'), world(0, 'floor3'), c.place(0, A, 3.3, 27), c.place(0, L, 4.2, 27.5),
    c.cut(0, [-1.5, 2.6, 21.6], [1.8, 1.3, 27], 48),
    { ...world(0.4, 'room307Open'), sfx: ['door-creak', 0.5] },
    c.walk(0.8, A, 0.3, 26.4), c.walk(1.8, L, 2.4, 27), c.walk(3.2, L, -0.4, 26.6),
    c.walk(3.6, A, 0.4, 21), c.walk(4.4, L, -0.5, 22), world(4.6, 'room307Close'),
    // lompat waktu di dalam potongan kamera: mereka masuk bingkai dari arah kamar
    c.place(5.4, A, 0.5, 8), c.place(5.4, L, -0.5, 9), c.cut(5.4, [1.4, 2.7, 1], [-0.3, 1.3, 9], 46),
    c.walk(5.5, A, 0.55, 1), c.walk(5.6, L, -0.6, 1.8),
    c.cut(9.6, [-0.9, 3, 4.9], [0.3, 1.9, 0], 48), c.press(10.8, 0.95, 1.5, 0.2),
    { ...world(11.6, 'cabOpen', 'liftDing'), sfx: ['lift-door', 0.45, 3] },
    c.walk(12.8, A, 0.6, -1.6), c.walk(13.6, L, -0.55, -2.1),
    c.inside(14.4), c.look(15.6, A, 0.6, 10), c.look(15.8, L, -0.5, 10),
    c.press(16.2, 1.5, 1.6, -0.7), world(17.2, 'cabClose'),
    world(18.8, 'atBasement'), world(18.8, 'floor2', 'liftMotor'), c.indicator(18.8),
    world(19.8, 'floor1'), world(20.8, 'floorB1', 'liftDing'),
    { ...world(21.8, 'cabOpen'), sfx: ['lift-door', 0.45, 3] }, c.cut(21.8, [-4.4, 4, 7.6], [0.2, 1.3, 0.2], 46),
    c.walk(22.8, A, 0.4, 1.6), c.walk(23.6, L, -0.4, 1.4), walk(24.8, A, -1, 1), walk(25.6, L, 1, 2.4),
    world(27.4, 'cabClose'),
    { at: TRIP - 0.3, actor: A, look: [-1, 1.6, -8] }, { at: TRIP - 0.3, actor: L, look: [1, 1.6, -8] },
    ...delay(e.steps, TRIP),
    // kembali: panel sudah menyala, lift terbuka dan menunjuk lantai yang tidak ada
    cut(t, [3.5, 3.2, 5.5], [-6.5, 1.3, -1.5], 48),
    c.walk(t + 0.2, A, 0.5, 1.1), c.walk(t + 0.9, L, -0.6, 1.8),
    { ...world(t + 3.4, 'cabOpen', 'liftDing'), sfx: ['lift-door', 0.45, 3] },
    c.walk(t + 5.8, A, 0.6, -1.6), c.walk(t + 6.6, L, -0.55, -2.1),
    c.inside(t + 7), c.look(t + 8.4, A, 0.6, 10), c.look(t + 8.6, L, -0.5, 10),
    world(t + 8.8, 'cabClose'), world(t + 10, 'floor4', 'liftMotor'), c.indicator(t + 10),
  ] };
}

export const ARRIVE = 13;
/** EV-07 dibuka di kabin: indikator 4, pintu terbuka ke lorong merah, mereka berjalan ke pintu 404. */
export function directFloor4(e) {
  const c = rig(FLOOR4_LIFT);
  return { ...e, duration: e.duration + ARRIVE, steps: [
    { at: 0, visible: ['attendant', false] },
    world(0, 'floor3', 'liftMotor'), c.place(0, A, 0.55, -1.5), c.place(0, L, -0.55, -2.1), c.look(0, A, 0.55, 10), c.look(0, L, -0.55, 10),
    c.indicator(0), world(1.4, 'floor4', 'liftDing'),
    { ...world(2.4, 'cabOpen'), sfx: ['lift-door', 0.45, 3] },
    cut(2.4, [-1.6, 2.6, -4.6], [2.2, 1.5, 1.2], 50),
    c.walk(3.2, A, 0.3, 0.9), c.walk(4, L, -0.2, 0.8), walk(5.8, A, -0.5, -12), walk(7.4, L, 0.7, -10.6),
    cut(9.2, [0.7, 2.9, 1.8], [-0.3, 1.3, -20], 46), world(10.2, 'cabClose'),
    ...delay(e.steps, ARRIVE),
  ] };
}
