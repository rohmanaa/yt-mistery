// Profil anatomi per karakter (satuan: blok karakter). Ari adalah acuan: angka dasarnya sama dengan geometri lama.
// Target tinggi (satuan karakter): Lina ≈ 7, Ari ≈ 8, Petugas Hotel ≈ 9.
// Bagian tubuh diskalakan lewat scaleChildren() sebelum rig dibangun, sehingga detail voxel ikut berubah.
export const ANATOMY = {
  ari: {
    torso: { w: 1, k: 0.84, d: 1 },     // lebar, tinggi, kedalaman torso
    legs: { len: 0.86, w: 1 },             // panjang kaki (paha + betis), ketebalan kaki
    arms: { len: 1, w: 1 },             // panjang dan ketebalan lengan
    head: { sx: 1, sy: 1.04, sz: 1 },   // kepala sedikit memanjang
    face: { eyeX: 0.6, eyeW: 1.1, eyeH: 1.15, browW: 1.05, browT: 1.3, noseW: 1, noseH: 1, mouthW: 1, mouthH: 1, jaw: 0.8, jawH: 0.22, earW: 0.1, earH: 0.42 },
  },
  lina: {
    torso: { w: 0.9, k: 0.8, d: 0.92 },
    legs: { len: 0.8, w: 0.9 },
    arms: { len: 0.9, w: 0.9 },
    head: { sx: 0.92, sy: 0.94, sz: 0.94 },
    face: { eyeX: 0.52, eyeW: 1.2, eyeH: 1.25, browW: 0.85, browT: 0.75, noseW: 0.75, noseH: 0.85, mouthW: 0.85, mouthH: 0.9, jaw: 0.7, jawH: 0.18, earW: 0.09, earH: 0.36 },
  },
  attendant: {
    torso: { w: 1.1, k: 1, d: 1.05 },
    legs: { len: 1.03, w: 1.08 },
    arms: { len: 1, w: 1.08 },
    head: { sx: 1.08, sy: 1, sz: 1.02 },
    face: { eyeX: 0.6, eyeW: 0.8, eyeH: 0.85, browW: 1.1, browT: 1.0, noseW: 1.2, noseH: 1, mouthW: 0.95, mouthH: 0.6, jaw: 0.86, jawH: 0.26, earW: 0.12, earH: 0.46 },
  },
};

// Nilai dasar rig (Ari). Panjang tulang, pinggul, dan sendi dihitung dari profil di atas.
const BASE = { thigh: 1.15, shin: 1.11, upperArm: 0.85, fore: 0.99, grip: 0.3, hip: 2.8, shoulder: 2.3, neck: 2.5, shoulderX: 1.53 };

/** Acuan kalibrasi gaya jalan, jangkauan, dan ambang animasi: proporsi dasar lama (tidak ikut berubah saat profil Ari disetel). */
export const REFERENCE = { HIP: BASE.hip, LEG_SUM: BASE.thigh + BASE.shin, SHOULDER_HIP: BASE.shoulder, SHOULDER_X: BASE.shoulderX, REACH: BASE.upperArm + BASE.fore + BASE.grip };

/** Metrik rig untuk satu karakter. Semua sendi dan panjang tulang berasal dari sini, bukan konstanta tetap. */
export function metricsFor(name) {
  const p = ANATOMY[name], L = p.legs.len, A = p.arms.len, k = p.torso.k;
  const LEG = { thigh: BASE.thigh * L, shin: BASE.shin * L };
  const ARM = { upper: BASE.upperArm * A, fore: BASE.fore * A, grip: BASE.grip * A };
  const HIP = BASE.hip * L;
  return {
    HIP,                                   // tinggi pinggul (ruang root)
    ANKLE: HIP - LEG.thigh - LEG.shin,     // tinggi pergelangan kaki
    LEG, ARM,
    REACH: ARM.upper + ARM.fore + ARM.grip,
    SHOULDER_X: BASE.shoulderX * p.torso.w,   // jarak bahu dari pusat (sisi kanan)
    SHOULDER_Y: BASE.shoulder * k - 0.5,      // bahu dalam ruang chest
    SHOULDER_HIP: BASE.shoulder * k,          // bahu dari pinggul
    NECK_Y: BASE.neck * k - 0.5,              // leher dalam ruang chest
  };
}

/** Skala setiap anak langsung (posisi dan, untuk mesh, ukuran). Dipakai sebelum rig dibangun. */
export function scaleChildren(group, sx, sy, sz) {
  for (const o of group.children) {
    o.position.set(o.position.x * sx, o.position.y * sy, o.position.z * sz);
    if (o.isMesh) o.scale.set(o.scale.x * sx, o.scale.y * sy, o.scale.z * sz);
  }
}
