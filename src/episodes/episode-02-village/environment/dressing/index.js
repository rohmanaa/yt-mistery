// Stage 05D: dressing Desa Sukamukti. Prop digabung ke mesh material yang sudah ada; detail kecil memakai InstancedMesh.
import * as THREE from 'three';
import { rng } from '../../../../core/AssetManager.js';
import { kit } from '../assets.js';
import { materials } from '../materials.js';
import * as L from '../layout.js';
import { DRESSING_REGISTRY, footprint, scaled } from './props.js';
import { Occupancy, invalid, worldBox, blocksCamera } from './placement.js';
import { PLAN, IRRIGATION, THICKETS } from './areas.js';

const NUDGE = [[0, 0], ...[0.4, 0.8, 1.3, 1.9].flatMap((r) => Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r]))];

function placeProps(b, occ, report) {
  const rand = rng(5051);
  for (const p of PLAN().sort((a, b) => Number(!!a.stack) - Number(!!b.stack))) {
    const s = p.s ?? 1, v = p.v ?? 0, f = footprint(p.name, v, s, p.extra);
    let reason = null, done = false;
    for (const [dx, dz] of NUDGE) {
      const x = p.x + dx, z = p.z + dz;
      // batu dan kayu alam boleh sedikit tertanam di tanah miring, tidak melayang
      const natural = p.water || p.name === 'batu' || p.name === 'tunggul';
      const base = natural ? Math.min(...[f.x0, f.x1].flatMap((i) => [f.z0, f.z1].map((j) => { const q = worldBox({ x0: i, x1: i, z0: j, z1: j, y0: 0, y1: 0 }, x, 0, z, p.ry); return L.groundY(q.x0, q.z0); })), L.groundY(x, z)) : L.groundY(x, z);
      const y = base + (p.y ?? 0), box = worldBox(f, x, y, z, p.ry);
      const why = invalid(box, y - (p.y ?? 0), occ, natural ? { ...p, natural } : p.name === 'meja' && p.y ? { road: true } : p);
      // hanya benda yang memang ditaruh di atas benda lain (stack, atau meja di atas tikar) boleh bersentuhan
      if (why && !((p.stack || p.name === 'meja') && p.y && why === 'tabrakan')) { reason ??= why; continue; }
      DRESSING_REGISTRY[p.name].build(scaled(kit(b, x, y, z, p.ry), s), v, rand, p.extra);
      occ.add(box);
      report.placed.push({ name: p.name, area: p.area, x, y, z, ry: p.ry, v, s, box, road: !!p.road, water: !!p.water, porch: !!p.porch, natural, lift: p.y ?? 0 });
      done = true;
      break;
    }
    if (!done) report.skipped.push({ name: p.name, area: p.area, x: p.x, z: p.z, reason });
  }
}

/** Air irigasi ikut mesh selokan yang sudah ada (UV dunia, pantulan sama dengan Stage 05B). */
function irrigationWater(b) {
  for (const r of IRRIGATION) {
    const x = (r.x0 + r.x1) / 2, z = (r.z0 + r.z1) / 2, alongZ = r.z1 - r.z0 > r.x1 - r.x0;
    b.box(materials().airSelokan, alongZ ? 0.26 : r.x1 - r.x0, 0.03, alongZ ? r.z1 - r.z0 : 0.26, x, L.groundY(x, z) + 0.015, z);
  }
}

