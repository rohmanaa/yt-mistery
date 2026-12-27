// Profil anatomi per karakter (satuan: blok karakter). Ari adalah acuan: angka dasarnya sama dengan geometri lama.
// Target tinggi (satuan karakter): Lina ≈ 7, Ari ≈ 8, Petugas Hotel ≈ 9.
// Bagian tubuh diskalakan lewat scaleChildren() sebelum rig dibangun, sehingga detail voxel ikut berubah.
// Nilai dasar rig (Ari). Panjang tulang, pinggul, dan sendi dihitung dari profil di atas.
const BASE = { thigh: 1.15, shin: 1.11, upperArm: 0.85, fore: 0.99, grip: 0.3, hip: 2.8, shoulder: 2.3, neck: 2.5, shoulderX: 1.53 };

/** Acuan kalibrasi gaya jalan, jangkauan, dan ambang animasi: proporsi dasar lama (tidak ikut berubah saat profil Ari disetel). */
export const REFERENCE = { HIP: BASE.hip, LEG_SUM: BASE.thigh + BASE.shin, SHOULDER_HIP: BASE.shoulder, SHOULDER_X: BASE.shoulderX, REACH: BASE.upperArm + BASE.fore + BASE.grip };

/** Metrik rig untuk satu karakter. Semua sendi dan panjang tulang berasal dari sini, bukan konstanta tetap. */
export function metricsFor(p) {
  const L = p.legs.len, A = p.arms.len, k = p.torso.k;
  const LEG = { thigh: BASE.thigh * L, shin: BASE.shin * L };
  const ARM = { upper: BASE.upperArm * A, fore: BASE.fore * A, grip: BASE.grip * A };
  const HIP = BASE.hip * L;
  return {
    NECK: p.neck,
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
