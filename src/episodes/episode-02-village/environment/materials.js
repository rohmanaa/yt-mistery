// Stage 05B: library material PBR voxel khusus EP02 (material bersama EP01 tidak disentuh).
// Geometri tidak berubah: variasi warna, usia, dan UV ditambahkan sebagai atribut oleh weather().
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, flat } from '../../../core/AssetManager.js';
import { bake, skyEnv } from './textures.js';

/**
 * pat = pola tekstur, alt = warna kedua (lumut, noda, daun menguning), tint = variasi antar balok,
 * world = UV dari koordinat dunia (tanah & air menyambung mulus), env = kekuatan pantulan.
 */
const def = (pat, color, rough, more = {}) => ({ pat, color, rough, tint: 0.1, bump: 1.4, metal: 0, ...more });
const ground = (color, alt, more) => def('ground', color, 0.97, { alt, world: true, size: 64, tint: 0, bump: 1.6, group: 'ground', ...more });
const leafy = (color, alt) => def('foliage', color, 0.86, { alt, tint: 0.14, bump: 0.6, group: 'leaf' });
const flatPaint = (color, rough = 0.85) => def('smooth', color, rough, { tint: 0.07, bump: 0.5, group: 'paint' });

/** Keluarga yang digambar dalam satu draw call: tekstur netral bersama, warna tiap anggota dibawa verteks. */
const NEUTRAL = 0xbbbbbb;
const FAMILIES = {
  ground: def('ground', NEUTRAL, 0.97, { alt: 0xbbb096, world: true, size: 64, bump: 1.6 }),
  leaf: def('foliage', NEUTRAL, 0.86, { alt: 0xc6b878, bump: 0.6 }),
  paint: def('smooth', NEUTRAL, 0.85, { bump: 0.5 }),
};

export const LIBRARY = {
  // kayu
  wood: def('plank', 0x8a5832, 0.74, { tint: 0.13 }), // cokelat hangat
  woodDark: def('plank', 0x54341f, 0.72, { tint: 0.12 }),
  woodPale: def('plank', 0xab8153, 0.8, { tint: 0.12 }),
  woodAged: def('plank', 0x76593f, 0.88, { tint: 0.17, bump: 1.8 }),
  woodWorn: def('plank', 0x95643a, 0.62, { tint: 0.19 }), // warung: sering disentuh, licin tak merata
  woodRot: def('plank', 0x58503f, 0.96, { tint: 0.2, bump: 2.4 }), // lapuk
  woodFloor: def('plank', 0x80522f, 0.56, { tint: 0.09, bump: 0.8 }),
  woodDoor: def('plank', 0x5e3820, 0.6, { tint: 0.08 }),
  woodBeam: def('plank', 0x46301f, 0.82, { tint: 0.1, bump: 2 }),
  kusen: def('plank', 0x684329, 0.68),
  daunJendela: def('paint', 0x47705f, 0.7, { alt: 0x7d6244, tint: 0.14 }), // kayu dicat, mengelupas
  papanJembatan: def('plank', 0x8d6641, 0.86, { tint: 0.2, bump: 2 }),
  balokJembatan: def('plank', 0x4d3320, 0.82, { tint: 0.14, bump: 2 }),
  bark: def('bark', 0x55402e, 0.95, { alt: 0x55602f, tint: 0.14, bump: 2.4 }),
  bamboo: def('bamboo', 0xac9255, 0.55, { alt: 0x7c7440, tint: 0.14 }),
  // atap
  roofRed: def('tile', 0x974531, 0.76, { alt: 0x55553a, tint: 0.09, bump: 2 }),
  roofBrown: def('tile', 0x744032, 0.8, { alt: 0x4d4c33, tint: 0.09, bump: 2 }),
  roofDark: def('tile', 0x4f3b3b, 0.82, { alt: 0x3c4434, tint: 0.09, bump: 2 }),
  roofRot: def('tile', 0x4b403a, 0.95, { alt: 0x3f4a2c, tint: 0.22, bump: 2.4 }), // genteng usang
  gentengRed: def('plaster', 0xa84d35, 0.68, { alt: 0x6d5038, tint: 0.2 }),
  gentengBrown: def('plaster', 0x834a39, 0.72, { alt: 0x55493a, tint: 0.2 }),
  gentengDark: def('plaster', 0x5a4444, 0.74, { alt: 0x454a3a, tint: 0.18 }),
  // batu
  stone: def('ashlar', 0x898a86, 0.88, { alt: 0x7b7c6a, tint: 0.08, bump: 2 }),
  stoneBase: def('ashlar', 0x787873, 0.93, { alt: 0x56603c, tint: 0.08, bump: 2.4 }), // pondasi
  stoneMoss: def('ashlar', 0x747870, 0.95, { alt: 0x465a2c, tint: 0.12, bump: 2.4 }),
  cobble: def('cobble', 0x949080, 0.82, { alt: 0x6f6a4c, world: true, size: 64, tint: 0, bump: 0.8 }),
  rock: def('ground', 0x6e706b, 0.92, { alt: 0x595f48, tint: 0.14, bump: 2.4 }),
  riverRock: def('plaster', 0x74807d, 0.42, { alt: 0x4b5a4a, tint: 0.2, bump: 1 }), // batu kali basah
  concrete: def('plaster', 0x9a988f, 0.86, { alt: 0x74746a, tint: 0.05 }),
  selokan: def('ashlar', 0x74716a, 0.93, { alt: 0x4c5836, bump: 2 }),
  cliff: ground(0x58524b, 0x46492f, { bump: 3 }),
  // alam
  grass: ground(0x55802f, 0x788036),
  grassDark: ground(0x426528, 0x58602c),
  dirt: ground(0x896342, 0x6d5136),
  soil: ground(0x574130, 0x3f3022),
  mud: ground(0x5d4a35, 0x3b3426, { rough: 0.62, group: null }),
  leaf: leafy(0x427228, 0x6d7d2a),
  leafDark: leafy(0x2d5626, 0x3f5b23),
  leafLight: leafy(0x6e962f, 0x9c9a39),
  blossom: leafy(0xc97697, 0xe0b0b8),
  rice: leafy(0x93ac39, 0xbda844),
  water: def('ripple', 0x2e6f88, 0.12, { alt: 0x2d6a68, world: true, size: 64, tint: 0, bump: 1.1, env: 0.7, opacity: 0.86 }),
  paddyWater: def('ripple', 0x52602f, 0.2, { alt: 0x5d5634, world: true, size: 64, tint: 0, bump: 1.2, env: 0.45 }),
  airSelokan: def('ripple', 0x31504f, 0.14, { world: true, tint: 0, bump: 2, env: 0.5 }),
  foam: def('foliage', 0xcbe2e6, 0.5, { alt: 0xeef6f6, tint: 0.08, bump: 1 }),
  mountain: def('smooth', 0x4e6c80, 1, { tint: 0.04 }),
  // lain
  plaster: def('plaster', 0xd2c19e, 0.93, { alt: 0xb39f7a, tint: 0.06 }),
  plasterOld: def('plaster', 0x8b8371, 0.97, { alt: 0x5c5a44, tint: 0.12, bump: 2.2 }),
  fabric: def('weave', 0x8c3a34, 0.95, { alt: 0x7a4a3e, tint: 0.08, bump: 0.3 }),
  fabricFaded: def('weave', 0x7d5a4e, 0.98, { alt: 0x8a7a66, tint: 0.14, bump: 0.3 }),
  metal: def('metal', 0x585c61, 0.42, { alt: 0x6e4a32, metal: 0.75, env: 0.7 }),
  engsel: def('metal', 0x33353a, 0.45, { alt: 0x55392a, metal: 0.8, env: 0.6 }),
  black: def('smooth', 0x17150f, 0.95, { tint: 0.03 }),
  red: flatPaint(0xa4342b), white: flatPaint(0xddd9cc), blue: flatPaint(0x385a85), yellow: flatPaint(0xc99f37),
  glass: def('smooth', 0x2c444e, 0.08, { tint: 0, env: 0.3, opacity: 0.3 }),
};

