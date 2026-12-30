// Satu sumber koordinat EP02: dipakai desa normal, desa rusak, dan interior rumah.
// Sumbu +z mengarah ke jalan utama; rumah keluarga di titik asal menghadap +z.
export const HOUSE = {
  w: 12, d: 10, h: 4.2, floor: 0.3,              // dinding luar: x -6..6, z -10..0
  door: { x: 0, w: 1.8, h: 2.8 },                // pintu depan (z = 0)
  frontWindows: [-3.6, 3.6],
  backWindow: { x: 2.6, y: 2.0, w: 2.4, h: 1.8 }, // jendela terlarang (z = -10), y = titik tengah
  hiddenDoor: { z: -7.8, w: 1.1, h: 1.7 },        // pintu kecil ke ruang bawah tanah (x = -6)
};
/** [x, z, lebar, dalam, hadap] — rumah warga, menghadap jalan. */
export const NEIGHBOURS = [
  [-13, 8, 8, 6, Math.PI / 2], [13, 7, 7, 6, -Math.PI / 2],
  [-14, 20, 7, 7, Math.PI / 2], [13.5, 19, 8, 6, -Math.PI / 2],
  [-13, -5, 6, 6, Math.PI / 2], [14, -6, 7, 6, -Math.PI / 2],
];
export const GATE_Z = 30;
export const MAIN_ROAD_Z = 46;
export const CAR = { x: 1.8, z: 42 };
/** Sosok warga berdiri diam menghadap rumah (dipakai dari babak 2). */
export const WATCH_SPOTS = [[-6, 9], [-3, 11], [0, 10], [3.5, 11.5], [6.5, 9.5]];
