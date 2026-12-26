// Rig V4: sendi hierarkis. Geometri tidak diubah; balok yang melintasi sendi dibelah di garis potong.
import * as THREE from 'three';

export const LEG = { thigh: 1.15, shin: 1.11 };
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

export function buildRig(object, root, torso, head, arms, legs) {
  root.name = 'CharacterRoot';
  const hips = joint(root, 'Hips', 0, 2.8, 0), spine = joint(hips, 'Spine', 0, 0, 0);
  const chest = torso; chest.name = 'Chest'; chest.position.set(0, 0.5, 0); spine.add(chest);
  for (const o of [...chest.children]) {
    if (o === head || arms.includes(o)) continue;
    if (o.isMesh && o.position.y < 0.05) hips.add(o); else o.position.y -= 0.5; // sabuk ikut pinggul
  }
  const neck = joint(chest, 'Neck', 0, 2.0, 0); neck.add(head); head.name = 'Head'; head.position.set(0, 0, 0);
  const rig = { CharacterRoot: root, Hips: hips, Spine: spine, Chest: chest, Neck: neck, Head: head };
  [['Right', arms[0], legs[0]], ['Left', arms[1], legs[1]]].forEach(([side, arm, leg]) => {
    const shoulder = joint(chest, side + 'Shoulder', arm.position.x, 1.8, 0);
    shoulder.add(arm); arm.position.set(0, 0, 0); arm.name = side + 'UpperArm';
    const fore = split(arm, -0.85, side + 'Forearm');
    const hand = split(fore, -0.99, side + 'Hand');
    hips.add(leg); leg.position.y = 0; leg.name = side + 'UpperLeg';
    const shin = split(leg, -LEG.thigh, side + 'LowerLeg');
    const foot = split(shin, -LEG.shin, side + 'Foot');
    Object.assign(rig, { [side + 'Shoulder']: shoulder, [side + 'UpperArm']: arm, [side + 'Forearm']: fore, [side + 'Hand']: hand, [side + 'UpperLeg']: leg, [side + 'LowerLeg']: shin, [side + 'Foot']: foot });
  });
  return rig;
}
