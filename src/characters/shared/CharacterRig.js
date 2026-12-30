// Rig hierarkis. Panjang tulang dan posisi sendi dibaca dari metrik per karakter (anatomy.js).
// Sumbu lokal: +x kiri karakter, +y atas, +z depan. Balok yang melintasi sendi dibelah di garis potong;
// pengisi sendi (di dalam balok, tak terlihat saat diam) menutup celah saat siku, lutut, leher, dan pinggang ditekuk.
import * as THREE from 'three';
import { box, flat } from '../../core/AssetManager.js';
import { metricsFor } from './anatomy.js';
import { anatomy as ariAnatomy } from '../ari/rig/AriRig.js';

export const JOINTS = ['CharacterRoot', 'Hips', 'Spine', 'Chest', 'Neck', 'Head',
  ...['Left', 'Right'].flatMap((s) => ['Shoulder', 'UpperArm', 'Forearm', 'Hand', 'UpperLeg', 'LowerLeg', 'Foot'].map((j) => s + j))];

/** Metrik Ari (acuan). Dipakai bila karakter tidak membawa metriknya sendiri. */
export const DEFAULT_METRICS = metricsFor(ariAnatomy);
export const LEG = DEFAULT_METRICS.LEG;
export const ARM = DEFAULT_METRICS.ARM; // grip: pergelangan -> pusat telapak
export const HIP_HEIGHT = DEFAULT_METRICS.HIP, ANKLE_HEIGHT = DEFAULT_METRICS.ANKLE;
const filler = (parent, w, h, d, color, y = 0) => parent.add(box(w, h, d, flat(color), 0, y, 0));

const joint = (parent, name, x, y, z) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); return g; };

/** Pindahkan bagian di bawah y=cut dari `from` ke sendi baru yang berporos di garis itu. */
function split(from, cut, name) {
  const to = joint(from, name, 0, cut, 0);
  for (const o of [...from.children]) {
    if (o === to) continue;
    const h = o.isMesh ? o.scale.y : 0, top = o.position.y + h / 2, bottom = o.position.y - h / 2;
    if (o.isMesh && !o.rotation.x && !o.rotation.z && top > cut + 0.001 && bottom < cut - 0.001) {
      const low = o.clone();
      low.scale.y = cut - bottom; low.position.y = (bottom - cut) / 2; to.add(low);
      o.scale.y = top - cut; o.position.y = (top + cut) / 2;
    } else if (o.position.y < cut) { o.position.y -= cut; to.add(o); }
  }
  return to;
}

export function buildRig(object, root, torso, head, arms, legs, colors, M = DEFAULT_METRICS) {
  root.name = 'CharacterRoot';
  const hips = joint(root, 'Hips', 0, M.HIP, 0), spine = joint(hips, 'Spine', 0, 0, 0);
  const chest = torso; chest.name = 'Chest'; chest.position.set(0, 0.5, 0); spine.add(chest);
  for (const o of [...chest.children]) {
    if (o === head || arms.includes(o)) continue;
    if (o.isMesh && o.position.y < 0.05) hips.add(o); else o.position.y -= 0.5; // sabuk ikut pinggul
  }
  const neck = joint(chest, 'Neck', 0, M.NECK_Y, 0); neck.add(head); head.name = 'Head'; head.position.set(0, M.NECK?.lift ?? 0, 0);
  head.rotation.order = neck.rotation.order = 'YXZ';
  filler(hips, 2.12, 0.5, 1.16, colors.top, 0.08);
  if (M.NECK) filler(neck, M.NECK.w, M.NECK.lift + 0.5, M.NECK.w, colors.skin, M.NECK.lift / 2);
  else filler(neck, 1.3, 1.0, 1.1, colors.skin, 0.25); // lebih tinggi: tersembunyi saat tegak, menutup celah saat kepala terangkat
  const rig = { CharacterRoot: root, Hips: hips, Spine: spine, Chest: chest, Neck: neck, Head: head };
  [['Right', arms[0], legs[0]], ['Left', arms[1], legs[1]]].forEach(([side, arm, leg]) => {
    const shoulder = joint(chest, side + 'Shoulder', arm.position.x, M.SHOULDER_Y, 0);
    shoulder.add(arm); arm.position.set(0, 0, 0); arm.name = side + 'UpperArm';
    const fore = split(arm, -M.ARM.upper, side + 'Forearm');
    const hand = split(fore, -M.ARM.fore, side + 'Hand');
    hips.add(leg); leg.position.y = 0; leg.name = side + 'UpperLeg';
    const shin = split(leg, -M.LEG.thigh, side + 'LowerLeg');
    const foot = split(shin, -M.LEG.shin, side + 'Foot');
    leg.rotation.order = shin.rotation.order = foot.rotation.order = 'ZXY';
    filler(fore, 0.76, 0.62, 0.66, colors.sleeve);
    filler(hand, 0.7, 0.36, 0.6, colors.skin);
    filler(shin, 0.92, 0.72, 0.72, colors.pants);
    filler(foot, 0.86, 0.34, 0.66, colors.pants);
    Object.assign(rig, { [side + 'Shoulder']: shoulder, [side + 'UpperArm']: arm, [side + 'Forearm']: fore, [side + 'Hand']: hand, [side + 'UpperLeg']: leg, [side + 'LowerLeg']: shin, [side + 'Foot']: foot });
  });
  Object.defineProperty(rig, 'metrics', { value: M, enumerable: false }); // bukan sendi: tidak ikut iterasi
  return rig;
}
