// Detail karakter V2. Hanya menambah voxel tipis di permukaan; ukuran dan pivot dasar tidak berubah.
import * as THREE from 'three';
import { box, flat, mat } from '../../core/AssetManager.js';
import { anatomy as ariAnatomy } from '../ari/rig/AriRig.js';

const material = (c) => (typeof c === 'number' ? flat(c) : c);
export function add(parent, w, h, d, c, x, y, z) { const m = box(w, h, d, material(c), x, y, z); parent.add(m); return m; }
const group = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
export const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();

/** Gambar piksel: baris string '0/1' pada bidang depan (+z). */
export function addPixels(parent, rows, cell, c, x, y, z, depth = 0.04) {
  rows.forEach((row, j) => [...row].forEach((bit, i) => {
    if (bit === '1') add(parent, cell, cell, depth, c, x + (i - (row.length - 1) / 2) * cell, y + ((rows.length - 1) / 2 - j) * cell, z);
  }));
}
export function addBuckle(parent, x, y, z, s = 0.3, c = mat('metal')) {
  for (const k of [-1, 1]) { add(parent, s, s * 0.22, 0.06, c, x, y + k * s * 0.4, z); add(parent, s * 0.22, s * 0.6, 0.06, c, x + k * s * 0.39, y, z); }
  add(parent, s * 0.14, s * 0.6, 0.07, c, x, y, z);
}
export function addButton(parent, x, y, z, c = mat('gold'), s = 0.16) { add(parent, s, s, 0.08, c, x, y, z); add(parent, s * 0.4, s * 0.4, 0.03, 0x8a6418, x, y, z + 0.05); }
export function addStitches(parent, x, y, z, length, c, vertical = false, step = 0.2) {
  for (let t = -length / 2; t <= length / 2; t += step) add(parent, vertical ? 0.035 : 0.1, vertical ? 0.1 : 0.035, 0.02, c, x + (vertical ? 0 : t), y + (vertical ? t : 0), z);
}

const brass = () => flat(0xd9a32c, 0.42, 0.25); // emas seragam, tetap terbaca saat redup

// ---------- Wajah ----------
const MOUTHS = {
  datar: [[0, 0, 0.6, 0.12], [0, -0.11, 0.34, 0.07, 0xc98470]],
  kecil: [[0, 0, 0.34, 0.12], [0, -0.11, 0.2, 0.07, 0xc98470]],
  senyum: [[0, -0.07, 0.56, 0.11], [-0.36, 0.03, 0.17, 0.11], [0.36, 0.03, 0.17, 0.11]],
  seringai: [[-0.06, 0, 0.46, 0.11], [0.25, 0.08, 0.18, 0.11]],
  cemberut: [[0, 0.04, 0.42, 0.11], [-0.28, -0.06, 0.16, 0.11], [0.28, -0.06, 0.16, 0.11]],
  miring: [[-0.1, -0.03, 0.26, 0.11], [0.14, 0.04, 0.24, 0.11]],
  sedikit: [[0, -0.01, 0.36, 0.22, 0x5a2320], [0, -0.16, 0.24, 0.06, 0xc98470]],
  cemas: [[-0.24, -0.04, 0.17, 0.1], [-0.08, 0.03, 0.17, 0.1], [0.08, -0.03, 0.17, 0.1], [0.24, 0.04, 0.17, 0.1]],
  rapat: [[0, 0, 0.78, 0.075], [-0.41, 0, 0.07, 0.16], [0.41, 0, 0.07, 0.16]],
  terbuka: [[0, -0.05, 0.42, 0.44, 0x5a2320], [0, 0.13, 0.34, 0.08, 0xf2eee6, 0.012], [0, -0.21, 0.26, 0.08, 0xc4676a, 0.012]],
  lebar: [[0, -0.02, 0.7, 0.3, 0x5a2320], [0, 0.09, 0.58, 0.08, 0xf2eee6, 0.012]],
};

