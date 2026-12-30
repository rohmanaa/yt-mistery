// Character System. Satuan lokal = blok karakter; diskalakan 0.25 -> dunia.
// Setiap karakter membangun tubuhnya dari profil anatominya sendiri (def.anatomy). Tidak ada template humanoid tunggal.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, flat, mat } from '../../core/AssetManager.js';
import * as D from './details.js';
import { buildRig } from './CharacterRig.js';
import { createVoxelHair } from './hair.js';
import { metricsFor, scaleChildren } from './anatomy.js';
import { part, joint, buildTorch } from './parts.js';
export { createVoxelHair, metricsFor };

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

export function createVoxelHead(parent, c, prof) {
  const head = joint(parent, 0, 2.5, 0); // pivot leher, dalam ruang torso
  // kepala kubus; rahang = lapisan bawah yang lebarnya dari profil (tanpa dagu menonjol)
  const { jaw, jawH } = prof;
  part(head, 2.5, 2.6 - jawH, 2.4, SKIN, 0, jawH + (2.6 - jawH) / 2, 0);
  part(head, 2.5 * jaw, jawH, 2.4, SKIN, 0, jawH / 2, 0);
  const face = D.createFace(head, c, SKIN, prof);
  const before = new Set(head.children);
  createVoxelHair(head, c);
  if (c.hairStyle === 'long') swingHair(head, head.children.filter((o) => !before.has(o)));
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
    if (!c.outfit) part(torso, 1.9, 0.4, 0.45, c.top, 0, 2.5, -0.65); // kerah/hoodie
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
    D.detailLeg(leg, c, Math.sign(x), c.hairStyle === 'cap' || Boolean(c.dressShoe));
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

/** Senter tambahan di tangan kanan (untuk karakter yang tidak membawanya sejak awal). */
export function createHandTorch(ch) {
  const torch = buildTorch(ch.rig.RightHand);
  torch.position.set(0, -0.3, 0.4);
  torch.userData.borrowed = true;
  return torch;
}

/** def: definisi karakter (lihat ../ari/ari.config.js). */
export function createVoxelCharacter(def) {
  const { name, design: c, anatomy: P } = def, M = metricsFor(P);
  const object = new THREE.Group(), root = joint(object, 0, 0, 0);
  const torso = createVoxelBody(root, c, name, M.HIP);
  const { head, face } = createVoxelHead(torso, c, P.face);
  const { legs, arms } = limbs(root, torso, c, M.HIP);
  const [armR, armL] = arms; // karakter menghadap +z: tangan kanannya ada di -x
  // ransel / tas: sendi sendiri agar bisa berayun
  const { accessory = null, props = {} } = def.addGear?.({ torso, head, legs, armR, armL, design: c }) ?? {};

  // Proporsi: setiap bagian diskalakan sendiri (geometri dan detail ikut). Dilakukan sebelum rig dibangun.
  legs.forEach((l) => scaleChildren(l, P.legs.w, P.legs.len, P.legs.w));
  arms.forEach((a) => scaleChildren(a, P.arms.w, P.arms.len, P.arms.w));
  scaleChildren(torso, P.torso.w, P.torso.k, P.torso.d); // juga memindahkan pivot bahu, leher, dan tas
  head.scale.set(P.head.sx, P.head.sy, P.head.sz);

  const rig = buildRig(object, root, torso, head, arms, legs, { top: c.top, sleeve: c.sleeve ?? c.top, pants: c.pants, skin: SKIN }, M);
  object.scale.setScalar(CHARACTER_SCALE);
  bakeParts(object);
  return { name, def, object, rig, root, torso, head, face, armL, armR, legL: legs[1], legR: legs[0], props, accessory, metrics: M, profile: P };
}

// Ekspresi: lihat ./expression.js
export { setExpression } from './FacialExpression.js';

function swingHair(head, hair) {
  const ys = hair.map((o) => o.position.y), top = Math.max(...ys), mid = (top + Math.min(...ys)) / 2;
  const tail = hair.filter((o) => o.position.y < mid && o.position.z < 0);
  if (!tail.length) return;
  const pivot = new THREE.Group(); pivot.name = 'HairSwing';
  pivot.position.set(0, mid, tail.reduce((s, o) => s + o.position.z, 0) / tail.length);
  head.add(pivot);
  for (const o of tail) { o.position.sub(pivot.position); pivot.add(o); }
}
