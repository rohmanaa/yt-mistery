// Proporsi Lina (satuan: blok karakter).
export const anatomy = {
  torso: { w: 0.86, k: 0.87, d: 0.88 },
  legs: { len: 0.8, w: 0.9 },
  arms: { len: 0.94, w: 0.84 },
  // ruang leher dan balok leher ramping (tidak keluar torso saat menoleh); batas rotasi kepala+leher (radian)
  neck: { lift: 0.45, w: 0.66, limit: { up: 0.3, down: 0.3, yaw: 1.45, roll: 0.22 } },
  head: { sx: 0.79, sy: 0.79, sz: 0.81 },
  face: { eyeX: 0.52, eyeW: 1.2, eyeH: 1.25, browW: 0.85, browT: 0.75, noseW: 0.75, noseH: 0.85, mouthW: 0.85, mouthH: 0.9, jaw: 0.82, jawH: 0.42, earW: 0.09, earH: 0.36 },
};
