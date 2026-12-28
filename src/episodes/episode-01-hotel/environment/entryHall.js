// Lorong masuk hotel: satu modul yang dipakai eksterior (EV-01) dan lobi (EV-02), jadi bentuknya pasti sama.
import { createVoxelLamp } from '../../../components/environment/builders.js';

export const HALL_LENGTH = 10;

/** inner: z pintu dalam (ke lobi) · outer = inner + HALL_LENGTH: z pintu depan · y: tinggi lantai. */
export function createEntryHall(b, inner, y = 0) {
  const L = HALL_LENGTH, mid = inner + L / 2;
  b.box('tile', 5.2, 0.04, L, 0, y, mid).box('carpet', 2.2, 0.05, L, 0, y + 0.02, mid).box('woodDark', 5.4, 0.2, L, 0, y + 4.9, mid);
  for (const s of [-1, 1]) {
    b.box('carpetGold', 0.14, 0.06, L, s * 1.1, y + 0.03, mid);
    b.box('wallpaper', 0.1, 4.9, L, s * 2.55, y + 2.45, mid).box('woodDark', 0.1, 1.2, L, s * 2.47, y + 0.6, mid);
    for (const d of [0.2, L / 2, L - 0.2]) b.box('woodDark', 0.25, 4.9, 0.3, s * 2.42, y + 2.45, inner + d);
    for (const d of [2.6, 7.4]) createVoxelLamp(b, 'wall', s * 2.35, y + 3, inner + d, { intensity: 4, distance: 6 });
  }
}
