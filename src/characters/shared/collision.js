// Stage 04B: proxy tabrakan dari balok voxel asli (OBB + SAT). Dipakai uji otomatis dan penjaga lengan.
// Satuan kedalaman = balok karakter (1 balok = 0,25 unit dunia).
import * as THREE from 'three';

const SIDES = ['Left', 'Right'];
/** Pecah mesh (termasuk hasil bakeParts: 24 titik per balok) menjadi balok dalam ruang sendi. */
function boxesOf(joint) {
  const out = [], v = new THREE.Vector3(), m = new THREE.Matrix4();
  const walk = (o, mat) => {
    for (const c of o.children) {
      if (c.name && c.isGroup) continue; // sendi anak atau benda bernama
      c.updateMatrix(); const local = mat.clone().multiply(c.matrix);
      if (c.isMesh) {
        const pos = c.geometry.attributes.position;
        for (let s = 0; s + 24 <= pos.count; s += 24) {
          const b = new THREE.Box3();
          for (let i = s; i < s + 24; i++) b.expandByPoint(v.fromBufferAttribute(pos, i).applyMatrix4(local));
          b.color = c.material.color?.getHex(); out.push(b);
        }
      }
      walk(c, local);
    }
  };
  walk(joint, m);
  return out;
}
const vol = (b) => (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z);
const biggest = (list) => list.reduce((a, b) => (!a || vol(b) > vol(a) ? b : a), null);
const unionOf = (list) => list.reduce((u, b) => u.union(b), new THREE.Box3());

/** Inti tiap bagian badan: balok terbesar per sendi (detail jahitan, rambut, dan kancing tidak dihitung). */
export function buildProxies(ch) {
  const P = [], add = (name, part, node, box) => { if (box && !box.isEmpty()) P.push({ name, part, node, box: box.clone() }); };
  const rig = ch.rig;
  const head = boxesOf(rig.Head).filter((b) => b.color === 0xf0b58a && vol(b) > 1);
  add('Head', 'head', rig.Head, unionOf(head));
  add('Chest', 'torso', rig.Chest, biggest(boxesOf(rig.Chest)));
  add('Hips', 'pelvis', rig.Hips, biggest(boxesOf(rig.Hips)));
  for (const s of SIDES) {
    const upper = biggest(boxesOf(rig[s + 'UpperArm'])).clone();
    upper.max.y -= (upper.max.y - upper.min.y) * 0.35; // pangkal bahu memang menempel pada torso
    add(s + 'UpperArm', 'arm', rig[s + 'UpperArm'], upper);
    add(s + 'Forearm', 'elbow', rig[s + 'Forearm'], biggest(boxesOf(rig[s + 'Forearm'])));
    add(s + 'Hand', 'hand', rig[s + 'Hand'], biggest(boxesOf(rig[s + 'Hand'])));
    add(s + 'UpperLeg', 'leg', rig[s + 'UpperLeg'], biggest(boxesOf(rig[s + 'UpperLeg'])));
    add(s + 'LowerLeg', 'knee', rig[s + 'LowerLeg'], biggest(boxesOf(rig[s + 'LowerLeg'])));
    add(s + 'Foot', 'foot', rig[s + 'Foot'], unionOf(boxesOf(rig[s + 'Foot'])));
  }
  for (const [name, node] of Object.entries(ch.props ?? {})) {
    if (!node?.isObject3D) continue;
    const list = node.isMesh ? [] : boxesOf(node);
    if (list.length) add('prop:' + name, 'prop', node, biggest(list));
  }
  return P;
}

/** [kelompok A, kelompok B, kontak sengaja yang diizinkan (balok)]. */
const RULES = [
  ['head', 'torso', 0.3], // kepala berporos di bidang atas torso: sudut dagu boleh menyentuh kerah
  ['arm', 'torso', 0.22], ['elbow', 'torso', 0.25], ['hand', 'torso', 0.3], // tangan menempel ke dada = gestur
  ['hand', 'pelvis', 0.3], ['elbow', 'pelvis', 0.25],
  ['hand', 'head', 0.3], ['elbow', 'head', 0.2], ['arm', 'head', 0.2], // tangan ke dagu/mulut
  ['hand', 'leg', 0.3], ['hand', 'hand', 0.45], ['hand', 'elbow', 0.4], ['elbow', 'elbow', 0.3],
  ['knee', 'knee', 0.12], ['knee', 'leg', 0.12], ['foot', 'foot', 0.15], ['leg', 'pelvis', 9], ['leg', 'leg', 0.2],
  ['prop', 'torso', 0.3], ['prop', 'head', 0.1], ['prop', 'leg', 0.3], ['prop', 'pelvis', 0.35],
];
const sideOf = (n) => (n.startsWith('Left') ? 'L' : n.startsWith('Right') ? 'R' : '');
export function pairsOf(proxies) {
  const out = [];
  for (let i = 0; i < proxies.length; i++) for (let j = i + 1; j < proxies.length; j++) {
    let a = proxies[i], b = proxies[j];
    let rule = RULES.find(([x, y]) => x === a.part && y === b.part);
    if (!rule) { rule = RULES.find(([x, y]) => x === b.part && y === a.part); if (rule) [a, b] = [b, a]; }
    if (!rule) continue;
    const same = sideOf(a.name) && sideOf(a.name) === sideOf(b.name);
    if (same && !['prop'].includes(a.part)) continue; // bagian satu anggota badan bertetangga
    if (a.part === 'prop') { // benda yang dipegang tangan atau menempel pada sendinya sendiri
      let p = a.node.parent; while (p && p !== b.node) p = p.parent;
      if (p) continue;
    }
    out.push({ a, b, allow: rule[2] });
  }
  return out;
}

