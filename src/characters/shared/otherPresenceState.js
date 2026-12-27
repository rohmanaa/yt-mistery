// State 'OtherPresence': deteksi -> mata berubah -> pengaruh asing -> kembali. Waktu dalam detik.
// Hanya dipicu kejadian cerita atau anomali ability 'otherPresence'. Bentuk wajah dan desain tidak diubah.
import * as THREE from 'three';
import { transitionExpression } from './FacialExpression.js';

export const PHASE = { transform: 1.5, influence: 2.7, returnAt: 5.8, recover: 2.8 };
export const otherPresenceLine = 'Ari…? Tadi… aku barusan ngapain?';

/** Transisi mata yang lambat memperpanjang fase pengaruh, supaya warna penuh sempat terlihat. */
export function otherPresenceArgs(eyeDuration = 0.9) {
  const returnAt = Math.max(PHASE.returnAt, PHASE.transform + eyeDuration + 2.4);
  return { returnAt, length: returnAt + PHASE.recover, target: null };
}
export function beginReturn(a) {
  if (a.t >= a.args.returnAt) return;
  a.args.returnAt = a.t;
  a.args.length = a.t + PHASE.recover;
}

const clamp01 = (k) => Math.max(0, Math.min(1, k));
const ramp = (t, a, b) => { const k = clamp01((t - a) / (b - a)); return k * k * (3 - 2 * k); };

export const otherPresenceState = {
  priority: 3.5, fade: 0.5, duration: PHASE.returnAt + PHASE.recover, ownsBody: true,
  enter(a) {
    a.tremble.stop(true);
    a.presence = { step: 0, still: a.base.clone(), from: a.ch.object.rotation.y };
  },
  exit(a) {
    a.presence = null; a.lookTarget = null;
    transitionExpression(a.ch, 'netral', 0.6);
  },
  pose(a, p, t) {
    const f = a.presence, { returnAt, target } = a.args;
    const face = (name, dur) => transitionExpression(a.ch, name, dur);
    const at = (step, time, run) => { if (f.step === step && t >= time) { f.step++; run(); } };
    at(0, 0.25, () => face('curiga', 0.5));
    at(1, 1.0, () => face('khawatir', 0.6));
    at(2, PHASE.influence - 0.5, () => face('asing', 0.8));
    if (t >= returnAt) { // boleh datang lebih awal lewat Return to Normal
      if (f.step < 3) f.step = 3;
      at(3, returnAt, () => face('bingung', 0.5));
      at(4, returnAt + 0.45, () => { if (a.ch.fx) a.ch.fx.blinkIn = 0; });
      at(5, returnAt + 1.5, () => face('lelah', 0.7));
    } else if (t >= PHASE.transform) a.eyes?.request('otherPresence');

    // tatapan: menuju sumber saat mendeteksi, lalu kosong lurus ke depan
    if (t < PHASE.transform && target && target.distanceTo(a.ch.object.position) > 0.3) a.look(target);
    else a.lookTarget = null;

    const notice = ramp(t, 0, 1.4) * (1 - ramp(t, PHASE.transform, PHASE.influence));
    const taken = ramp(t, PHASE.transform, PHASE.influence + 0.4) * (1 - ramp(t, returnAt, returnAt + 1));
    // napas dan ayunan idle mereda (bukan beku total, agar tidak seperti robot)
    p.blendFrom(f.still, 1 - 0.85 * taken);
    p.add('Neck', 0, 0.3 * notice, 0).add('Head', 0.04 * notice, 0, 0.07 * notice).add('Spine', -0.03 * notice);
    // bukan dirinya: kepala miring perlahan, dagu turun, lengan yang biasanya ditekuk dibiarkan terkulai
    const drift = ramp(t, PHASE.influence, returnAt);
    p.add('Head', 0.1 * taken, -0.06 * taken * drift, -0.24 * taken * (0.6 + 0.4 * drift));
    p.add('Spine', -0.06 * taken).add('Neck', 0.05 * taken);
    p.add('LeftForearm', 0.7 * taken).add('LeftUpperArm', 0.16 * taken).add('RightHand', 0, 0.45 * taken, 0);
    // pulih: tarik napas, lalu bahu dan badan melemas
    const breath = Math.sin(Math.PI * clamp01((t - returnAt - 0.5) / 1.2));
    const slump = ramp(t, returnAt + 1.3, returnAt + 2) * (1 - ramp(t, a.args.length - 0.4, a.args.length));
    p.add('Spine', -0.06 * breath + 0.12 * slump).add('Neck', -0.08 * breath + 0.1 * slump);
    for (const s of ['Left', 'Right']) p.move(s + 'Shoulder', 0, 0.14 * breath - 0.14 * slump, 0);
  },
};
