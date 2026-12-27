// Mundur berbasis langkah: kanan melangkah dulu (kiri menumpu), badan menyusul, lalu kiri menata tumpuan.
const span = (t, a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export const newStep = () => ({ at: null, second: false, done: 0, dist: 0 });
export function backStep(a, m, t, dist) {
  const loco = a.loco, o = a.ch.object;
  if (m.at === null) {
    if (loco.busy) return;
    Object.assign(m, { at: t, dist }); loco.hold = true;
    loco.stepBack(1, dist + 1.15, 0.4);
  }
  const s = t - m.at;
  if (!m.second && s >= 0.42) { m.second = true; loco.stepBack(0, m.dist * (1 - span(s, 0.14, 0.74)) - 0.45, 0.38); }
  const done = m.dist * span(s, 0.14, 0.74), d = (done - m.done) * loco.S;
  m.done = done;
  o.position.x -= Math.sin(o.rotation.y) * d; o.position.z -= Math.cos(o.rotation.y) * d;
}