const obb = (p) => {
  const e = p.node.matrixWorld, c = p.box.getCenter(new THREE.Vector3()).applyMatrix4(e), half = p.box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  const axes = [0, 1, 2].map((i) => new THREE.Vector3().setFromMatrixColumn(e, i)), h = [half.x, half.y, half.z].map((v, i) => v * axes[i].length());
  axes.forEach((a) => a.normalize());
  return { c, axes, h };
};
const d = new THREE.Vector3(), x = new THREE.Vector3();
/** Kedalaman tembus (unit dunia) menurut teorema sumbu pemisah; 0 bila terpisah. */
export function penetration(pa, pb) {
  const A = obb(pa), B = obb(pb);
  d.subVectors(B.c, A.c);
  let min = Infinity;
  const test = (axis) => {
    const l = axis.length(); if (l < 1e-6) return true;
    let r = 0;
    for (let i = 0; i < 3; i++) r += A.h[i] * Math.abs(A.axes[i].dot(axis)) + B.h[i] * Math.abs(B.axes[i].dot(axis));
    const o = (r - Math.abs(d.dot(axis))) / l;
    min = Math.min(min, o);
    return o > 0;
  };
  for (const a of A.axes) if (!test(a)) return 0;
  for (const b of B.axes) if (!test(b)) return 0;
  for (const a of A.axes) for (const b of B.axes) if (!test(x.crossVectors(a, b))) return 0;
  return min;
}
/** Titik terendah proxy di dunia (untuk uji lantai). */
export function lowest(p) {
  const o = obb(p);
  return o.c.y - o.axes.reduce((s, a, i) => s + Math.abs(a.y) * o.h[i], 0);
}
export const severity = (excess) => (excess > 0.45 ? 'parah' : excess > 0.2 ? 'sedang' : 'ringan');

/** Semua pelanggaran pada pose saat ini. excess = kedalaman di atas kontak yang diizinkan (balok). */
export function inspect(character, pairs, floorY = 0) {
  character.object.updateMatrixWorld(true);
  const S = character.object.scale.x, out = [];
  for (const { a, b, allow } of pairs) {
    const depth = penetration(a, b) / S, excess = depth - allow;
    if (excess > 0.02) out.push({ type: `${a.name}~${b.name}`, depth, excess });
  }
  for (const p of pairs.proxies) if (p.part === 'foot') {
    const excess = (floorY - lowest(p)) / S - 0.12;
    if (excess > 0.02) out.push({ type: `${p.name}~lantai`, depth: excess + 0.12, excess });
  }
  return out;
}
export function collisionSet(character) {
  const proxies = buildProxies(character), pairs = pairsOf(proxies);
  pairs.proxies = proxies;
  return pairs;
}

// Penjaga lengan: bila pose akting membuat lengan masuk ke badan/kepala, buka sedikit dari pose asalnya.
// Koreksi dilandaikan sehingga tidak menyentak. Hanya lengan; kaki tetap milik lokomosi.
const ARMS = /UpperArm|Forearm|Hand/;
export function armGuard(actor, dt) {
  const ch = actor.ch, rig = ch.rig;
  const g = (actor.guard ??= (() => {
    const set = collisionSet(ch);
    return Object.fromEntries(SIDES.map((s) => [s, {
      d: [0, 0, 0],
      pairs: set.filter(({ a, b }) => [a, b].some((p) => p.name.startsWith(s) && ARMS.test(p.name)) && ![a, b].some((p) => p.part === 'prop')),
    }]));
  })());
  const S = ch.object.scale.x;
  for (const s of SIDES) {
    const G = g[s], out = s === 'Left' ? 1 : -1, upper = rig[s + 'UpperArm'], fore = rig[s + 'Forearm'];
    const base = [upper.rotation.z, upper.rotation.x, fore.rotation.x];
    const put = (d) => {
      upper.rotation.z = base[0] + d[0] * out; upper.rotation.x = base[1] + d[1];
      fore.rotation.x = Math.max(-2.6, Math.min(0, base[2] + d[2]));
      upper.updateWorldMatrix(true, true);
    };
    const cost = (d) => {
      put(d);
      let c = 0;
      for (const { a, b, allow } of G.pairs) c += Math.max(0, penetration(a, b) / S - allow * 0.45);
      return c;
    };
    ch.object.updateMatrixWorld(true);
    let best = [0, 0, 0], score = cost(best);
    for (let i = 0; i < 14 && score > 0.01; i++) {
      let next = null;
      for (const [k, step] of [[0, 0.1], [1, -0.1], [1, 0.1], [2, 0.14], [2, -0.14]]) {
        const d = best.slice(); d[k] += step;
        if (Math.abs(d[k]) > 0.9 || (k === 0 && d[k] < 0)) continue;
        const c = cost(d);
        if (c < score - 1e-4) { score = c; next = d; }
      }
      if (!next) break;
      best = next;
    }
    const rate = 1 - Math.exp(-(dt > 0 ? dt : 0) * 22);
    G.d = G.d.map((v, i) => v + (best[i] - v) * rate);
    put(G.d);
  }
}
