// Pembantu geometri yang dipakai pembangun karakter dan perlengkapan.
import * as THREE from 'three';
import { box, flat, mat } from '../../../engine/core/assets.js';
import * as D from './details.js';

export const part = (parent, w, h, d, color, x, y, z) => {
  const m = box(w, h, d, typeof color === 'number' ? flat(color) : color, x, y, z);
  parent.add(m);
  return m;
};
export const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

/** Senter beserta berkasnya; arah berkas = sumbu +z grup. */
export function buildTorch(parent) {
  const torch = joint(parent, 0, -2.3, 0.4);
  part(torch, 0.42, 0.42, 1.2, mat('metal'), 0, 0, 0.3);
  part(torch, 0.6, 0.6, 0.35, mat('metal'), 0, 0, 1.0);
  part(torch, 0.46, 0.46, 0.06, mat('lamp'), 0, 0, 1.2);
  D.detailFlashlight(torch);
  const beam = new THREE.SpotLight(0xffd9a0, 14, 12, 0.42, 0.6, 1.4);
  beam.position.set(0, 0, 1.3);
  beam.target.position.set(0, 0, 8);
  torch.add(beam, beam.target);
  return torch;
}