/** Kumpulan detail: tiap material menjadi satu InstancedMesh. */
function scatter(occ, report) {
  const lists = new Map(), dummy = new THREE.Object3D(), color = new THREE.Color();
  const rand = rng(5052);
  const between = (a, b) => a + rand() * (b - a), pick = (list) => list[rand() * list.length | 0];
  const put = (m, w, h, d, x, y, z, ry = 0) => (lists.get(m) ?? lists.set(m, []).get(m)).push([w, h, d, x, y, z, ry]);
  const ground = (x, z) => L.groundY(x, z);
  /** Titik bebas: tidak di bangunan, air, sawah, atau menembus benda. */
  const free = (x, z, r = 0.2, h = 0.4, road = false) => {
    if (x < L.BOUNDS.x0 + 1 || x > L.BOUNDS.x1 - 1 || z < L.BOUNDS.z0 + 1 || z > L.BOUNDS.z1 - 1) return false;
    if (L.isRiver(x, z) || Math.abs(z - L.MAIN_ROAD_Z) < 3.1 || (!road && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([i, j]) => L.roadAt(x + i, z + j)))) return false;
    if (L.PADDIES.some(([x0, z0, x1, z1]) => x > x0 - 0.3 && x < x1 + 0.3 && z > z0 - 0.3 && z < z1 + 0.3)) return false;
    const y = ground(x, z);
    return !occ.overlaps({ x0: x - r, x1: x + r, z0: z - r, z1: z + r, y0: y + 0.06, y1: y + h });
  };
  const tuft = (x, z, tall = 1) => { const y = ground(x, z), m = pick(['leaf', 'leafLight', 'leafDark', 'leaf']); for (let i = 0; i < 3; i++) { const h = between(0.16, 0.34) * tall; put(m, 0.08, h, 0.08, x + between(-0.14, 0.14), y + h / 2, z + between(-0.14, 0.14), between(0, 3)); } };
  const pebble = (x, z, s = 1, m = 'rock') => { const w = between(0.08, 0.2) * s; put(m, w, w * 0.5, w * between(0.7, 1.1), x, ground(x, z) + w * 0.25, z, between(0, 3)); };
  const leafDrop = (x, z) => put(pick(['rice', 'woodPale', 'leafDark', 'woodRot']), between(0.09, 0.16), 0.018, between(0.07, 0.13), x, ground(x, z) + between(0.012, 0.03), z, between(0, 3));
  const flower = (x, z) => { const y = ground(x, z), h = between(0.16, 0.34); put('leaf', 0.05, h, 0.05, x, y + h / 2, z); put(pick(['blossom', 'yellow', 'white', 'red']), 0.13, 0.1, 0.13, x, y + h + 0.03, z, between(0, 3)); };
  const reeds = (x, z) => { const y = ground(x, z); for (let i = 0; i < 5; i++) { const h = between(0.35, 0.85), dx = between(-0.22, 0.22), dz = between(-0.22, 0.22); put(pick(['leafLight', 'bamboo', 'leaf']), 0.05, h, 0.05, x + dx, y + h / 2, z + dz); if (rand() < 0.3) put('woodDark', 0.08, 0.16, 0.08, x + dx, y + h + 0.06, z + dz); } };
  const fern = (x, z, s = 1) => { const y = ground(x, z), m = pick(['leafDark', 'leaf']); for (let i = 0; i < 5; i++) { const a = i * 1.26 + rand(); put(m, 0.5 * s, 0.06, 0.16 * s, x + Math.cos(a) * 0.22 * s, y + 0.16 * s + rand() * 0.14, z - Math.sin(a) * 0.22 * s, a); } put('leafLight', 0.14 * s, 0.3 * s, 0.14 * s, x, y + 0.15 * s, z); };
  const bush = (x, z) => { const y = ground(x, z), s = between(0.45, 1.05); put('leafDark', s, s * 0.7, s, x, y + s * 0.35, z, between(0, 3)); put(pick(['leaf', 'leafLight']), s * 0.6, s * 0.55, s * 0.6, x + s * 0.3, y + s * 0.65, z + between(-0.2, 0.2) * s, between(0, 3)); };

  // jalan: rumput di sela batu (rendah), kerikil dan rumput di tepi
  for (const road of L.ROADS) for (let i = 1; i < road.pts.length; i++) {
    const [ax, az] = road.pts[i - 1], [bx, bz] = road.pts[i], len = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / len, nz = (bx - ax) / len;
    for (let t = 0.4; t < len; t += 0.55) {
      const cx = ax + (bx - ax) * t / len, cz = az + (bz - az) * t / len, side = rand() < 0.5 ? -1 : 1;
      if (L.walkY(cx, cz) !== L.groundY(cx, cz)) continue; // jembatan
      const edge = road.w / 2 + between(0.05, 0.55), ex = cx + nx * edge * side, ez = cz + nz * edge * side;
      if (free(ex, ez)) { if (rand() < 0.6) tuft(ex, ez, 0.8); else pebble(ex, ez, 1.2, pick(['rock', 'stone'])); if (rand() < 0.12) flower(ex + 0.2, ez); }
      const inner = between(-road.w / 2 + 0.15, road.w / 2 - 0.15), ix = cx + nx * inner, iz = cz + nz * inner;
      if (rand() < (road.type === 'dirt' ? 0.5 : 0.3)) {
        if (road.type === 'dirt') pebble(ix, iz, 0.7, pick(['rock', 'woodRot']));
        else put(pick(['leaf', 'leafDark']), between(0.07, 0.16), 0.035, between(0.05, 0.1), ix, ground(ix, iz) + 0.018, iz, between(0, 3));
      }
    }
  }
  report.counts.jalan = [...lists.values()].reduce((n, l) => n + l.length, 0);

  const count = () => [...lists.values()].reduce((n, l) => n + l.length, 0);
  const group = (area, fn) => { const before = count(); fn(); report.counts[area] = count() - before; };
  /** n titik acak di lingkaran yang lolos uji. */
  const around = (cx, cz, radius, n, fn, r, h) => { for (let i = 0; i < n; i++) { const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * radius, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (free(x, z, r, h)) fn(x, z); } };

  group('pusat-desa', () => {
    for (let i = 0; i < 260; i++) { const x = between(-8.8, 8.8), z = between(13.2, 30.8), ring = Math.hypot(x, z - 22); if (ring > 3.4 && ring < 5 && free(x, z, 0.15, 0.3, true)) leafDrop(x, z); }
    for (let i = 0; i < 90; i++) { const x = (rand() < 0.5 ? -1 : 1) * between(3.35, 3.75), z = between(19, 25); if (free(x, z, 0.12, 0.3, true)) (i % 3 ? flower : tuft)(x, z); }
  });
  group('halaman', () => {
    for (const b of L.BUILDINGS.filter((q) => q.kind === 'house')) {
      const c = Math.cos(b.ry), s = Math.sin(b.ry), P = (lx, lz) => [b.x + lx * c + lz * s, b.z - lx * s + lz * c];
      for (let i = 0; i < 4; i++) { const [x, z] = P(Math.sin(i) * 0.12, b.d / 2 + 2.9 + i * 0.6); if (free(x, z, 0.2)) put(i % 2 ? 'stone' : 'rock', 0.52, 0.07, 0.36, x, ground(x, z) + 0.035, z, b.ry + between(-0.2, 0.2)); }
      for (let i = 0; i < 46; i++) { const sx = rand() < 0.5 ? -1 : 1, [x, z] = P(sx * (b.w / 2 + between(1.3, 2)), between(-b.d / 2 - 1, b.d / 2 + 1.8)); if (free(x, z)) (rand() < 0.22 ? flower : tuft)(x, z); }
    }
    for (let i = 0; i < 130; i++) { const sx = rand() < 0.5 ? -1 : 1, x = sx * between(6.6, 8.9) + (sx > 0 ? 2 : 0), z = between(-9, 4.6); if (free(x, z)) (rand() < 0.2 ? flower : tuft)(x, z); }
  });
  group('warung', () => { for (let i = 0; i < 70; i++) { const x = between(-21, -11), z = between(14, 26); if (free(x, z, 0.12, 0.2)) pebble(x, z, 0.6, pick(['rock', 'woodPale'])); } });
  group('sawah', () => {
    for (const r of IRRIGATION) {
      const alongZ = r.z1 - r.z0 > r.x1 - r.x0, len = alongZ ? r.z1 - r.z0 : r.x1 - r.x0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
      for (let t = 0.25; t < len; t += 0.5) {
        const x = alongZ ? cx : r.x0 + t, z = alongZ ? r.z0 + t : cz, y = ground(x, z), turn = alongZ ? 0 : Math.PI / 2;
        for (const s of [-0.2, 0.2]) put(rand() < 0.5 ? 'selokan' : 'rock', 0.1, between(0.1, 0.16), 0.5, x + (alongZ ? s : 0), y + 0.06, z + (alongZ ? 0 : s), turn);
        if (rand() < 0.25) tuft(x + (alongZ ? 0.32 : 0), z + (alongZ ? 0 : 0.32), 0.9);
      }
    }
    for (const x of [15, 18.5, 24, 28]) for (const dx of [-0.16, 0.16]) put('papanJembatan', 0.26, 0.06, 1.0, x + dx, ground(x, 43.5) + 0.15, 43.5);
    for (let i = 0; i < 260; i++) { const x = between(9, 35), z = between(31, 58); if (free(x, z)) (rand() < 0.15 ? flower : tuft)(x, z, 1.2); }
    for (let i = 0; i < 90; i++) { const x = between(25, 34), z = between(55.8, 58.4); if (free(x, z, 0.1, 0.2)) put('rice', between(0.3, 0.55), 0.02, 0.04, x, ground(x, z) + 0.015, z, between(0, 3)); }
  });
  group('sungai', () => {
    for (let z = -42; z < 58; z += 0.7) for (const s of [-1, 1]) {
      const x = L.riverX(z) + s * between(3.45, 5.6);
      if (Math.abs(z - L.BRIDGE.z) < 2) continue;
      const roll = rand();
      if (roll < 0.34 && free(x, z)) reeds(x, z);
      else if (roll < 0.72 && free(x, z, 0.15, 0.3)) pebble(x, z, between(1.2, 2.6), pick(['riverRock', 'riverRock', 'rock']));
      else if (roll < 0.8 && free(x, z, 0.15, 0.2)) put('woodRot', between(0.5, 1.2), 0.08, 0.09, x, ground(x, z) + 0.05, z, between(0, 3));
      else if (free(x, z)) tuft(x, z, 1.4);
    }
  });
  group('hutan', () => {
    for (const [cx, cz, radius] of THICKETS) {
      around(cx, cz, radius, Math.round(radius * 4), bush, 0.55, 0.9);
      around(cx, cz, radius, Math.round(radius * 5), (x, z) => fern(x, z, between(0.8, 1.4)), 0.65, 0.5);
      around(cx, cz, radius, Math.round(radius * 6), (x, z) => tuft(x, z, between(1.4, 2.4)));
    }
    for (let i = 0; i < 1100; i++) { const x = between(-54, 24), z = between(-56, -24); if (free(x, z, 0.1, 0.2)) leafDrop(x, z); }
    for (let i = 0; i < 260; i++) { const x = between(-52, 22), z = between(-55, -23); if (free(x, z, 0.55)) (rand() < 0.5 ? fern : tuft)(x, z, 1.2); }
    // akar merambat keluar dari pangkal pohon hutan
    for (let i = 0; i < 420; i++) { const x = between(-52, 24), z = between(-55, -25); if (!occ.overlaps({ x0: x - 0.05, x1: x + 0.05, z0: z - 0.05, z1: z + 0.05, y0: ground(x, z) + 0.6, y1: ground(x, z) + 1.6 })) continue; const a = rand() * 6.28; if (L.roadAt(x + Math.cos(a) * 0.55, z - Math.sin(a) * 0.55)) continue; put('bark', between(0.6, 1.1), 0.1, 0.13, x + Math.cos(a) * 0.55, ground(x, z) + 0.05, z - Math.sin(a) * 0.55, a); }
  });
  group('bunga', () => {
    /** Rumpun bunga: gundukan daun dengan beberapa kuntum. */
    const clump = (x, z, road = false) => {
      if (!free(x, z, 0.22, 0.4, road)) return;
      const y = ground(x, z), bloom = pick(['blossom', 'blossom', 'yellow', 'white', 'red']);
      // rumpun dekat lensa terlihat sebagai kubus besar: jangan taruh di latar depan kamera
      if (blocksCamera({ x0: x - 0.25, x1: x + 0.25, y0: y, y1: y + 0.55, z0: z - 0.25, z1: z + 0.25 }, 0.006)) return;
      put(pick(['leaf', 'leafDark']), 0.42, 0.18, 0.38, x, y + 0.09, z, between(0, 3));
      for (let i = 0; i < 4; i++) { const dx = between(-0.19, 0.19), dz = between(-0.19, 0.19), h = between(0.24, 0.46); put('leaf', 0.05, h, 0.05, x + dx, y + h / 2, z + dz); put(bloom, 0.17, 0.13, 0.17, x + dx, y + h + 0.04, z + dz, between(0, 3)); }
    };
    for (let x = -8.7; x < 11; x += 0.75) if (Math.abs(x) > 2) { if (rand() < 0.8) clump(x, 4.55); if (rand() < 0.55) clump(x + 0.3, 5.55); }
    for (let z = 13.4; z < 31; z += 0.8) for (const x of [-9.55, 9.55]) if (rand() < 0.65) clump(x, z);
    for (let x = -8.6; x < 9; x += 0.8) for (const z of [12.45, 31.55]) if (rand() < 0.65) clump(x, z);
    for (let z = 19.6; z < 24.6; z += 0.7) for (const x of [-3.55, 3.55]) clump(x, z, true);
    for (const b of L.BUILDINGS.filter((q) => q.kind === 'house')) {
      const c = Math.cos(b.ry), s = Math.sin(b.ry), hw = b.w / 2 + 1.55;
      for (let lx = -hw; lx <= hw; lx += 0.75) { const lz = b.d / 2 + 1.6; if (Math.abs(lx) > 1.4 && rand() < 0.7) clump(b.x + lx * c + lz * s, b.z - lx * s + lz * c); }
    }
    for (let z = 31; z < 51; z += 0.9) for (const x of [-2.75, 2.75]) if (rand() < 0.45) clump(x, z);
  });
  group('rumput-plaza', () => {
    for (let i = 0; i < 420; i++) { const x = between(-8.8, 8.8), z = between(13.2, 30.8); if (Math.max(Math.abs(x), Math.abs(z - 22)) > 3.4 && free(x, z, 0.1, 0.2, true)) put(pick(['leaf', 'leafDark', 'leafLight']), between(0.08, 0.2), 0.035, between(0.05, 0.12), x, ground(x, z) + 0.018, z, between(0, 3)); }
  });
  group('lain', () => {
    for (let i = 0; i < 240; i++) { const x = between(-51, -37), z = between(-13, 3); if (free(x, z)) (rand() < 0.5 ? leafDrop : tuft)(x, z); }
    for (let i = 0; i < 200; i++) { const x = between(-52, -38), z = between(23, 38); if (free(x, z)) (rand() < 0.6 ? tuft : leafDrop)(x, z, 1.7); }
    for (let i = 0; i < 120; i++) { const x = between(20, 34), z = between(-44, -31); if (free(x, z, 0.1, 0.2)) leafDrop(x, z); }
  });

  const M = materials();
  // bentuk kecil berbagi dua material; warna tiap anggota dibawa per instance
  const families = new Map();
  for (const [name, list] of lists) {
    const family = ['leaf', 'leafDark', 'leafLight', 'blossom', 'rice'].includes(name) ? 'leaf' : 'white';
    (families.get(family) ?? families.set(family, []).get(family)).push(...list.map((v) => [name, ...v]));
  }
  return [...families].map(([family, list]) => {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count * 3).fill(1), 3));
    const mesh = new THREE.InstancedMesh(geometry, M[family], list.length);
    const base = new THREE.Color(M[family].userData.pbr.color);
    list.forEach(([name, w, h, d, x, y, z, ry], i) => {
      dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.set(w, h, d); dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.setHex(M[name].userData.pbr.color);
      color.setRGB(color.r / base.r, color.g / base.g, color.b / base.b).multiplyScalar(0.86 + rand() * 0.28);
      mesh.setColorAt(i, color);
    });
    mesh.computeBoundingSphere();
    mesh.name = `dressing-${family}`;
    mesh.receiveShadow = true;
    report.instances += list.length;
    return mesh;
  });
}

/**
 * Dipanggil sebelum builder desa dibangun. Mengembalikan { report, instanced } —
 * instanced harus ditambahkan sesudah weather() agar tidak ikut digabung.
 */
export function dressVillage(b) {
  const report = { placed: [], skipped: [], instances: 0, counts: {} };
  const occ = Occupancy.from(b);
  const before = Occupancy.from(b);
  placeProps(b, occ, report);
  irrigationWater(b);
  const instanced = scatter(occ, report);
  return { report, instanced, existing: before };
}
