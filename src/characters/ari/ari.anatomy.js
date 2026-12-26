// Proporsi Ari (satuan: blok karakter).
export const anatomy = {
  torso: { w: 0.95, k: 1.06, d: 0.94 },     // lebar, tinggi, kedalaman torso
  legs: { len: 0.98, w: 0.96 },             // panjang kaki (paha + betis), ketebalan kaki
  arms: { len: 1.05, w: 0.92 },             // panjang dan ketebalan lengan
  head: { sx: 0.87, sy: 0.91, sz: 0.89 },   // kepala sedikit memanjang
  face: { eyeX: 0.6, eyeW: 1.1, eyeH: 1.15, browW: 1.05, browT: 1.3, noseW: 1, noseH: 1, mouthW: 1, mouthH: 1, jaw: 0.9, jawH: 0.45, earW: 0.1, earH: 0.42 },
};
