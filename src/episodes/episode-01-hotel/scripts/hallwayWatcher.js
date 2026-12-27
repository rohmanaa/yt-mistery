// Penampakan The Hallway Watcher di EV-04: kamera, akting, dan visibilitas. Dialog dan durasi tidak diubah.
const A = 'ari', L = 'lina';
const END = [0.7, 2, -27]; // ujung lorong, tempat sosok berdiri
const cut = (at, from, look, fov) => ({ at, shot: { from, look, fov } });
const world = (at, name) => ({ at, world: name });
const gaze = (at, actor) => ({ at, actor, look: END });
const mood = (at, who, m) => ({ at, mood: [who, m] });

const beats = [
  { at: 0, visible: ['attendant', false] }, // lorong harus kosong: petugas tidak boleh tertukar dengan sosok ini
  world(0, 'watcherHide'),
  cut(9.7, [-0.5, 2.3, -9.2], [1.97, 2.4, -11], 34), // lukisan yang sama, lagi
  { at: 12.4, actor: A, look: [1.97, 2.2, -11] }, // Ari masih menoleh ke lukisan selama sosok itu ada
  world(12.8, 'watcherShow'), cut(12.8, [1.35, 2.5, -5.6], [0.2, 1.7, -27], 30), // latar: sosok diam di ujung
  { at: 14.2, actor: L, set: 'idle' }, gaze(14.3, L), mood(14.5, L, 'curiga'), // Lina merasakannya lebih dulu
  { at: 14.8, shot: { face: L, turn: 0.35, distance: 2.3, rise: 0.05, fov: 40, toward: [END[0], END[2]] } }, mood(15.2, L, 'takut'),
  cut(15.8, [0.6, 1.95, -10.6], [0.6, 1.7, -27], 34), // POV Lina, tanpa zoom: sosoknya tetap kecil dan samar
  world(17.5, 'watcherHide'), // hilang saat kamera sedang di wajah Lina
  gaze(20.6, A), mood(20.8, A, 'penasaran'),
  cut(20.9, [0.55, 2.55, -12.6], [0.3, 1.6, -27], 34), // Ari mengikuti arah pandang: lorong kosong
  { at: 23.2, shot: { front: L, distance: 2.2 } },
  gaze(30.6, A), cut(31.4, [0.55, 2.55, -12.6], [0.1, 1.5, -27], 38), // senter menyapu ujung: tidak ada apa-apa
];
const replaced = [20.9, 21.4, 30.9];

export function directHallway(event) {
  const steps = event.steps.filter((s) => !(s.shot && replaced.includes(Math.round(s.at * 10) / 10)));
  return { ...event, steps: [...steps, ...beats].sort((a, b) => a.at - b.at) };
}
