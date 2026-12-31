// Stage 05D: aturan penempatan. Prop tidak boleh menembus benda lain, menutup jalan/pintu/jendela/kamera, atau melayang.
import * as THREE from 'three';
import * as L from '../layout.js';

export const rect = (x0, z0, x1, z1) => ({ x0, z0, x1, z1 });
const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
const CELL = 2;

/** Indeks ruang untuk kotak 3D. */
export class Occupancy {
  constructor() { this.cells = new Map(); }
  *keys(b) { for (let i = Math.floor(b.x0 / CELL); i <= Math.floor(b.x1 / CELL); i++) for (let j = Math.floor(b.z0 / CELL); j <= Math.floor(b.z1 / CELL); j++) yield i * 4096 + j; }
  add(b) { for (const k of this.keys(b)) (this.cells.get(k) ?? this.cells.set(k, []).get(k)).push(b); }
  overlaps(b) {
    for (const k of this.keys(b)) for (const o of this.cells.get(k) ?? []) if (hit(b, o) && b.y0 < o.y1 && b.y1 > o.y0) return o;
    return null;
  }
  /** Kotak benda yang sudah dibangun desa; terrain dan rumput/bunga tipis diabaikan. */
  static from(builder) {
    const occ = new Occupancy();
    const add = (g) => {
      g.computeBoundingBox();
      const { min, max } = g.boundingBox;
      const w = max.x - min.x, d = max.z - min.z, h = max.y - min.y;
      if (min.y < -8 || w > 60 || d > 60 || (w < 0.26 && d < 0.26 && h < 0.5)) return;
      occ.add({ x0: min.x, x1: max.x, y0: min.y, y1: max.y, z0: min.z, z1: max.z });
    };
    for (const list of builder.parts.values()) list.forEach(add);
    builder.group.updateMatrixWorld(true);
    builder.group.traverse((o) => { if (o.isMesh) { const g = o.geometry.clone().applyMatrix4(o.matrixWorld); add(g); g.dispose(); } });
    return occ;
  }
}

/** Area yang harus tetap kosong untuk karakter dan cerita. */
const doorOf = (b) => {
  const c = Math.cos(b.ry), s = Math.sin(b.ry), pts = [];
  for (const [lx, lz] of [[-0.9, b.d / 2], [0.9, b.d / 2], [-0.9, b.d / 2 + 2.6], [0.9, b.d / 2 + 2.6]]) pts.push([b.x + lx * c + lz * s, b.z - lx * s + lz * c]);
  const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
  return rect(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
};
export const KEEP_CLEAR = [
  { id: 'pintu-rumah-ari', ...rect(-1.4, -0.2, 1.4, 4.5) },
  { id: 'halaman-belakang-ari', ...rect(-9, -15, 9, -10.3) }, // jejak kaki cerita: jangan diisi
  { id: 'mobil', ...rect(L.CAR.x - 2.2, L.CAR.z - 3.2, L.CAR.x + 2.2, L.CAR.z + 3.2) },
  ...L.BUILDINGS.filter((b) => ['house', 'warung', 'balai', 'mushola', 'barn', 'punden', 'abandoned', 'ronda'].includes(b.kind)).map((b) => ({ id: `pintu-${b.id}`, ...doorOf(b) })),
  ...[...L.WATCH_SPOTS, ...Object.values(L.VILLAGER_SPOTS)].map(([x, z], i) => ({ id: `titik-karakter-${i}`, ...rect(x - 0.6, z - 0.6, x + 0.6, z + 0.6) })),
];
/** Jendela depan rumah Ari: hanya benda rendah di depannya. */
const WINDOWS = L.HOUSE.frontWindows.map((x) => ({ ...rect(x - 1, -0.1, x + 1, 1.6), max: L.HOUSE.floor + 0.6 }));

const SHOTS = [
  ...L.LOCATIONS.map((l) => { const y = L.walkY(l.x, l.z); return { id: l.id, from: [l.from[0], y + l.from[1], l.from[2]], look: [l.look[0], y + l.look[1], l.look[2]] }; }),
  ...L.DETAIL_SHOTS,
  { id: 'jalan', from: [1.2, 1.4, 46], look: [0, 1.0, 18], fov: 52 },
  { id: 'jalan desa', from: [-11.6, 0.9, 27.4], look: [-24, -0.2, 27], fov: 58 },
];
let cameras;
const ASPECT = 1280 / 900, point = new THREE.Vector3();
const makeCameras = () => SHOTS.map(({ id, from, look, fov = 46 }) => {
  const camera = new THREE.PerspectiveCamera(fov, ASPECT, 0.1, 200);
  camera.position.set(...from); camera.lookAt(...look); camera.updateMatrixWorld(true);
  return { id, camera, reach: camera.position.distanceTo(point.set(...look)) * 0.75 };
});
/** Bagian layar (0..1) yang ditutupi kotak bila ia berada di depan sasaran kamera. */
function screenShare(box, { camera, reach }) {
  let x0 = 1, x1 = -1, y0 = 1, y1 = -1, seen = false;
  for (const x of [box.x0, box.x1]) for (const y of [box.y0, box.y1]) for (const z of [box.z0, box.z1]) {
    point.set(x, y, z);
    const distance = point.distanceTo(camera.position);
    point.applyMatrix4(camera.matrixWorldInverse);
    if (point.z > -0.1 || distance > reach) continue;
    point.applyMatrix4(camera.projectionMatrix);
    x0 = Math.min(x0, point.x); x1 = Math.max(x1, point.x); y0 = Math.min(y0, point.y); y1 = Math.max(y1, point.y); seen = true;
  }
  if (!seen) return 0;
  return Math.max(0, Math.min(1, x1) - Math.max(-1, x0)) * Math.max(0, Math.min(1, y1) - Math.max(-1, y0)) / 4;
}
/** Nama kamera yang terhalang (prop menutup lebih dari 2% layar di latar depan), atau null. */
export function blocksCamera(box, limit = 0.02) {
  cameras ??= makeCameras();
  return cameras.find((c) => screenShare(box, c) > limit)?.id ?? null;
}

/** Kotak dunia dari jejak lokal yang diputar. */
export function worldBox(f, x, y, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry), xs = [], zs = [];
  for (const lx of [f.x0, f.x1]) for (const lz of [f.z0, f.z1]) { xs.push(x + lx * c + lz * s); zs.push(z - lx * s + lz * c); }
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), y0: y + f.y0, y1: y + f.y1 };
}

