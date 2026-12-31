// Rumah warisan: satu cangkang untuk eksterior dan interior, jadi pintu dan jendela tidak bisa bergeser.
import * as THREE from 'three';
import { Builder, box, flat } from '../../../core/AssetManager.js';
import { createVoxelFurniture as furn, createVoxelLamp } from '../../../components/environment/builders.js';
import { HOUSE as H } from './layout.js';

/** Dinding sepanjang x pada z tetap, dengan lubang [{x, w, y0, y1}]. */
function wallX(b, m, z, x0, x1, h, holes = [], t = 0.3) {
  let at = x0;
  for (const o of [...holes].sort((a, c) => a.x - c.x)) {
    const l = o.x - o.w / 2, r = o.x + o.w / 2;
    b.box(m, l - at, h, t, (at + l) / 2, h / 2, z);
    if (o.y0 > 0) b.box(m, o.w, o.y0, t, o.x, o.y0 / 2, z);
    if (o.y1 < h) b.box(m, o.w, h - o.y1, t, o.x, (o.y1 + h) / 2, z);
    at = r;
  }
  b.box(m, x1 - at, h, t, (at + x1) / 2, h / 2, z);
}

/** Daun pintu/jendela berengsel: putar `pivot.rotation.y` untuk membuka. */
function leaf(w, h, material, hingeX, y, z, side) {
  const pivot = new THREE.Group();
  pivot.position.set(hingeX, y, z);
  pivot.add(box(w, h, 0.1, material, side * w / 2, 0, 0));
  return pivot;
}

/**
 * Cangkang rumah. state 'normal' | 'ruined'.
 * Mengembalikan { roof, doors: { front, hidden }, shutters } — semua sudah masuk ke b.group.
 */
export function buildHouseShell(b, state = 'normal', skin = {}) {
  const ruined = state === 'ruined', wall = skin.wall ?? (ruined ? 'stoneDark' : 'wood'), post = skin.post ?? 'woodDark';
  const { w, d, h, door, backWindow: bw, hiddenDoor: hd } = H, x = w / 2;
  b.box('floorWood', w, H.floor, d, 0, H.floor / 2 - 0.3, -d / 2); // permukaan lantai tepat di y = 0
  b.box('stoneDark', w + 0.4, 0.9, d + 0.4, 0, -0.76, -d / 2); // pondasi
  wallX(b, wall, 0, -x, x, h, [{ x: door.x, w: door.w, y0: 0, y1: door.h }, ...H.frontWindows.map((fx) => ({ x: fx, w: 1.8, y0: 1.2, y1: 2.8 }))]);
  wallX(b, wall, -d, -x, x, h, [{ x: bw.x, w: bw.w, y0: bw.y - bw.h / 2, y1: bw.y + bw.h / 2 }]);
  b.box(wall, 0.3, h, d, x, h / 2, -d / 2);
  // dinding kiri dengan lubang pintu kecil
  const a = hd.z - hd.w / 2, c = hd.z + hd.w / 2;
  b.box(wall, 0.3, h, a + d, -x, h / 2, (a - d) / 2).box(wall, 0.3, h, -c, -x, h / 2, c / 2).box(wall, 0.3, h - hd.h, hd.w, -x, (hd.h + h) / 2, hd.z);
  for (const px of [-x, x]) for (const pz of [0, -d]) b.box(post, 0.55, h + 0.2, 0.55, px, h / 2, pz);
  for (const pz of [0, -d]) b.box(post, w + 0.6, 0.3, 0.4, 0, h, pz);
  // kaca depan dan kusen
  for (const fx of H.frontWindows) {
    b.box(ruined ? 'black' : 'glass', 1.8, 1.6, 0.06, fx, 2.0, 0);
    b.box(post, 0.12, 1.6, 0.14, fx, 2.0, 0.05).box(post, 2.1, 0.16, 0.36, fx, 1.16, 0.05).box(post, 2.1, 0.16, 0.36, fx, 2.84, 0.05);
  }
  for (const s of [-1, 1]) b.box(post, 0.18, bw.h + 0.3, 0.42, bw.x + s * (bw.w / 2 + 0.09), bw.y, -d);
  for (const s of [-1, 1]) b.box(post, bw.w + 0.36, 0.18, 0.5, bw.x, bw.y + s * (bw.h / 2 + 0.09), -d);

  const front = leaf(door.w, door.h, flat(0x4a2a18), door.x - door.w / 2, door.h / 2, 0, 1);
  const hidden = new THREE.Group();
  hidden.position.set(-x, hd.h / 2, hd.z - hd.w / 2);
  hidden.add(box(0.12, hd.h, hd.w, flat(ruined ? 0x2a2420 : 0x55351f), 0, 0, hd.w / 2));
  // kusen dan gagang pintu kecil, di sisi dalam
  for (const s of [-1, 1]) b.box(post, 0.14, hd.h + 0.1, 0.14, -x + 0.17, hd.h / 2, hd.z + s * (hd.w / 2 + 0.07));
  b.box(post, 0.14, 0.14, hd.w + 0.28, -x + 0.17, hd.h + 0.07, hd.z);
  hidden.add(box(0.1, 0.12, 0.12, flat(0x8a7a50, 0.5, 0.5), 0.1, 0, hd.w * 0.82));
  const shutters = [-1, 1].map((s) => leaf(bw.w / 2, bw.h, flat(0x2e1d12), bw.x + s * bw.w / 2, bw.y, -d, -s));
  [front, hidden, ...shutters].forEach((o) => b.add(o));

  // teras
  b.box('floorWood', 8, 0.2, 2.4, 0, -0.1, 1.2);
  for (const px of [-3.8, -1.4, 1.4, 3.8]) b.box(post, 0.25, 3.1, 0.25, px, 1.55, 2.25);

  // atap pelana bertingkat; dipisah agar bisa disembunyikan untuk bidikan interior
  const roofB = new Builder(), tile = skin.tile ?? (ruined ? 'black' : 'woodDark');
  for (let i = 0; i < 6; i++) {
    const half = x + 0.8 - i * 1.15, y = h + 0.25 + i * 0.5;
    for (const s of [-1, 1]) {
      // versi rusak: atap sisi kanan jebol
      if (ruined && s > 0 && (i === 2 || i === 3)) continue;
      roofB.box(tile, 1.3, 0.5, d + 1.4, s * (half - 0.6), y, -d / 2);
    }
    if (i < 5) for (const pz of [0, -d]) roofB.box(wall, (half - 0.9) * 2, 0.5, 0.3, 0, y, pz);
  }
  roofB.box(tile, 9, 0.2, 2.8, 0, 3.2, 1.3);
  const roof = roofB.build();
  b.add(roof);

  if (ruined) {
    b.box(post, 2.6, 0.18, 0.12, 0, 1.7, 0.25, 0).box(post, 0.18, 3.4, 0.14, -3.6, 1.4, 0.3).box(post, 2.4, 0.16, 0.14, 3.6, 2.2, 0.28);
  }
  return { roof, doors: { front, hidden }, shutters };
}

