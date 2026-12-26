// Jembatan Expression System -> badan. Wajah diurus expression.js; di sini hanya bahasa tubuh.
// Pembagian kanal agar tidak bentrok: Neck = arah pandang (lokomosi/aksi), Head = ekspresi + gemetar.
import { updateExpression } from '../character/expression.js';

export function facialLayer(ch, pose, dt, lookYaw, { body = 1, arms = 0 } = {}) {
  const x = updateExpression(ch, dt, lookYaw);
  pose.add('Head', x.hx, x.hy, x.hz);
  if (body > 0) {
    pose.add('Spine', x.lean * body);
    pose.move('Hips', 0, 0, -x.back * body);
    for (const s of ['Left', 'Right']) pose.move(s + 'Shoulder', 0, x.sh * body, 0);
  }
  if (arms > 0) for (const [s, sign] of [['Left', 1], ['Right', -1]]) {
    pose.add(s + 'UpperArm', -x.raise * arms * 0.6, 0, sign * x.spread * arms);
    pose.add(s + 'Forearm', -x.raise * arms * 0.8);
  }
  return x;
}
