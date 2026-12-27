// Ransel, tali, senter, dan tudung Ari. Dipanggil sebelum penskalaan proporsi dan rig.
import { mat } from '../../../core/AssetManager.js';
import * as D from '../../shared/details.js';
import { part, joint, buildTorch } from '../../shared/parts.js';

export function addGear({ torso, armR, design: c }) {
  const props = {};
  let accessory = null;
  const before = torso.children.length;
  part(torso, 1.9, 2.0, 0.85, 0x7a4a26, 0, 1.25, -1.1);
  part(torso, 1.5, 0.75, 0.25, 0x8d5a30, 0, 0.8, -1.6);
  for (const x of [-0.5, 0.5]) { part(torso, 0.18, 0.75, 0.05, mat('gold'), x, 1.6, -1.56); part(torso, 0.24, 1.6, 0.06, 0x5c3519, x * 1.75, 1.6, 0.73); }
  const torch = buildTorch(armR);
  D.detailBackpack(torso);
  accessory = joint(torso, 0, 2.3, -0.66); // pivot di gantungan bahu
  accessory.name = 'Backpack';
  for (const o of torso.children.slice(before)) if (o.isMesh && o.position.z < -0.66) { o.position.sub(accessory.position); accessory.add(o); }
  D.detailHood(torso, c);
  props.torch = torch;
  return { accessory, props };
}
