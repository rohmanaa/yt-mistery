// State 'Sensing': koreografi reaksi indra keenam. Sistem deteksi (systems/SixthSenseSystem.js) yang memulai
// dan mengakhirinya; args = { reaction, target: Vector3, ally: Vector3 | null }.
import * as THREE from 'three';
import { backStep, newStep } from './backStep.js';
import { transitionExpression, setMouth } from './FacialExpression.js';

const { clamp } = THREE.MathUtils;
const ramp = (t, a, b) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const window_ = (t, [a, b], fade = 0.35) => ramp(t, a, a + fade) * (1 - ramp(t, b - fade, b));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function createSenseState({ reachArm }) {
  return {
    priority: 2.5, fade: 0.45,
    enter(a) {
      if (a.args.reaction.stepBack) a.loco.stop();
      a.senseFlags = { turned: false, step: newStep(), eyes: false, talking: false };
      transitionExpression(a.ch, a.args.reaction.expression, 0.6);
    },
    exit(a) {
      a.senseFlags = null; a.lookTarget = null; a.handsFree = false;
      a.tremble.stop(true); a.loco.hold = false;
      transitionExpression(a.ch, 'netral', 0.6);
    },
    pose(a, p, t) {
      const { reaction: r, target, ally } = a.args, f = a.senseFlags, o = a.ch.object;
      const warn = [r.warnAt, r.warnAt + r.warnFor];
      const warning = t >= warn[0] && t < warn[1];
      if (t >= 0.45 && t < r.warnAt) a.eyes?.request('sixthSense'); // singkat: pulih saat ia mulai bicara
      // mata mendahului kepala (lookYaw), lalu leher, lalu badan bila sumbernya jauh di samping/belakang
      a.look(warning && ally && !a.args.keepGaze ? ally : target);
      const toTarget = Math.atan2(target.x - o.position.x, target.z - o.position.z);
      if (!f.turned && t > 0.45 && !a.loco.busy) { f.turned = true; if (Math.abs(wrap(toTarget - o.rotation.y)) > 0.35) a.heading = toTarget; }

      const tense = r.tense * ramp(t, 0.2, 1.2);
      p.add('Spine', -0.05 * tense).add('Neck', 0.05 * tense);
      for (const [s, sign, seed] of [['Left', 1, 0], ['Right', -1, 1.7]]) {
        p.move(s + 'Shoulder', 0, 0.1 * tense, 0).add(s + 'Forearm', -0.22 * tense);
        const k = r.tremor * ramp(t, 0.6, 1.4); // gemetar halus hanya di tangan
        p.add(s + 'Hand', Math.sin(t * 41 + seed) * 0.11 * k, 0, Math.sin(t * 33 + seed * 2) * 0.09 * k * sign);
      }

      if (r.stepBack && t >= r.stepAt) {
        const w = ramp(t, r.stepAt, r.stepAt + 0.3) * (1 - ramp(t, r.stepAt + 0.9, r.stepAt + 1.6));
        p.add('Spine', -0.07 * w).move('Hips', 0, -0.16 * w, 0); // lutut menekuk saat berat pindah
        backStep(a, f.step, t, r.stepBack / a.loco.S); // stepBack dalam satuan dunia
      }

      if (r.closeEyes) {
        const shut = t >= r.closeEyes[0] && t < r.closeEyes[1];
        if (shut !== f.eyes) { f.eyes = shut; transitionExpression(a.ch, shut ? 'konsentrasi' : r.expression, 0.3); }
      }
      const hold = r.holdHead ? window_(t, r.holdHead, 0.5) : 0;
      a.handsFree = hold > 0.05; // pena disembunyikan saat tangan ke pelipis
      if (hold > 0) {
        reachArm(p, 'Right', new THREE.Vector3(0.25, 1.55, 0.6), hold);
        p.add('Head', 0.16 * hold, 0, -0.1 * hold).add('Spine', 0.07 * hold);
        if (!a.tremble.params) a.tremble.start('ringan');
      } else if (a.tremble.params && !a.tremble.releasing) a.tremble.stop(true);

      if (warning) { // memberi tahu Ari: menunjuk sumber sambil berbicara
        const rel = clamp(wrap(toTarget - o.rotation.y), -1, 1), w = window_(t, warn);
        reachArm(p, 'Right', new THREE.Vector3(Math.sin(rel) * 1.9, -0.45, Math.cos(rel) * 1.9), w * 0.85);
        f.talking = true;
        setMouth(a.ch, Math.sin(t * 17) > 0 ? 'slightlyOpen' : 'tight');
      } else if (f.talking) { f.talking = false; transitionExpression(a.ch, r.expression, 0.25); }
    },
  };
}
