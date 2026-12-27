// Tas selempang, buku catatan, dan pena Lina. Dipanggil sebelum penskalaan proporsi dan rig.
import { mat } from '../../../core/AssetManager.js';
import * as D from '../../shared/details.js';
import { part, joint } from '../../shared/parts.js';

export function addGear({ torso, armR, armL }) {
  const props = {};
  let accessory = null;
  const strap = part(torso, 0.26, 3.1, 0.08, 0x221c20, 0, 1.3, 0.74); strap.rotation.z = -0.72; strap.position.z = 0.78;
  const strapB = part(torso, 0.26, 3.1, 0.08, 0x221c20, 0, 1.3, -0.68); strapB.rotation.z = 0.72;
  accessory = joint(torso, 1.45, 0.2, -0.2); // pivot di sambungan tali
  accessory.name = 'Satchel';
  const bag = joint(accessory, 0.25, -0.58, 0); // di bawah tangan agar terlihat dari depan dan samping
  part(bag, 0.66, 1.05, 1.3, 0x2c2529, 0, 0, 0);
  const book = joint(armL, -0.25, -2.2, 0.6);
  part(book, 1.0, 0.22, 1.3, 0x8e1f2c, 0, 0, 0);
  part(book, 0.88, 0.1, 1.18, mat('linen'), 0, 0.14, 0);
  // tepi halaman dan emblem sampul: agar terbaca sebagai buku di depan jaket merahnya
  part(book, 0.9, 0.09, 0.05, mat('linen'), 0, -0.01, 0.66);
  part(book, 0.42, 0.03, 0.42, mat('gold'), 0, -0.12, 0.1);
  D.detailBag(torso, bag);
  D.detailNotebook(book);
  const pen = joint(armR, -0.08, -2.32, 0.55);
  pen.rotation.x = -0.55;
  D.createPen(pen);
  props.book = book; props.pen = pen;
  return { accessory, props };
}
