// Kemunculan sosok: dekat awal (EV-01) dan penutup (EV-09). Posisi dalam koordinat dunia adegan.
export const windowShot = { from: [9, 10, 31], look: [9, 14.3, 16], fov: 22 };
const roofShot = { from: [0.4, 2.6, 0.5], to: [0.9, 2.3, -2.5], look: [2, 1.8, -11], fov: 32 };

// sayap seberang: lebar dulu saat jendela menyala, lalu mendekat ke jendela merah
const wingWide = { from: [2.8, 4.2, -3], to: [2.6, 4.6, -7], look: [1.4, 2.6, -30], fov: 50 };
const redWindow = { from: [2, 3.4, -14], to: [2.4, 2.4, -19], look: [2.8, 1.4, -30], fov: 24 };

/** Sambung penutup: jendela seberang menyala satu per satu, sosok di atap, potong ke hitam, satu ketukan. */
export function directEnding(event) {
  const at = event.duration;
  return { ...event, duration: at + 16, steps: [...event.steps,
    { at, shot: wingWide }, { at: at + 1, world: 'wingLights' },
    { at: at + 7, shot: redWindow },
    { at: at + 10, world: 'silhouetteShow' }, { at: at + 10, shot: roofShot },
    { at: at + 13.6, page: { black: true }, for: 8 }, { at: at + 14.4, sound: 'knock' } ] };
}
