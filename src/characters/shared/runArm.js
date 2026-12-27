// Jalur ayunan lengan saat lari: membatasi agar tangan tidak naik menutupi dada/dagu.
// Hanya lengan; diterapkan setelah semua lapisan badan atas. Nilai per karakter di style.runArm.
const softMin = (v, limit, soft = 0.2) => (v >= limit + soft ? v : limit + soft * Math.exp((v - limit - soft) / soft));

export function runArm(pose, cfg, w) {
  if (!cfg || w <= 0.001) return;
  for (const [side, sign] of [['Left', 1], ['Right', -1]]) {
    const up = (pose.r[side + 'UpperArm'] ??= [0, 0, 0]), fore = (pose.r[side + 'Forearm'] ??= [0, 0, 0]);
    up[0] += (softMin(up[0], cfg.forward) - up[0]) * w;
    // makin maju lengan atas, makin kecil tekukan siku yang diizinkan
    const elbow = cfg.elbow - Math.min(0, up[0]) * 0.5;
    fore[0] += (softMin(fore[0], elbow) - fore[0]) * w;
    up[1] += sign * cfg.twist * w; // bahu berputar keluar: lengan bawah menjauhi garis tengah
    up[2] += sign * cfg.out * w;
    pose.add(side + 'Hand', 0, -sign * cfg.twist * 0.5 * w, 0);
  }
}
