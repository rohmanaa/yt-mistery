// Syal krem, tas selempang kecil, dan bulu mata Ibu. Dipanggil sebelum penskalaan proporsi dan rig.
import { flat, mat } from '../../../core/AssetManager.js';
import * as D from '../../shared/details.js';
import { part, joint } from '../../shared/parts.js';

export function addGear({ torso, head, design: c }) {
  const scarf = flat(c.scarf), fold = flat(D.shade(c.scarf, 0.82));
  // lilitan syal mengelilingi leher (rendah, agar kepala tetap bebas menoleh)
  part(torso, 1.62, 0.26, 0.34, scarf, 0, 2.6, 0.56);
  part(torso, 1.62, 0.22, 0.3, scarf, 0, 2.58, -0.56);
  for (const s of [-1, 1]) part(torso, 0.32, 0.24, 1.1, scarf, s * 0.68, 2.59, 0);
  part(torso, 1.2, 0.2, 0.22, fold, 0.05, 2.38, 0.7);
  part(torso, 0.46, 1.15, 0.1, scarf, 0.2, 1.8, 0.75); // ujung menjuntai
  part(torso, 0.46, 0.09, 0.11, fold, 0.2, 1.42, 0.755);
  for (const x of [0.04, 0.2, 0.36]) part(torso, 0.08, 0.18, 0.08, fold, x, 1.15, 0.75); // rumbai
  for (const s of [-1, 1]) part(head, 0.16, 0.07, 0.05, flat(0x2a1a16), s * 0.89, 1.42, 1.23); // bulu mata
  // tas selempang kecil di pinggul kiri
  const leather = flat(0x6b3f24), trim = flat(0x4a2a17);
  const front = part(torso, 0.14, 3.0, 0.07, trim, 0, 1.3, 0.73); front.rotation.z = -0.72;
  const back = part(torso, 0.14, 3.0, 0.07, trim, 0, 1.3, -0.66); back.rotation.z = 0.72;
  const accessory = joint(torso, 1.3, 0.25, -0.15);
  accessory.name = 'Satchel';
  part(accessory, 0.12, 0.85, 0.07, trim, 0.22, -0.4, 0); // tali turun ke tas, di luar paha
  const bag = joint(accessory, 0.3, -1.12, -0.05); // di bawah telapak tangan supaya terlihat
  part(bag, 0.5, 0.8, 0.95, leather, 0, 0, 0);
  part(bag, 0.56, 0.34, 1.0, trim, 0, 0.27, 0);
  part(bag, 0.1, 0.14, 0.14, mat('gold'), 0.29, 0.12, 0);
  return { accessory, props: {} };
}
