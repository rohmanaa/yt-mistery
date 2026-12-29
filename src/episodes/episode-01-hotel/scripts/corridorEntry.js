// Awal EV-04: pintu lift membuka ke lorong dan keduanya berjalan tanpa berhenti melewati lukisan pertama.
// Semuanya satu adegan, sehingga tidak ada pemuatan ulang saat mereka melangkah.
const A = 'ari', L = 'lina';
export const LEAD = 8.5;
const walk = (at, actor, x, z, gait) => ({ at, actor, walk: [x, z, gait] });
const cut = (at, shot) => ({ at, shot });

export function directCorridorEntry(e) {
  // perintah jalan asli dikeluarkan lebih awal, jadi langkahnya tidak dimulai ulang
  const rest = e.steps.filter((s) => !(s.walk && s.at < 2)).map((s) => ({ ...s, at: s.at + LEAD }));
  const opening = rest.filter((s) => s.music && s.at === LEAD).map((s) => ({ ...s, at: 0 }));
  return { ...e, duration: e.duration + LEAD, steps: [
    { at: 0, visible: ['attendant', false] }, { at: 0, world: 'watcherHide' }, { at: 0, actor: A, card: true },
    { at: 0, actor: A, place: [-0.45, 4.9] }, { at: 0, actor: L, place: [0.55, 6] },
    cut(0, { from: [1.5, 2.4, -0.8], look: [-0.1, 1.8, 4.4], fov: 46 }),
    { at: 0.2, world: 'liftOpen', sound: 'liftDing' },
    walk(1, A, -0.5, -16, 'jalan'), walk(1.6, L, 0.6, -14.5, 'jalan'),
    cut(4, { follow: A, offset: [0.9, 1.1, 3.2], fov: 50 }), // dari belakang: panjang lorong
    cut(6.2, { from: [-1.8, 2.5, 0.9], to: [-1.8, 2.5, -0.6], look: [1.97, 1.65, -3], fov: 64 }), // melewati lukisan pertama
    { at: 7.6, world: 'liftClose' },
    ...opening, ...rest,
  ] };
}