let cache, env;
const families = new Map();
function family(name) {
  if (!families.has(name)) families.set(name, Object.assign(make({ ...FAMILIES[name], family: true }, 900 + families.size), { name: `keluarga-${name}` }));
  return families.get(name);
}
function make(spec, seed) {
  if (spec.group) {
    const base = family(spec.group), m = base.clone(); // berbagi tekstur dengan keluarganya
    const c = new THREE.Color(spec.color), n = new THREE.Color(NEUTRAL);
    m.color.setRGB(c.r / n.r, c.g / n.g, c.b / n.b);
    m.userData = { pbr: spec };
    return m;
  }
  const { map, normalMap, orm } = bake({ ...spec, seed });
  const m = new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap: orm, aoMap: orm, roughness: 1, metalness: spec.metal, vertexColors: true });
  if (spec.metal) m.metalnessMap = orm;
  if (spec.env) { m.envMap = env ??= skyEnv(); m.envMapIntensity = spec.env; }
  if (spec.opacity) { m.transparent = true; m.opacity = spec.opacity; }
  m.userData.pbr = spec;
  return m;
}
const glow = (color, emissive) => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 1 });

export function materials() {
  return cache ??= {
    ...Object.fromEntries(Object.entries(LIBRARY).map(([name, spec], i) => [name, Object.assign(make(spec, 307 + i * 7), { name })])),
    window: glow(0x4a3216, 0xff9d35), lamp: glow(0x6a5020, 0xffbe60), moon: glow(0x333a44, 0xdce9ff),
  };
}

/** Pantulan langit meredup saat gelap: k = 0 siang .. 1 malam. */
export function setReflections(k) {
  for (const m of Object.values(materials())) if (m.envMap) m.envMapIntensity = m.userData.pbr.env * (1 - 0.82 * k);
}
/** Jendela dan lampu menyala sesuai waktu, geometri tetap. */
export function setLamps(k) {
  const all = materials();
  all.window.emissiveIntensity = 0.05 + 1.1 * k;
  all.lamp.emissiveIntensity = 0.1 + 2.0 * k;
  setReflections(k);
}

