// EV-07: sesudah ketukan, kamera turun ke celah pintu 404 (cahaya dan bayangan), lalu kembali.
// Durasi event tidak berubah; pintu tetap tertutup.
export function directDoorGap(e) {
  const t = e.steps.find((s) => s.world === 'knock').at, from = t + 1.4, to = t + 4.4;
  const before = e.steps.filter((s) => s.shot && s.at <= to).sort((a, b) => a.at - b.at).at(-1);
  const steps = e.steps.filter((s) => !(s.shot && s.at >= from && s.at <= to));
  steps.push({ at: from, shot: { from: [0.72, 0.26, -19], look: [-0.05, 0.1, -19.6], fov: 58 } }, { ...before, at: to });
  return { ...e, steps: steps.sort((a, b) => a.at - b.at) };
}
