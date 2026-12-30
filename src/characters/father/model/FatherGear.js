// Jaket, kemeja kotak-kotak, saku kargo, ransel, janggut tipis, dan garis usia Ayah. Dipanggil sebelum penskalaan proporsi dan rig.
import { flat, mat } from '../../../core/AssetManager.js';
import * as D from '../../shared/details.js';
import { part, joint } from '../../shared/parts.js';

export function addGear({ torso, head, legs, design: c }) {
  const plaid = D.shade(c.inner, 0.62), light = D.shade(c.inner, 1.35);
  for (const x of [-0.24, 0.08]) part(torso, 0.07, 2.3, 0.012, flat(plaid), x, 1.22, 0.668);
  for (let y = 0.28; y < 2.3; y += 0.36) part(torso, 0.74, 0.06, 0.012, flat(plaid), 0, y, 0.672);
  part(torso, 0.025, 2.3, 0.012, flat(light), 0.25, 1.22, 0.677);
  legs.forEach((leg) => { // saku kargo di sisi luar paha
    const s = Math.sign(leg.position.x);
    part(leg, 0.1, 0.52, 0.64, flat(D.shade(c.pants, 1.12)), s * 0.54, -0.95, 0);
    part(leg, 0.12, 0.13, 0.68, flat(D.shade(c.pants, 0.75)), s * 0.55, -0.68, 0);
  });
  // janggut tipis: di bawah dan di atas bidang mulut, tidak menutupi bentuk mulut
  const stubble = flat(0x9c7356), dark = flat(0x6b4a34);
  part(head, 1.1, 0.17, 0.05, dark, 0, 0.1, 1.205);
  part(head, 2.36, 0.09, 2.3, stubble, 0, 0.03, 0.04);
  part(head, 0.86, 0.085, 0.05, dark, 0, 0.695, 1.215);
  for (const s of [-1, 1]) {
    part(head, 0.3, 0.42, 0.05, stubble, s * 0.95, 0.3, 1.2);
    part(head, 0.04, 0.7, 0.9, stubble, s * 1.205, 0.4, 0.74);
    part(head, 0.34, 0.035, 0.02, flat(0xc58a69), s * 0.62, 0.93, 1.21); // garis bawah mata
  }
  part(head, 0.9, 0.035, 0.02, flat(0xd49b77), 0, 2.02, 1.21); // garis dahi
  // ransel perjalanan
  const before = torso.children.length, canvas = 0x4b4a35, strap = flat(0x3b2a1a);
  part(torso, 1.7, 1.75, 0.72, flat(canvas), 0, 1.3, -1.0);
  part(torso, 1.76, 0.5, 0.8, flat(D.shade(canvas, 1.18)), 0, 2.05, -1.0);
  part(torso, 1.2, 0.7, 0.2, flat(D.shade(canvas, 0.85)), 0, 0.85, -1.45);
  for (const x of [-0.45, 0.45]) part(torso, 0.16, 0.9, 0.05, strap, x, 1.65, -1.42);
  const accessory = joint(torso, 0, 2.3, -0.66);
  accessory.name = 'Backpack';
  for (const o of torso.children.slice(before)) if (o.isMesh && o.position.z < -0.66) { o.position.sub(accessory.position); accessory.add(o); }
  for (const x of [-0.8, 0.8]) {
    part(torso, 0.22, 1.85, 0.07, strap, x, 1.58, 0.71);
    part(torso, 0.22, 0.08, 1.36, strap, x, 2.53, 0.02);
    D.addBuckle(torso, x, 1.15, 0.77, 0.26, mat('metal'));
  }
  return { accessory, props: {} };
}