/** Perabot dan lampu di dalam rumah. */
export function furnishHouse(b) {
  furn(b, 'table', -1.6, -5.2);
  for (const [cx, cz, ry] of [[-3.1, -5.2, Math.PI / 2], [-0.1, -5.2, -Math.PI / 2], [-1.6, -6.6, 0]]) furn(b, 'chair', cx, cz, { ry });
  furn(b, 'sofa', -3.8, -1.6, { ry: Math.PI / 2 });
  furn(b, 'wardrobe', -5.2, -3.9, { ry: Math.PI / 2 });
  // kardus pindahan
  for (const [cx, cz, s] of [[4.9, -1.2, 1], [4.2, -0.9, 0.7], [4.9, -2.3, 0.6], [-4.9, -9.1, 0.8]]) b.box('fabricBrown', s, s * 0.8, s, cx, s * 0.4, cz);
  b.box('metal', 0.6, 0.08, 0.6, 0, H.h - 0.3, -5);
  createVoxelLamp(b, 'ceiling', 0, H.h - 0.35, -5, { intensity: 9, distance: 11 });
  createVoxelLamp(b, 'table', -1.6, 0.94, -5.2, { intensity: 3, distance: 5 });
}

/** Tirai berlipat di jendela belakang (sisi dalam). Geser/skala `panels[i]` untuk menyibak. */
export function addCurtain(group) {
  const { backWindow: bw, d } = H;
  const tones = [0x6d5f4c, 0x54493a].map((color) => flat(color, 1));
  return [-1, 1].map((s) => {
    const panel = new THREE.Group();
    panel.position.set(bw.x + s * (bw.w / 4 + 0.03), bw.y, -d + 0.3);
    for (let i = 0; i < 5; i++) panel.add(box(bw.w / 10 + 0.01, bw.h + 0.4, 0.06, tones[i % 2], (i - 2) * bw.w / 10, 0, (i % 2) * 0.05));
    group.add(panel);
    return panel;
  });
}