/** Wajah per karakter: setiap bagian memakai ukuran dan jarak dari profil (anatomy.js), bukan skala seluruh kepala. */
export function createFace(head, c, skin, f = ariAnatomy.face) {
  const face = { eyes: [], brows: [], pupils: [], mouths: {}, eyeX: f.eyeX };
  const iris = c.hairStyle === 'long' ? 0x4a2b1f : c.hairStyle === 'cap' ? 0x3a2a30 : 0x5a3318;
  const EW = f.eyeW, EH = f.eyeH;
  face.irisMat = flat(iris).clone(); face.irisMat.userData.owned = true; // milik karakter ini saja, supaya warnanya bisa berubah
  for (const x of [-f.eyeX, f.eyeX]) {
    const side = Math.sign(x);
    const eye = group(head, x, 1.25, 1.21), open = group(eye, 0, 0, 0), closed = group(eye, 0, 0, 0);
    add(open, 0.55 * EW, 0.46 * EH, 0.04, 0xf4f4f4, 0, 0, 0);
    const pupil = group(open, 0, 0, 0);
    add(pupil, 0.3 * EW, 0.46 * EH, 0.02, face.irisMat, -side * 0.1 * EW, 0, 0.03);
    add(pupil, 0.18 * EW, 0.28 * EH, 0.02, 0x120a08, -side * 0.1 * EW, -0.03 * EH, 0.045);
    add(pupil, 0.08 * EW, 0.08 * EH, 0.02, 0xffffff, (-side * 0.1 - 0.05) * EW, 0.12 * EH, 0.06);
    add(open, 0.55 * EW, 0.035 * EH, 0.03, 0xb9785c, 0, -0.25 * EH, 0.02); // garis kelopak bawah
    add(pupil, 0.045 * EW, 0.045 * EH, 0.02, 0xffffff, (-side * 0.1 + 0.06) * EW, -0.12 * EH, 0.062); // kilau kedua
    for (const [px, py] of [[-0.19, -0.05], [0, 0.06], [0.19, -0.05]]) add(closed, 0.2 * EW, 0.11 * EH, 0.05, 0x2a1a16, px * EW, py * EH, 0);
    const calm = group(eye, 0, 0, 0); // terpejam tenang (garis datar)
    add(calm, 0.56 * EW, 0.1 * EH, 0.05, 0x2a1a16, 0, -0.02 * EH, 0); add(calm, 0.12 * EW, 0.07 * EH, 0.05, 0x2a1a16, side * 0.3 * EW, -0.08 * EH, 0);
    closed.visible = calm.visible = false;
    const lidSkin = group(eye, 0, 0.25 * EH, 0.085), lidLine = group(eye, 0, 0.25 * EH, 0.1); // kelopak: turun dari tepi atas
    add(lidSkin, 0.62 * EW, EH, 0.02, skin, 0, -0.5 * EH, 0);
    add(lidLine, 0.62 * EW, 0.07 * EH, 0.02, 0x2a1a16, 0, 0, 0);
    lidSkin.visible = lidLine.visible = false;
    eye.userData = { open, closed, calm, lidSkin, lidLine };
    face.eyes.push(eye); face.pupils.push(pupil);
    const brow = group(head, x, 1.68, 1.23);
    add(brow, 0.46 * f.browW, 0.15 * f.browT, 0.08, c.hair, -side * 0.11 * f.browW, 0, 0);
    add(brow, 0.24 * f.browW, 0.05 * f.browT, 0.085, shade(c.hair, 1.5), -side * 0.18 * f.browW, 0.05 * f.browT, 0);
    const tip = group(brow, 0, 0, 0);
    add(tip, 0.26 * f.browW, 0.13 * f.browT, 0.08, c.hair, side * 0.23 * f.browW, 0, 0);
    brow.userData.tip = tip;
    face.brows.push(brow);
    add(head, 0.3, 0.12, 0.03, 0xe89a80, x * 2.8 * f.eyeX, 0.78, 1.205); // rona pipi
  }
  for (const [name, parts] of Object.entries(MOUTHS)) {
    const g = group(head, 0, 0.5, 1.22);
    for (const [x, y, w, h, color = 0x8a4636, z = 0] of parts) add(g, w * f.mouthW, h * f.mouthH, 0.05, color, x * f.mouthW, y * f.mouthH, z);
    g.visible = name === 'datar';
    face.mouths[name] = g;
  }
  const nose = group(head, 0, 0.88, 1.24); // hidung: lebar dan tinggi dari profil
  add(nose, 0.28 * f.noseW, 0.26 * f.noseH, 0.14, 0xdd9f78, 0, 0, 0);
  add(nose, 0.28 * f.noseW, 0.06 * f.noseH, 0.02, 0xc4825e, 0, -0.11 * f.noseH, 0.075);
  for (const s of [-1, 1]) add(head, f.earW, f.earH, 0.32, 0xdd9f78, s * 1.27, 1.0, 0.55); // telinga
  return face;
}

