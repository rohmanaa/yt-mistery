// Postur duduk, jongkok, berlutut, berbaring. Diterapkan sesudah IK kaki, berbaur halus dari/ke berdiri.
const L = ['Left', 'Right'];
// kaki: [pinggul, lutut] (pinggul - = ke depan). lie: rotasi badan di pinggul.
export const POSTURES = {
  duduk: { legs: [[-1.57, 1.57], [-1.57, 1.57]], spine: 0.04, arms: [-0.45, -0.7] },
  jongkok: { legs: [[-1.9, 2.35], [-1.9, 2.35]], spine: 0.45, arms: [-0.9, -0.6] },
  berlutut: { legs: [[-1.55, 1.55], [0.05, 1.6]], spine: 0.1, arms: [-0.3, -0.5] },
  telentang: { legs: [[0, 0], [0, 0]], spine: 0, lie: [-Math.PI / 2, 0, 0], arms: [0, -0.1] },
  miring: { legs: [[-0.7, 0.9], [-0.35, 0.6]], spine: 0.15, lie: [0, 0, Math.PI / 2], arms: [-0.9, -1.2] },
};

export function postureLayer(a, pose, dt) {
  const s = (a.postureState ??= { name: null, k: 0, t: 0 });
  const want = POSTURES[a.posture] ? a.posture : null;
  // ganti postur selalu lewat berdiri, supaya tidak melompat antar pose
  const target = want && want === s.name ? 1 : 0;
  s.k = Math.max(0, Math.min(1, s.k + (target ? 1 : -1) * dt / 1.3));
  if (s.k === 0 && s.name !== want) s.name = want;
  if (!s.name || s.k === 0) return;
  s.t += dt;
  const P = POSTURES[s.name], M = a.ch.metrics, { thigh, shin } = M.LEG, w = s.k * s.k * (3 - 2 * s.k);
  const mix = (bag, joint, to) => { const from = bag[joint] ?? [0, 0, 0]; bag[joint] = from.map((v, i) => v + (to[i] - v) * w); };
  // tinggi pinggul dan geser mundur dihitung dari sudut kaki, sehingga telapak tumpu tetap di bawah badan
  const drop = (i) => { const [h, n] = P.legs[i]; return { y: M.ANKLE + shin * Math.cos(h + n) + thigh * Math.cos(h), z: thigh * Math.sin(h) + shin * Math.sin(h + n) }; };
  let y, z;
  if (P.lie) { y = P.lie[2] ? 1.35 : 0.75; z = 0; } // setengah lebar / setengah tebal badan di atas lantai
  else if (s.name === 'berlutut') { y = thigh + 0.45; z = drop(0).z; }
  else ({ y, z } = drop(0));
  L.forEach((side, i) => {
    const [hip, knee] = P.legs[i];
    mix(pose.r, side + 'UpperLeg', [hip, 0, 0]);
    mix(pose.r, side + 'LowerLeg', [knee, 0, 0]);
    mix(pose.r, side + 'Foot', [P.lie ? 0 : s.name === 'berlutut' && i ? 1.2 : -(hip + knee), 0, 0]);
    mix(pose.r, side + 'UpperArm', [P.arms[0], 0, (i ? -1 : 1) * 0.08]);
    mix(pose.r, side + 'Forearm', [P.arms[1], 0, 0]);
  });
  mix(pose.p, 'Hips', [0, y - M.HIP, z]);
  if (P.lie) mix(pose.r, 'Hips', P.lie);
  pose.add('Spine', P.spine * w + Math.sin(Math.PI * s.k) * (P.lie ? 0 : 0.35)); // condong saat berpindah berat
  pose.add('Chest', Math.sin(s.t * (P.lie ? 1.4 : 2)) * 0.025 * w); // napas
}
