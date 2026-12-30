// Proporsi Ayah (satuan: blok karakter).
export const anatomy = {
  torso: { w: 1.08, k: 1.13, d: 1.04 },
  legs: { len: 1.11, w: 1.07 },
  arms: { len: 1.1, w: 1.06 },
  neck: { lift: 0.16, w: 1.1, limit: { up: 0.35, down: 0.22, yaw: 1.3, roll: 0.25 } },
  head: { sx: 0.89, sy: 0.9, sz: 0.89 },
  face: { eyeX: 0.6, eyeW: 0.95, eyeH: 0.85, browW: 1.15, browT: 1.45, noseW: 1.3, noseH: 1.1, mouthW: 1.05, mouthH: 0.85, jaw: 0.97, jawH: 0.6, earW: 0.12, earH: 0.48 },
};
