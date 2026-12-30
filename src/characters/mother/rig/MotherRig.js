// Proporsi Ibu (satuan: blok karakter).
export const anatomy = {
  torso: { w: 0.9, k: 1.06, d: 0.92 },
  legs: { len: 1.04, w: 0.9 },
  arms: { len: 1.03, w: 0.85 },
  neck: { lift: 0.34, w: 0.82, limit: { up: 0.3, down: 0.2, yaw: 1.35, roll: 0.22 } },
  head: { sx: 0.84, sy: 0.86, sz: 0.85 },
  face: { eyeX: 0.55, eyeW: 1.05, eyeH: 1.0, browW: 0.95, browT: 0.8, noseW: 0.85, noseH: 0.95, mouthW: 0.95, mouthH: 0.95, jaw: 0.86, jawH: 0.46, earW: 0.09, earH: 0.38 },
};