// ---------- Badan ----------
export function detailTorso(t, c, name) {
  const seam = shade(c.top, 0.55), hi = shade(c.top, 1.3), gold = brass();
  if (name === 'attendant') {
    for (const s of [-1, 1]) {
      add(t, 0.07, 2.25, 0.03, gold, s * 0.98, 1.2, 0.645); // lis depan
      add(t, 0.55, 0.3, 0.12, 0x8a1f31, s * 0.36, 2.36, 0.68); // kerah berdiri
      add(t, 0.55, 0.06, 0.13, gold, s * 0.36, 2.52, 0.69);
      for (const y of [0.6, 1.2, 1.8]) addButton(t, s * 0.45, y, 0.72, brass(), 0.2);
      add(t, 0.5, 0.06, 0.04, gold, s * 0.66, 0.42, 0.65); // lis saku
      addStitches(t, s * 1.115, 1.2, 0, 2.1, seam, true);
    }
    add(t, 0.46, 0.52, 0.05, brass(), 0.68, 1.94, 0.66); // insignia hotel: R berbingkai
    add(t, 0.36, 0.42, 0.04, 0x4a0f18, 0.68, 1.94, 0.695);
    addPixels(t, ['110', '101', '110', '101'], 0.075, brass(), 0.68, 1.94, 0.725);
    for (const s of [-1, 1]) add(t, 0.2, 0.14, 0.04, brass(), s * 0.36, 2.4, 0.76); // lencana kerah
    add(t, 2.27, 0.05, 1.31, seam, 0, 0.22, 0);
    for (const x of [-0.7, 0, 0.7]) addButton(t, x, 0.5, -0.66, brass());
    add(t, 0.05, 2.1, 0.02, seam, 0, 1.15, -0.635);
  } else if (c.outfit === 'cardigan') { // kardigan rajut: tanpa resleting, tepi rajut dan kancing kayu
    for (const s of [-1, 1]) {
      add(t, 0.16, 2.3, 0.05, hi, s * 0.5, 1.2, 0.66);
      add(t, 0.5, 0.06, 0.05, seam, s * 0.8, 0.82, 0.65); // tepi saku
      add(t, 0.02, 2.4, 0.06, seam, s * 1.11, 1.2, 0);
      for (let y = 0.3; y < 2.2; y += 0.3) add(t, 0.5, 0.025, 0.02, seam, s * 0.83, y < 0.9 ? y * 0.6 : y, 0.64);
    }
    for (const y of [0.55, 1.05, 1.55]) add(t, 0.11, 0.11, 0.05, 0x6b4a32, -0.5, y, 0.7);
    add(t, 2.24, 0.24, 1.29, seam, 0, 0.16, 0); // ban bawah
  } else {
    for (const s of [-1, 1]) {
      add(t, 0.46, 0.34, 0.14, hi, s * 0.56, 2.38, 0.7).rotation.z = s * -0.45; // kerah
      add(t, 0.06, 2.3, 0.03, mat('metal'), s * 0.43, 1.2, 0.675); // resleting
      for (let y = 0.15; y < 2.2; y += 0.14) add(t, 0.05, 0.05, 0.02, 0xc9ced6, s * 0.39, y, 0.685);
      add(t, 0.46, 0.07, 0.05, seam, s * 0.78, 0.86, 0.65); // tutup saku
      addStitches(t, s * 0.78, 0.72, 0.64, 0.4, hi);
      add(t, 0.02, 2.4, 0.06, seam, s * 1.11, 1.2, 0); // jahitan samping
      add(t, 0.04, 0.03, 1.2, seam, s * 0.8, 2.515, 0);
      add(t, 0.64, 0.2, 0.04, seam, s * 0.76, 0.1, 0.645); // karet bawah
    }
    add(t, 0.1, 0.2, 0.06, mat('metal'), 0.43, 2.0, 0.73); // kepala resleting
    add(t, 0.42, 0.08, 0.06, c.inner === 0xe4e6ea ? 0xc3c8d1 : c.inner, 0, 2.42, 0.66);
    for (const s of [-1, 1]) { add(t, 0.05, 0.42, 0.03, mat('metal'), s * 0.93, 1.3, 0.65).rotation.z = s * 0.35; add(t, 0.26, 0.05, 0.08, shade(c.top, 1.45), s * 0.68, 2.48, 0.7).rotation.z = s * -0.45; }
    add(t, 2.22, 0.2, 0.04, seam, 0, 0.1, -0.645);
  }
  if (c.outfit === 'cardigan') return; // tertutup ban bawah kardigan
  add(t, 2.16, 0.14, 1.27, shade(c.pants, 0.55), 0, -0.04, 0); // sabuk
  add(t, 0.3, 0.14, 0.05, name === 'attendant' ? gold : mat('metal'), 0, -0.04, 0.65);
}

