// Character System. Satuan lokal = blok karakter; diskalakan 0.25 -> dunia.
// Setiap karakter membangun tubuhnya dari profil anatominya sendiri (anatomy.js). Tidak ada template humanoid tunggal.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, flat, mat } from '../core/assets.js';
import * as D from './details.js';
import { buildRig } from './RigBuilder.js';
import { createVoxelHair } from './hair.js';
import { ANATOMY, metricsFor, scaleChildren } from './anatomy.js';
export { createVoxelHair, ANATOMY, metricsFor };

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

export function createVoxelHead(parent, c, prof) {
  const head = joint(parent, 0, 2.5, 0); // pivot leher, dalam ruang torso
  // kepala kubus; rahang = lapisan bawah yang lebarnya dari profil (tanpa dagu menonjol)
  const { jaw, jawH } = prof;
  part(head, 2.5, 2.6 - jawH, 2.4, SKIN, 0, jawH + (2.6 - jawH) / 2, 0);
  part(head, 2.5 * jaw, jawH, 2.4, SKIN, 0, jawH / 2, 0);
  const face = D.createFace(head, c, SKIN, prof);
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

export function createVoxelBody(parent, c, name, hip) {
  const torso = joint(parent, 0, hip, 0);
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

function limbs(root, torso, c, hip) {
  const legs = [-0.56, 0.56].map((x) => {
    const leg = joint(root, x, hip, 0);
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

/** Senter beserta berkasnya; arah berkas = sumbu +z grup. */
function buildTorch(parent) {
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
/** Senter tambahan di tangan kanan (untuk karakter yang tidak membawanya sejak awal). */
export function createHandTorch(ch) {
  const torch = buildTorch(ch.rig.RightHand);
  torch.position.set(0, -0.3, 0.4);
  torch.userData.borrowed = true;
  return torch;
}

export function createVoxelCharacter(name) {
  const c = DESIGNS[name], P = ANATOMY[name], M = metricsFor(name);
  const object = new THREE.Group(), root = joint(object, 0, 0, 0);
  const torso = createVoxelBody(root, c, name, M.HIP);
  const { head, face } = createVoxelHead(torso, c, P.face);
  const { legs, arms } = limbs(root, torso, c, M.HIP);
  const [armR, armL] = arms; // karakter menghadap +z: tangan kanannya ada di -x
  const props = {};
  let accessory = null; // ransel / tas: sendi sendiri agar bisa berayun
  if (name === 'ari') {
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
  }
  if (name === 'lina') {
    const strap = part(torso, 0.26, 3.1, 0.08, 0x221c20, 0, 1.3, 0.74); strap.rotation.z = -0.72; strap.position.z = 0.78;
    const strapB = part(torso, 0.26, 3.1, 0.08, 0x221c20, 0, 1.3, -0.68); strapB.rotation.z = 0.72;
    accessory = joint(torso, 1.45, 0.2, -0.2); // pivot di sambungan tali
    accessory.name = 'Satchel';
    const bag = joint(accessory, 0.25, -0.58, 0); // di bawah tangan agar terlihat dari depan dan samping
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

  // Proporsi: setiap bagian diskalakan sendiri (geometri dan detail ikut). Dilakukan sebelum rig dibangun.
  legs.forEach((l) => scaleChildren(l, P.legs.w, P.legs.len, P.legs.w));
  arms.forEach((a) => scaleChildren(a, P.arms.w, P.arms.len, P.arms.w));
  scaleChildren(torso, P.torso.w, P.torso.k, P.torso.d); // juga memindahkan pivot bahu, leher, dan tas
  head.scale.set(P.head.sx, P.head.sy, P.head.sz);

  const rig = buildRig(object, root, torso, head, arms, legs, { top: c.top, sleeve: c.sleeve ?? c.top, pants: c.pants, skin: SKIN }, M);
  object.scale.setScalar(CHARACTER_SCALE);
  bakeParts(object);
  return { name, object, rig, root, torso, head, face, armL, armR, legL: legs[1], legR: legs[0], props, accessory, metrics: M, profile: P };
}

// Ekspresi: lihat ./expression.js
export { setExpression, CHARACTER_EXPRESSIONS } from './expression.js';
