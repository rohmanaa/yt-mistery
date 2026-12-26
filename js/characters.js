// Character System. Satuan lokal = blok karakter (tinggi 8); diskalakan 0.25 -> 2 blok dunia.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, flat, mat } from './assets.js';
import * as D from './details.js';

export const CHARACTER_SCALE = 0.25;

/** Gabungkan balok statis per sendi dan per material agar draw call tetap rendah. */
export function bakeParts(root) {
  const groups = [];
  root.traverse((o) => { if (o.isGroup) groups.push(o); });
  for (const g of groups) {
    const byMat = new Map();
    for (const m of g.children) if (m.isMesh && !m.userData.dynamic) (byMat.get(m.material) ?? byMat.set(m.material, []).get(m.material)).push(m);
    for (const [material, meshes] of byMat) {
      if (meshes.length < 2) continue;
      const geos = meshes.map((m) => { m.updateMatrix(); return m.geometry.clone().applyMatrix4(m.matrix); });
      const merged = new THREE.Mesh(mergeGeometries(geos), material);
      merged.castShadow = merged.receiveShadow = true;
      geos.forEach((x) => x.dispose());
      g.remove(...meshes);
      g.add(merged);
    }
  }
}
const SKIN = 0xf0b58a;

export const DESIGNS = {
  ari: { hair: 0x4a2815, hairAlt: 0x5e3519, top: 0x1d4aa8, inner: 0xe4e6ea, pants: 0x232c3c, shoe: 0x1d4aa8, sole: 0xe8e8e8, hairStyle: 'short' },
  lina: { hair: 0x17131a, hairAlt: 0x241d27, top: 0x941f2e, inner: 0xe4e6ea, sleeve: 0xe4e6ea, pants: 0x52687f, shoe: 0x8e2b33, sole: 0xe8e8e8, hairStyle: 'long' },
  attendant: { hair: 0x151114, hairAlt: 0x201a1e, top: 0x6f1726, inner: 0x6f1726, pants: 0x241c20, shoe: 0x1a1010, sole: 0x1a1010, hairStyle: 'cap' },
};

const part = (parent, w, h, d, color, x, y, z) => {
  const m = box(w, h, d, typeof color === 'number' ? flat(color) : color, x, y, z);
  parent.add(m);
  return m;
};
const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

export function createVoxelHair(head, c) {
  // Rambut: kubus-kubus 0.5 di atas, belakang, samping, plus poni.
  const s = 0.5;
  const cube = (x, y, z, alt, sc = 1) => part(head, s * sc, s * sc, s * sc, alt ? c.hairAlt : c.hair, x, y, z);
  // Alas rambut padat agar siluetnya tebal seperti di Sheet A/B.
  const long = c.hairStyle === 'long';
  part(head, 2.66, 0.34, 2.56, c.hair, 0, 2.68, -0.02);
  part(head, 2.7, long ? 2.9 : 2.0, 0.3, c.hair, 0, long ? 1.25 : 1.7, -1.3);
  for (const side of [-1.32, 1.32]) part(head, 0.22, long ? 2.7 : 1.1, long ? 1.5 : 1.7, c.hair, side, long ? 1.3 : 2.15, long ? -0.5 : -0.4);
  const xs = [-1.2, -0.72, -0.24, 0.24, 0.72, 1.2];
  const cap = c.hairStyle === 'cap';
  xs.forEach((x, i) => {
    if (!cap) [-1.2, -0.72, -0.24, 0.24, 0.72, 1.15].forEach((z, j) => cube(x, 2.7 + ((i * 3 + j) % 3) * 0.07, z, (i + j) % 3 === 0));
    const low = c.hairStyle === 'long' ? -0.6 : 0.45;
    for (let y = 2.3; y >= low; y -= 0.46) cube(x, y, -1.32, (i + Math.round(y * 2)) % 3 === 0);
  });
  for (const side of [-1.34, 1.34]) {
    const low = c.hairStyle === 'long' ? -0.4 : 1.5;
    (c.hairStyle === 'long' ? [-0.9, -0.42, 0.06] : [-0.9, -0.42, 0.06, 0.54]).forEach((z, j) => {
      for (let y = 2.35; y >= (j > 2 && c.hairStyle !== 'long' ? 2 : low); y -= 0.46) cube(side, y, z, (j + Math.round(y * 3)) % 3 === 0);
    });
  }
  if (c.hairStyle !== 'cap') {
    const fringe = c.hairStyle === 'long' ? [[-1.1, 2.35], [-0.65, 2.45], [-0.2, 2.55], [0.7, 2.5], [1.12, 2.3]] : [[-1.1, 2.3], [-0.65, 2.5], [-0.2, 2.35], [0.25, 2.5], [0.7, 2.55], [1.12, 2.35]];
    fringe.forEach(([x, y], i) => cube(x, y, 1.3, i % 2, 0.95));
  }
  D.addHairLayers(head, c);
  D.addHairClumps(head, c);
}