export function detailArm(arm, c, side, formal) {
  const sleeve = c.sleeve ?? c.top, seam = shade(sleeve, 0.68), cuff = c.sleeve ? c.top : shade(c.top, 0.72);
  add(arm, 0.86, 0.05, 0.99, seam, 0, 0.0, 0); // jahitan bahu
  add(arm, 0.02, 1.5, 0.05, seam, side * 0.415, -0.8, 0);
  add(arm, 0.6, 0.04, 0.02, seam, 0, -0.82, 0.48); add(arm, 0.4, 0.04, 0.02, seam, 0.1, -0.98, 0.48); // lipatan siku
  if (formal) {
    for (const y of [-1.56, -1.66]) add(arm, 0.88, 0.04, 1.01, brass(), 0, y, 0);
    addButton(arm, side * 0.45, -1.42, 0.2);
    add(arm, 0.92, 0.12, 1.04, brass(), 0, 0.24, 0); add(arm, 0.66, 0.05, 0.76, 0x6f1726, 0, 0.32, 0); // epaulet
    addButton(arm, 0, 0.36, 0.2, brass(), 0.14);
    for (let k = -2; k <= 2; k++) add(arm, 0.04, 0.16, 0.09, brass(), side * 0.46, 0.11, k * 0.2); // rumbai bahu
  } else {
    add(arm, 0.89, 0.07, 1.02, cuff, 0, -1.6, 0);
    add(arm, 0.89, 0.07, 1.02, cuff, 0, -1.84, 0);
    addButton(arm, side * 0.2, -1.72, 0.51, mat('metal'), 0.11);
  }
  add(arm, 0.2, 0.3, 0.2, 0xdd9f78, -side * 0.3, -2.12, 0.4); // ibu jari
}

