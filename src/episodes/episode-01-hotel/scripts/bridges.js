// Jembatan antar lokasi: berjalan ke pintu putih (perjalanan lift ada di liftTrips.js).
const append = (event, seconds, steps) => ({ ...event, duration: event.duration + seconds, steps: [...event.steps, ...steps(event.duration)] });

const BRIDGES = {
  // EV-07 -> EV-08: bunyi klik dari belakang, mereka berbalik, pintu di ujung lorong terbuka, lalu berjalan ke sana
  'EV-07': (e) => append(e, 26, (at) => [
    { at, shot: { from: [1.7, 2.3, -11.4], look: [0, 1.5, -16.5], fov: 46 } }, { at, actor: 'ari', look: [0, 1.8, -20] }, { at, actor: 'lina', look: [0, 1.8, -20] },
    { at: at + 1.2, sfx: ['door-handle', 0.8] }, // pemicu: kunci dibuka, jauh di belakang
    { at: at + 1.9, actor: 'lina', look: [0, 1.8, 20] }, { at: at + 2, mood: ['lina', 'penasaran'] },
    { at: at + 2.1, shot: { face: 'lina', turn: 0.3, distance: 2.3, fov: 38 } }, { at: at + 3, actor: 'ari', look: [0, 1.8, 20] },
    // dari balik bahu mereka: pintu di kejauhan terbuka pelan
    { at: at + 4.2, shot: { from: [0.5, 2.8, -19.5], to: [0.4, 2.7, -18.4], look: [0, 1.6, 20], fov: 34 } },
    { at: at + 4.4, world: 'whiteGlow', sfx: ['door-creak', 0.6] },
    { at: at + 5.6, actor: 'lina', set: 'menunjuk' }, { at: at + 5.8, say: ['lina', 'Ada cahaya putih di ujung sana.'] },
    { at: at + 9, actor: 'ari', walk: [-0.5, 5] }, { at: at + 9.4, actor: 'lina', walk: [0.7, 4.4] },
    { at: at + 11.4, shot: { from: [0.3, 3, -19.4], to: [0.2, 2.9, -12.5], look: [0, 0.9, 2], fov: 44 } },
    // dari depan: keduanya mendekat, pintu 404 tertinggal di belakang dan tetap tertutup
    { at: at + 18, shot: { from: [0.25, 2.5, 6.5], to: [0.25, 2.45, 8.5], look: [0, 1.6, -20], fov: 34 } } ]),
  'EV-08': (e) => append({ ...e, steps: [{ at: 0.1, actor: 'ari', walk: [-0.5, -3.6] }, { at: 0.2, actor: 'lina', walk: [0.9, -3.2] }, ...e.steps] }, 4.5, (at) => [
    { at, shot: 'medium' }, { at, actor: 'ari', walk: [-0.5, -4.4, 'jalan pelan'] }, { at: at + 0.3, actor: 'lina', walk: [0.7, -4, 'jalan pelan'] },
    { at: at + 0.4, world: 'whiteOpen', sfx: ['door-creak', 0.4] },
    { at: at + 3.2, page: { white: true }, for: 6 } ]),
};
export const bridge = (event) => BRIDGES[event.id]?.(event) ?? event;