/** null bila sah, atau alasan penolakan. opts: porch (di lantai bangunan), road (boleh di jalan), water (tepi sungai). */
export function invalid(box, y, occ, opts = {}) {
  const inset = 0.03, b = { x0: box.x0 + inset, x1: box.x1 - inset, z0: box.z0 + inset, z1: box.z1 - inset, y0: box.y0 + 0.06, y1: box.y1 };
  if (b.x0 < L.BOUNDS.x0 || b.x1 > L.BOUNDS.x1 || b.z0 < L.BOUNDS.z0 || b.z1 > L.BOUNDS.z1) return 'luar-dunia';
  const points = [[b.x0, b.z0], [b.x1, b.z0], [b.x0, b.z1], [b.x1, b.z1], [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2]];
  if (!opts.porch && points.some(([x, z]) => Math.abs(L.groundY(x, z) - y) > (opts.water || opts.natural ? 1.1 : 0.3))) return 'tanah-tidak-rata';
  if (!opts.water && points.some(([x, z]) => L.isRiver(x, z))) return 'sungai';
  if (!opts.road) for (const x of [b.x0, (b.x0 + b.x1) / 2, b.x1]) for (const z of [b.z0, (b.z0 + b.z1) / 2, b.z1]) if (L.roadAt(x, z) || Math.abs(z - L.MAIN_ROAD_Z) < 3) return 'jalan';
  if (!opts.porch) for (const o of L.BUILDINGS) if (hit(b, L.aabb(o))) return 'bangunan';
  if (!opts.porch && hit(b, rect(-6.2, -10.2, 6.2, 0.2))) return 'bangunan';
  if (box.y1 - y > 0.12) {
    const k = KEEP_CLEAR.find((r) => hit(b, r));
    if (k) return k.id;
    if (WINDOWS.some((w) => hit(b, w) && box.y1 > w.max)) return 'jendela';
  }
  if (occ.overlaps(b)) return 'tabrakan';
  if (box.y1 - y > 0.45 && blocksCamera(b)) return 'kamera';
  return null;
}