export function detailLeg(leg, c, side, formal) {
  const seam = shade(c.pants, 0.6), hi = shade(c.pants, 1.35), welt = formal ? 0x3a2a26 : 0xf2f2f2;
  add(leg, 0.02, 2.15, 0.05, seam, side * 0.505, -1.1, 0);
  add(leg, 0.6, 0.05, 0.02, seam, 0, -1.25, 0.53); add(leg, 0.34, 0.04, 0.02, hi, -0.1, -1.36, 0.53);
  add(leg, 0.05, 0.5, 0.02, seam, side * 0.3, -0.3, 0.53);
  add(leg, 1.05, 0.12, 1.1, seam, 0, -2.2, 0); // ujung celana
  add(leg, 1.12, 0.05, 1.34, welt, 0, -2.62, 0.1);
  add(leg, 1.12, 0.06, 1.34, shade(c.sole, formal ? 0.6 : 0.55), 0, -2.77, 0.1); // tapak
  add(leg, 1.08, 0.2, 0.3, formal ? 0x2e1c1a : 0xf2f2f2, 0, -2.5, 0.6); // ujung sepatu
  if (formal) { add(leg, 0.3, 0.04, 0.02, 0x8a7a74, -0.22, -2.4, 0.76); add(leg, 0.9, 0.04, 0.02, 0x3a2a26, 0, -2.3, 0.71); }
  else {
    for (let k = 0; k < 3; k++) add(leg, 0.5 - k * 0.04, 0.05, 0.08, 0xf2f2f2, 0, -2.25, 0.38 + k * 0.13);
    add(leg, 0.34, 0.18, 0.06, shade(c.shoe, 1.3), 0, -2.3, -0.56);
    for (const s of [-1, 1]) add(leg, 0.03, 0.08, 0.7, 0xf2f2f2, s * 0.535, -2.45, 0);
  }
}

