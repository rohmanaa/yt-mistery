// Indra keenam di atas lari. Kanal terpisah: wajah, kepala, badan, gemetar. Lokomosi tidak disentuh.
import { blendExpression, transitionExpression } from './FacialExpression.js';
import { RUN_MOODS } from './runMood.js';

export const SENSE_RUN = {
  weak: { face: 0.4, head: 0.35, body: 0.25, tremble: 0.1 },
  medium: { face: 0.75, head: 0.7, body: 0.65, tremble: 0.45 },
  strong: { face: 1, head: 0.9, body: 1, tremble: 0.8, stopAt: 1.4 },
};
const { max, min, sin, atan2, cos } = Math;
const smooth = (k) => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };

export const startSenseRun = (a, level, expression, target) => {
  a.senseRun = { level, expression, target, t: 0, w: 0, headWeight: 0, faced: false, release: false, ...SENSE_RUN[level] };
};

export function senseRun(a, pose, dt) {
  const s = a.senseRun;
  if (!s) return;
  s.t += dt;
  s.w = max(0, min(1, s.w + (s.release ? -dt / 0.8 : dt / 0.7)));
  const w = smooth(s.w), base = RUN_MOODS[a.mood ?? 'normal'], running = a.state === 'Running';
  if (running && !s.faced && !s.release && s.t > 0.1) { s.faced = true; blendExpression(a.ch, base, s.expression, s.face, 0.6); }
  if (s.release && s.faced) { s.faced = false; if (running) transitionExpression(a.ch, base, 0.6); }
  // kepala: mata mendahului (preset), leher menyusul ke arah sumber
  if (!s.release && s.t > 0.2 && s.t < 2.2) a.eyes?.request('sixthSense');
  const o = a.ch.object, yaw = atan2(s.target.x - o.position.x, s.target.z - o.position.z) - o.rotation.y;
  const rel = max(-1.1, min(1.1, atan2(sin(yaw), cos(yaw))));
  s.headWeight = s.head * w * smooth((s.t - 0.25) / 0.5);
  pose.add('Neck', 0, rel * s.headWeight, 0);
  const body = s.body * w, shake = s.tremble * w;
  pose.add('Chest', -0.03 * body, rel * 0.12 * body, 0);
  for (const [side, sign, seed] of [['Left', 1, 0], ['Right', -1, 1.7]]) {
    pose.move(side + 'Shoulder', 0, 0.16 * body, 0).add(side + 'Forearm', -0.2 * body);
    pose.add(side + 'Hand', sin(s.t * 41 + seed) * 0.12 * shake, 0, sin(s.t * 33 + seed) * 0.1 * shake * sign);
  }
  pose.add('Head', sin(s.t * 29) * 0.012 * shake, 0, 0);
  if (s.release && s.w === 0) a.senseRun = null;
}