export function createVoxelHead(parent, c) {
  const head = joint(parent, 0, 5.3, 0);
  part(head, 2.5, 2.6, 2.4, SKIN, 0, 1.3, 0);
  const face = D.createFace(head, c, SKIN);
  createVoxelHair(head, c);
  const veil = new THREE.MeshBasicMaterial({ color: 0x05030a, transparent: true, opacity: 0.55, depthWrite: false });
  face.shade = box(2.52, 1.5, 0.02, veil, 0, 1.65, 1.34);
  face.shade.castShadow = face.shade.receiveShadow = false;
  face.shade.visible = false;
  head.add(face.shade);
  if (c.hairStyle === 'cap') {
    part(head, 2.85, 0.28, 2.75, mat('gold'), 0, 2.72, 0);
    part(head, 2.75, 0.75, 2.65, 0x7c1a2a, 0, 3.22, 0);
    D.detailCap(head);
  }
  return { head, face };
}

export function createVoxelBody(parent, c, name) {
  const torso = joint(parent, 0, 2.8, 0);
  part(torso, 2.2, 2.5, 1.25, c.top, 0, 1.25, 0);
  if (name === 'attendant') {
    part(torso, 0.16, 2.3, 0.05, flat(0xd9a32c, 0.42, 0.25), 0, 1.25, 0.64);
    for (const y of [0.6, 1.2, 1.8]) part(torso, 0.8, 0.18, 0.08, flat(0xd9a32c, 0.42, 0.25), 0, y, 0.66);
    part(torso, 2.26, 0.22, 1.3, flat(0xd9a32c, 0.42, 0.25), 0, 2.38, 0);
    part(torso, 2.24, 0.16, 1.28, 0x2a1014, 0, 0.1, 0);
  } else {
    part(torso, 0.85, 2.5, 0.05, c.inner, 0, 1.25, 0.64);
    for (const x of [-0.56, 0.56]) part(torso, 0.3, 1.1, 0.14, c.top, x, 1.95, 0.67);
    part(torso, 1.9, 0.4, 0.45, c.top, 0, 2.5, -0.65); // kerah/hoodie
  }
  D.detailTorso(torso, c, name);
  return torso;
}

function limbs(root, torso, c) {
  const legs = [-0.56, 0.56].map((x) => {
    const leg = joint(root, x, 2.8, 0);
    part(leg, 1.0, 2.3, 1.05, c.pants, 0, -1.15, 0);
    part(leg, 1.06, 0.38, 1.25, c.shoe, 0, -2.45, 0.08);
    part(leg, 1.1, 0.18, 1.32, c.sole, 0, -2.71, 0.1);
    D.detailLeg(leg, c, Math.sign(x), c.hairStyle === 'cap');
    return leg;
  });
  const arms = [-1.53, 1.53].map((x) => {
    const arm = joint(torso, x, 2.3, 0);
    part(arm, 0.82, 1.9, 0.95, c.sleeve ?? c.top, 0, -0.75, 0);
    part(arm, 0.86, 0.28, 0.99, c.sleeve ? c.top : c.inner === c.top ? flat(0xd9a32c, 0.42, 0.25) : c.top, 0, -1.72, 0);
    part(arm, 0.76, 0.6, 0.88, SKIN, 0, -2.14, 0);
    D.detailArm(arm, c, Math.sign(x), c.hairStyle === 'cap');
    return arm;
  });
  return { legs, arms };
}

export function createVoxelCharacter(name) {
  const c = DESIGNS[name];
  const object = new THREE.Group(), root = joint(object, 0, 0, 0);
  const torso = createVoxelBody(root, c, name);
  const { head, face } = createVoxelHead(torso, c);
  head.position.y = 2.5;
  const { legs, arms } = limbs(root, torso, c);
  const [armR, armL] = arms; // karakter menghadap +z: tangan kanannya ada di -x
  const props = {};
  if (name === 'ari') {
    part(torso, 1.9, 2.0, 0.85, 0x7a4a26, 0, 1.25, -1.1);
    part(torso, 1.5, 0.75, 0.25, 0x8d5a30, 0, 0.8, -1.6);
    for (const x of [-0.5, 0.5]) { part(torso, 0.18, 0.75, 0.05, mat('gold'), x, 1.6, -1.56); part(torso, 0.24, 1.6, 0.06, 0x5c3519, x * 1.75, 1.6, 0.73); }
    const torch = joint(armR, 0, -2.3, 0.4);
    part(torch, 0.42, 0.42, 1.2, mat('metal'), 0, 0, 0.3);
    part(torch, 0.6, 0.6, 0.35, mat('metal'), 0, 0, 1.0);
    part(torch, 0.46, 0.46, 0.06, mat('lamp'), 0, 0, 1.2);
    D.detailFlashlight(torch);
    D.detailBackpack(torso);
    D.detailHood(torso, c);
    const beam = new THREE.SpotLight(0xffd9a0, 14, 12, 0.42, 0.6, 1.4);
    beam.position.set(0, 0, 1.3);
    beam.target.position.set(0, 0, 8);
    torch.add(beam, beam.target);
    props.torch = torch; props.beam = beam;
  }
  if (name === 'lina') {
    const strap = part(torso, 0.26, 3.1, 0.08, 0x221c20, 0, 1.3, 0.74); strap.rotation.z = -0.72; strap.position.z = 0.78;
    const strapB = part(torso, 0.26, 3.1, 0.08, 0x221c20, 0, 1.3, -0.68); strapB.rotation.z = 0.72;
    const bag = joint(torso, 1.7, -0.38, -0.2); // di bawah tangan agar terlihat dari depan dan samping
    part(bag, 0.66, 1.05, 1.3, 0x2c2529, 0, 0, 0);
    const book = joint(armL, -0.25, -2.2, 0.6);
    part(book, 1.0, 0.22, 1.3, 0x8e1f2c, 0, 0, 0);
    part(book, 0.88, 0.1, 1.18, mat('linen'), 0, 0.14, 0);
    D.detailBag(torso, bag);
    D.detailNotebook(book);
    const pen = joint(armR, -0.08, -2.32, 0.55);
    pen.rotation.x = -0.55;
    D.createPen(pen);
    props.book = book; props.pen = pen;
  }
  object.scale.setScalar(CHARACTER_SCALE);
  bakeParts(object);
  return { name, object, root, torso, head, face, armL, armR, legL: legs[1], legR: legs[0], props };
}