// ---------- Perlengkapan ----------
export function detailBackpack(t) {
  const strap = 0x5c3519, dark = 0x4a2a15;
  for (const x of [-0.875, 0.875]) {
    add(t, 0.24, 0.07, 1.4, strap, x, 2.53, 0.02); // tali lewat bahu
    addBuckle(t, x, 1.2, 0.79, 0.32, mat('gold'));
    add(t, 0.16, 0.3, 0.05, dark, x, 0.68, 0.73);
    add(t, 0.3, 0.1, 0.09, dark, x, 0.9, 0.76); // penahan tali
    addStitches(t, x, 1.95, 0.765, 0.8, 0xc09060, true, 0.18);
  }
  add(t, 1.96, 0.5, 0.91, 0x8d5a30, 0, 2.06, -1.1); // tutup atas
  add(t, 0.6, 0.14, 0.2, dark, 0, 2.42, -1.2); // pegangan
  for (const x of [-0.5, 0.5]) { add(t, 0.34, 0.34, 0.03, dark, x, 1.78, -1.585); addBuckle(t, x, 1.78, -1.61, 0.3, brass()); }
  add(t, 1.3, 0.05, 0.03, mat('metal'), 0, 1.06, -1.735); add(t, 0.08, 0.18, 0.05, mat('metal'), 0.45, 0.97, -1.75);
  for (const s of [-1, 1]) { add(t, 0.14, 0.8, 0.6, 0x6a3f20, s * 1.0, 0.75, -1.12); add(t, 0.16, 0.08, 0.62, dark, s * 1.0, 1.14, -1.12); }
  addStitches(t, 0, 0.55, -1.735, 1.2, 0xc09060);
}
export function detailHood(t, c) {
  add(t, 1.98, 0.3, 0.62, c.top, 0, 2.62, -0.82);
  add(t, 1.6, 0.14, 0.4, shade(c.top, 0.62), 0, 2.8, -0.76);
  for (const s of [-1, 1]) add(t, 0.28, 0.4, 0.9, c.top, s * 0.98, 2.55, -0.3);
}
export function detailFlashlight(torch) {
  for (const z of [-0.05, 0.13, 0.31, 0.49]) add(torch, 0.47, 0.47, 0.06, 0x23262c, 0, 0, z); // grip
  add(torch, 0.5, 0.5, 0.14, mat('metal'), 0, 0, -0.34); // tutup belakang
  add(torch, 0.14, 0.08, 0.22, 0xc0392b, 0, 0.25, 0.62); // sakelar
  add(torch, 0.66, 0.66, 0.06, 0x23262c, 0, 0, 0.84);
  add(torch, 0.63, 0.63, 0.08, brass(), 0, 0, 0.95); // cincin kepala senter
  for (const s of [-1, 1]) { add(torch, 0.64, 0.08, 0.09, mat('gold'), 0, s * 0.28, 1.21); add(torch, 0.08, 0.48, 0.09, mat('gold'), s * 0.28, 0, 1.21); }
}
export function detailBag(t, bag) {
  add(bag, 0.74, 0.44, 1.36, 0x453a42, 0, 0.36, 0); // tutup tas
  add(bag, 0.76, 0.05, 1.38, 0x6a5c64, 0, 0.13, 0);
  addBuckle(bag, 0, 0.2, 0.71, 0.3, brass());
  add(bag, 0.7, 0.05, 1.34, 0x171216, 0, -0.34, 0);
  addStitches(bag, 0, -0.44, 0.67, 0.5, 0x8a7a84);
  add(bag, 0.14, 0.45, 0.12, 0x221c20, -0.12, 0.74, 0.2); // sambungan tali
  const onStrap = group(t, 0, 1.3, 0.84); onStrap.rotation.z = -0.72;
  addBuckle(onStrap, 0, 0.25, 0, 0.4, brass());
  for (const y of [-1.0, -0.6, 0.95]) add(onStrap, 0.18, 0.04, 0.02, 0x6a5c64, 0, y, -0.01);
}
export function detailNotebook(book) {
  add(book, 0.14, 0.26, 1.32, 0x6c1621, -0.47, 0.02, 0); // punggung
  for (let i = 0; i < 6; i++) add(book, 0.2, 0.06, 0.06, mat('metal'), -0.5, 0.17, -0.5 + i * 0.2);
  add(book, 0.94, 0.05, 1.24, 0x8e1f2c, 0.02, 0.22, 0); // sampul atas
  add(book, 0.55, 0.02, 0.34, 0xe8dcc0, 0.02, 0.255, -0.2);
  for (const y of [0.11, 0.165]) add(book, 0.02, 0.012, 1.17, 0xa89f8c, 0.445, y, 0); // tepi halaman
  add(book, 0.1, 0.3, 0.06, mat('gold'), 0.2, 0.11, 0.66); // pembatas
  add(book, 0.09, 0.03, 1.27, 0x2a1014, 0.3, 0.26, 0); // karet pengikat
}
export function createPen(g) {
  add(g, 0.17, 0.17, 0.9, 0x2456a8, 0, 0, 0.2);
  add(g, 0.19, 0.19, 0.26, 0x17325f, 0, 0, -0.36); // tutup
  add(g, 0.06, 0.05, 0.45, mat('metal'), 0, 0.12, -0.22); // klip
  add(g, 0.19, 0.19, 0.08, mat('metal'), 0, 0, 0.6);
  add(g, 0.11, 0.11, 0.14, mat('metal'), 0, 0, 0.71);
  add(g, 0.05, 0.05, 0.08, 0x23201f, 0, 0, 0.81);
}

// ---------- Topi petugas ----------
export function detailCap(head) {
  const gold = brass();
  add(head, 2.89, 0.2, 2.79, gold, 0, 2.76, 0); // pita emas
  add(head, 2.93, 0.05, 2.83, 0x8a6418, 0, 2.65, 0);
  add(head, 2.79, 0.08, 2.69, gold, 0, 3.6, 0); // lis atas
  add(head, 2.4, 0.08, 2.3, 0x8a2032, 0, 3.66, 0);
  for (const s of [-1, 1]) addButton(head, s * 1.22, 2.76, 1.45, gold);
  add(head, 0.56, 0.56, 0.07, gold, 0, 3.17, 1.36); // emblem persegi
  add(head, 0.38, 0.38, 0.03, 0x7c1a2a, 0, 3.17, 1.405);
  add(head, 0.18, 0.18, 0.04, gold, 0, 3.17, 1.43).rotation.z = Math.PI / 4; // permata belah ketupat
}
