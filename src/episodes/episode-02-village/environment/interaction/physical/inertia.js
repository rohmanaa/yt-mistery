// Inertialization + overlapping action: tiap sendi mengejar pose lewat pegas teredam. Makin jauh dari pusat badan
// makin lambat menyusul (rantai gerak), lengan bebas sedikit melewati target lalu kembali (follow-through).
// [sendi, frekuensi rad/dtk, rasio redaman]
const CHAIN = [['Spine', 13, 0.85], ['Chest', 11, 0.8], ['Neck', 15, 1], ['LeftShoulder', 10, 0.7], ['LeftUpperArm', 8, 0.55], ['LeftForearm', 7, 0.5], ['LeftHand', 7, 0.45]];
const AXES = ['x', 'y', 'z'];

export function createInertia(rig) {
  const state = new Map();
  return (dt) => {
    for (const [name, w, zeta] of CHAIN) {
      const r = rig[name].rotation;
      let s = state.get(name);
      if (!s) state.set(name, (s = { x: [r.x, 0], y: [r.y, 0], z: [r.z, 0] }));
      for (const axis of AXES) {
        const v = s[axis];
        for (let left = dt; left > 1e-6; left -= 1 / 120) {
          const h = Math.min(left, 1 / 120);
          v[1] += ((r[axis] - v[0]) * w * w - 2 * zeta * w * v[1]) * h;
          v[0] += v[1] * h;
        }
        r[axis] = v[0];
      }
    }
  };
}
