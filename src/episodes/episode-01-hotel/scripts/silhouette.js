// Kemunculan sosok: dekat awal (EV-01) dan penutup (EV-09). Posisi dalam koordinat dunia adegan.
export const windowShot = { from: [9, 10, 31], look: [9, 14.3, 16], fov: 22 };
const roofShot = { from: [0.4, 2.6, 0.5], to: [0.9, 2.3, -2.5], look: [2, 1.8, -11], fov: 32 };

/** Sambung penutup: sosok menunggu di atap, potong ke hitam, satu ketukan. */
export function directEnding(event) {
  const at = event.duration;
  return { ...event, duration: at + 6, steps: [...event.steps,
    { at, world: 'silhouetteShow' }, { at, shot: roofShot },
    { at: at + 3.6, page: { black: true }, for: 8 }, { at: at + 4.4, sound: 'knock' } ] };
}
