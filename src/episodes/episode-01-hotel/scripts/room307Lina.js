// Penyutradaraan Lina di Kamar 307 (EV-05): blocking, buku, ekspresi, dan kamera.
// Hanya menambah/mengganti langkah visual; dialog, urutan cerita, dan durasi tidak diubah.
const L = 'lina';
const MARK = [0.85, -0.1]; // di samping tempat tidur (di luar geometri kasur): saat menghadap Ari, latarnya jendela dan lampu
const look = (at, x, y, z) => ({ at, actor: L, look: [x, y, z] });
const book = (at, mode) => ({ at, book: [L, mode] });
const mood = (at, m) => ({ at, mood: [L, m] });
/** 3/4 depan (turn 0,5), hampir frontal (0,15). Positif = kamera ke sisi depan kamar. */
const cam = (at, distance, turn = 0.5, fov = 38) => ({ at, shot: { face: L, turn, distance, fov } });
const twoShot = (at) => ({ at, shot: { from: [-1.5, 2, 3.7], look: [-0.75, 1.2, 0.1], fov: 40, fill: [0xffdcc0, 0.35] } });

const beats = [
  // 1. membaca
  { at: 3, actor: L, walk: [...MARK, 'jalan pelan'] },
  look(6.2, 0.9, 1.2, 3), book(6.4, 'read'), mood(6.5, 'berpikir'), cam(7, 2.7, 0.3), { at: 9.8, shot: 'wide' },
  // 2-3. menemukan yang aneh, berhenti membaca
  mood(16.6, 'curiga'), book(18.2, 'hold'),
  // 4-6. mengangkat pandangan, merasakan anomali di arah pintu
  look(19.4, -3.9, 1.6, -1.6), mood(20, 'kaget'), { at: 20.4, shot: { face: L, turn: 0.45, distance: 2.3, rise: 0.4, fov: 38, toward: [-3.9, -1.6] } }, book(22.4, 'clutch'), mood(23, 'khawatir'), cam(24, 2.2, 0.4, 36),
  // 8. berbicara kepada Ari
  { at: 39.6, face: [L, 'ari'] }, book(40, 'hold'),
  // 5. memeriksa ruangan
  book(64.2, 'hold'),
  // selesai memeriksa: kembali menoleh ke Ari sebelum bertanya
  { at: 68.4, actor: L, set: 'idle' }, { at: 68.45, face: [L, 'ari'] },
  // 7. khawatir dan takut
  book(74, 'read'), book(79.8, 'hold'), { at: 79.8, face: [L, 'ari'] }, book(89.8, 'clutch'), book(99.7, 'hold'), { at: 118.6, face: [L, 'ari'] }, mood(118.7, 'tegas'), { at: 119.95, actor: L, set: 'idle' }, { at: 120, face: [L, 'ari'] },
];

/** Shot Lina pengganti, per waktu shot hasil ekspansi. null = shot dibuang (kilasan < 1 detik). */
const shots = {
  15.5: cam(15.5, 2.2, 0.35, 36),
  41.4: cam(41.4, 2.6),
  49.9: cam(49.9, 2.2, 0.35),
  52.9: twoShot(52.9),
  57.9: { at: 57.9, shot: { face: 'ari', turn: -0.15, distance: 2, rise: 0.2, fov: 40 } }, // Ari sedang menoleh: lebih frontal
  65.4: cam(65.4, 2.8, 0.3),
  69.9: cam(69.9, 2.1, 0.15, 36),
  81.4: cam(81.4, 2.1, 0.4, 36),
  81.9: null,
  90.9: cam(90.9, 2.2, 0.15, 36),
  97.9: cam(97.9, 2.5, 0.55),
  100.9: cam(100.9, 2.1, 0.2, 36),
  116.9: cam(116.9, 2.4, 0.45),
  119.9: cam(119.9, 2.7, 0.3),
};

export function directRoom307(event) {
  const key = (s) => Math.round(s.at * 10) / 10;
  const steps = event.steps.flatMap((s) => {
    // shot Ari tetap ke arah semula (pintu 307, lemari, kasur): kamera di sisi depan kamar, sama seperti kamera Lina
    if (s.shot?.front === 'ari' && !(key(s) in shots)) return [{ ...s, shot: { face: 'ari', turn: -0.65, distance: s.shot.distance, rise: 0.2, fov: 40 } }];
    if (!s.shot || !(key(s) in shots)) return [s];
    return shots[key(s)] ? [shots[key(s)]] : [];
  });
  return { ...event, steps: [...steps, ...beats].sort((a, b) => a.at - b.at) };
}