/** Material bersama (rumah Ari, perabot) -> padanan di library EP02. Hanya mesh di grup ini yang diganti. */
export function adopt(root) {
  const M = materials();
  const map = new Map([
    [mat('floorWood'), M.woodFloor], [mat('wood'), M.wood], [mat('woodDark'), M.woodDark], [mat('stoneDark'), M.stoneBase],
    [mat('fabric'), M.fabric], [mat('fabricBrown'), M.fabricFaded], [mat('metal'), M.metal], [mat('glass'), M.glass], [mat('black'), M.black],
    [mat('grass'), M.grass], [flat(0x4a2a18), M.woodDoor], [flat(0x2e1d12), M.woodDoor], [flat(0x55351f), M.woodAged], [flat(0x2a2420), M.woodRot],
    [flat(0x6d5f4c, 1), M.fabricFaded], [flat(0x54493a, 1), M.fabricFaded], [flat(0x8a7a50, 0.5, 0.5), M.metal],
  ]);
  root.traverse((o) => { if (o.isMesh && map.has(o.material)) o.material = map.get(o.material); });
  return root;
}

const hash = (x, y, z, n) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + n * 4.581) * 43758.5453; return s - Math.floor(s); };

/**
 * Atribut warna & UV per balok (24 verteks). Posisi verteks tidak diubah.
 * zones: [{ x0, x1, z0, z1, base, age }] — bangunan tua lebih kusam, bagian bawahnya kotor.
 */
export function weather(root, zones = []) {
  const done = new Set();
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const spec = o.isMesh && o.material.userData?.pbr;
    if (!spec) return;
    // geometri satuan milik bersama (pintu, tirai) disalin dulu; UV-nya diskalakan mengikuti ukuran
    const unit = o.geometry.type === 'BoxGeometry';
    if (unit || done.has(o.geometry)) o.geometry = o.geometry.clone();
    const g = o.geometry, pos = g.attributes.position, uv = g.attributes.uv, nor = g.attributes.normal;
    done.add(g);
    const color = new Float32Array(pos.count * 3), v = new THREE.Vector3(), s = o.scale;
    for (let first = 0; first < pos.count; first += 24) {
      const c = new THREE.Vector3();
      for (let i = first; i < first + 24; i++) c.add(v.fromBufferAttribute(pos, i));
      c.divideScalar(24).applyMatrix4(o.matrixWorld);
      const light = 1 + (hash(c.x, c.y, c.z, 1) - 0.5) * 2 * spec.tint, warm = (hash(c.x, c.y, c.z, 2) - 0.5) * spec.tint * 0.5;
      const du = Math.floor(hash(c.x, c.y, c.z, 3) * 32) / 32, dv = Math.floor(hash(c.x, c.y, c.z, 4) * 32) / 32;
      const zone = spec.world ? null : zones.find((z) => c.x >= z.x0 && c.x <= z.x1 && c.z >= z.z0 && c.z <= z.z1);
      for (let i = first; i < first + 24; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        let r = light + warm, gr = light, b = light - warm;
        if (zone) {
          const grime = zone.age * Math.max(0, 1 - Math.max(0, v.y - zone.base) / 1.3) * 0.3, k = 1 - zone.age * 0.16 - grime, grey = zone.age * 0.14;
          const mean = (r + gr + b) / 3;
          r = (r + (mean - r) * grey) * k; gr = (gr + (mean - gr) * grey) * k; b = (b + (mean - b) * grey) * k;
        }
        color.set([r, gr, b], i * 3);
        if (spec.world) {
          const ny = Math.abs(nor.getY(i)), nx = Math.abs(nor.getX(i)), tile = (spec.size ?? 32) / 8; // meter per ulangan (8 texel per meter)
          uv.setXY(i, (ny > 0.5 || nx <= 0.5 ? v.x : v.z) / tile, (ny > 0.5 ? v.z : v.y) / tile);
        } else if (unit) uv.setXY(i, uv.getX(i) * Math.max(s.x, s.z) / 2 + du, uv.getY(i) * Math.max(s.y, s.z) / 2 + dv);
        else uv.setXY(i, uv.getX(i) + du, uv.getY(i) + dv);
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(color, 3));
    uv.needsUpdate = true;
  });
  mergeFamilies(root);
  return root;
}

/** Gabungkan mesh statis satu keluarga; anggotanya dicatat di userData.members. Pintu/tirai bergerak tidak disentuh. */
function mergeFamilies(root) {
  const sets = new Map();
  for (const o of root.children) {
    const name = o.isMesh && o.material.userData?.pbr?.group;
    if (name) sets.set(name, [...(sets.get(name) ?? []), o]);
  }
  for (const [name, list] of sets) {
    for (const o of list) {
      const c = o.geometry.attributes.color, f = o.material.color;
      for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * f.r, c.getY(i) * f.g, c.getZ(i) * f.b);
    }
    const mesh = new THREE.Mesh(mergeGeometries(list.map((o) => o.geometry)), family(name));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.members = list.map((o) => o.material);
    for (const o of list) { o.geometry.dispose(); root.remove(o); }
    root.add(mesh);
  }
}