// brow: [naik, kemiringan, asimetri] · eye: tinggi mata · mouth: [lebar, tinggi]
// look: geser pupil · hand: tangan ke dagu · shade: wajah berbayang
const E = (brow, eye, mouth, extra = {}) => ({ brow, eye, mouth, look: 0, ...extra });
export const EXPRESSIONS = {
  netral: E([0, 0], 1, [1, 1]),
  penasaran: E([0.14, 0.08], 1.12, [0.7, 1], { look: 0.07 }),
  kaget: E([0.24, 0.12], 1.3, [0.7, 3.6]),
  takut: E([0.2, 0.34], 1.25, [1, 2.6]),
  bingung: E([0.06, 0.05, 0.2], 1, [0.6, 1.2], { look: -0.06 }),
  serius: E([-0.08, -0.22], 0.8, [1, 1]),
  berpikir: E([0.04, -0.06, 0.12], 0.9, [0.6, 1], { look: 0.08, hand: true }),
  yakin: E([0.02, -0.04], 0.3, [1.2, 1.3]),
  waspada: E([-0.02, -0.1], 0.72, [0.8, 1], { look: 0.1 }),
  khawatir: E([0.06, 0.26], 1, [0.65, 1.4]),
  tersenyum: E([0.04, 0], 0.3, [1.35, 1.6]),
  ramah: E([0.1, 0.04], 1, [1.4, 1.5]),
  'senyum tipis': E([0, 0, 0.06], 0.55, [1.25, 1]),
  menatap: E([-0.1, -0.03], 1.25, [0.9, 1]),
  menyelidik: E([-0.04, -0.1, 0.16], 0.6, [0.8, 1], { look: -0.08 }),
  tenang: E([0.02, 0.04], 0.6, [0.9, 1]),
  misterius: E([-0.08, -0.12], 0.55, [1.1, 0.8], { shade: true }),
};
/** Daftar ekspresi per karakter sesuai referensi. */
export const CHARACTER_EXPRESSIONS = {
  ari: ['netral', 'penasaran', 'kaget', 'serius', 'berpikir', 'yakin', 'takut', 'bingung'],
  lina: ['netral', 'berpikir', 'khawatir', 'yakin', 'waspada', 'kaget', 'tersenyum'],
  attendant: ['netral', 'ramah', 'menyelidik', 'misterius', 'senyum tipis', 'menatap', 'bingung', 'tenang'],
};
export function setExpression(ch, key) {
  const e = EXPRESSIONS[key], [lift, tilt, skew = 0] = e.brow;
  const style = D.FACE_STYLES[key] ?? {};
  ch.expression = key;
  ch.face.brows.forEach((b, i) => {
    b.position.y = 1.68 + lift + (i ? skew : 0);
    b.rotation.z = tilt * (i ? -1 : 1);
    b.userData.tip.position.y = style.brow ?? 0; // alis bertekuk: ujung luar naik/turun
  });
  ch.face.eyes.forEach((eye) => {
    eye.userData.open.visible = !style.closed;
    eye.userData.closed.visible = style.closed === 'closed';
    eye.userData.calm.visible = style.closed === 'calm';
    eye.scale.y = style.closed ? 1 : e.eye;
  });
  ch.face.pupils.forEach((p) => { p.position.x = e.look; });
  for (const [name, shape] of Object.entries(ch.face.mouths)) shape.visible = name === (style.mouth ?? 'datar');
  ch.face.shade.visible = !!e.shade;
}
