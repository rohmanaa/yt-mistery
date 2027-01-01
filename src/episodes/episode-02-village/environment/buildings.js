// Bangunan desa. Titik asal = tengah tapak di permukaan tanah; depan = +z lokal.
import { rng } from '../../../core/AssetManager.js';
import { kit, PROPS } from './assets.js';

const ROOF = ['roofRed', 'roofBrown', 'roofDark'];
const WALL = ['wood', 'plaster', 'woodPale'];

/** Atap genteng bertingkat. 'gable' = pelana, 'hip' = limasan. */
export function roof(k, w, d, y, mat, { type = 'gable', steps = 6, rise = 0.32, hole = null, gableWall = 'woodDark' } = {}) {
  const W = w + 1.2, D = d + 1.4;
  for (let i = 0; i < steps; i++) {
    const dz = D / 2 - (i + 0.5) * (D / 2 / steps), h = y + i * rise, len = type === 'hip' ? W - i * (D / steps) * 0.85 : W;
    for (const s of [-1, 1]) {
      if (hole && hole(i, s)) { k.box('woodRot', len * 0.45, 0.1, 0.12, -len * 0.2, h, s * dz); continue; }
      k.box(mat, len, rise + 0.05, D / 2 / steps + 0.06, 0, h + rise / 2, s * dz);
    }
    if (type === 'gable') for (const s of [-1, 1]) k.box(gableWall, 0.2, rise, Math.max(0.2, 2 * dz - 0.5), s * (w / 2 - 0.1), h + rise / 2, 0);
    else for (const s of [-1, 1]) k.box(mat, 0.5, rise, Math.max(0.3, 2 * dz), s * (len / 2 - 0.2), h + rise / 2, 0);
  }
  // Stage 05C: deret genteng di bibir tiap tingkat dan karpus bubungan
  const genteng = { roofRed: 'gentengRed', roofBrown: 'gentengBrown', roofDark: 'gentengDark' }[mat];
  if (genteng) {
    for (let i = 0; i < steps; i++) {
      const run = D / 2 / steps, len = type === 'hip' ? W - i * (D / steps) * 0.85 : W;
      for (const s of [-1, 1]) {
        if (hole && hole(i, s)) continue;
        for (let x = -len / 2 + 0.2 + (i % 2) * 0.17; x <= len / 2 - 0.15; x += 0.42) k.box(genteng, 0.2, 0.09, run + 0.1, x, y + (i + 1) * rise + 0.06, s * (D / 2 - (i + 0.5) * run + 0.04));
      }
    }
    const ridge = type === 'hip' ? W - steps * (D / steps) * 0.85 : W;
    for (let x = -ridge / 2 + 0.2; x <= ridge / 2 - 0.1; x += 0.5) k.box(genteng, 0.34, 0.16, 0.44, x, y + steps * rise + 0.24, 0);
  }
  k.box('woodDark', (type === 'hip' ? W - steps * (D / steps) * 0.85 : W) + 0.3, 0.2, 0.34, 0, y + steps * rise + 0.08, 0);
}
/** face = 1 menghadap +z lokal, -1 menghadap -z (jendela belakang). */
function windowAt(k, x, y, z, ruined, rand, face = 1) {
  const f = (d) => z + d * face;
  k.box(ruined ? 'black' : 'window', 1, 0.95, 0.08, x, y, z);
  k.box('kusen', 0.08, 0.95, 0.06, x, y, f(0.05)); k.box('kusen', 1, 0.07, 0.06, x, y, f(0.05)); // jari-jari kaca
  for (const s of [-1, 1]) { k.box('kusen', 0.13, 1.2, 0.18, x + s * 0.56, y, f(0.04)); k.box('kusen', 1.25, 0.13, 0.22, x, y + s * 0.54, f(0.05)); }
  k.box('kusen', 1.4, 0.08, 0.3, x, y - 0.65, f(0.1)); // ambang bawah
  if (ruined) { k.box('woodRot', 1.3, 0.14, 0.08, x, y + (rand() - 0.5) * 0.5, f(0.14)); return; }
  for (const s of [-1, 1]) { // daun jendela terbuka rata dinding, dua engsel per daun
    const cx = x + s * 0.89;
    k.box('daunJendela', 0.48, 1.04, 0.07, cx, y, f(0.07));
    for (let i = -0.36; i <= 0.37; i += 0.18) k.box('kusen', 0.4, 0.04, 0.03, cx, y + i, f(0.115));
    for (const h of [-0.32, 0.32]) { k.box('engsel', 0.2, 0.05, 0.03, x + s * 0.68, y + h, f(0.145)); k.box('engsel', 0.06, 0.14, 0.06, x + s * 0.64, y + h, f(0.14)); }
  }
}
function doorAt(k, x, z, mat = 'pintu') {
  k.box(mat, 1.15, 2.2, 0.1, x, 1.45, z);
  for (const i of [-0.28, 0.28]) k.box('kusen', 0.05, 2.1, 0.03, x + i, 1.45, z + 0.065); // alur papan
  k.box('engsel', 0.07, 0.16, 0.05, x + 0.35, 1.4, z + 0.085); k.box('engsel', 0.18, 0.05, 0.05, x + 0.29, 1.43, z + 0.12); // gagang
  for (const h of [0.65, 1.45, 2.25]) { k.box('engsel', 0.34, 0.07, 0.03, x - 0.4, h, z + 0.085); k.box('engsel', 0.08, 0.18, 0.08, x - 0.57, h, z + 0.09); }
  for (const s of [-1, 1]) k.box('kusen', 0.16, 2.35, 0.2, x + s * 0.65, 1.52, z + 0.02);
  k.box('kusen', 1.5, 0.18, 0.22, x, 2.65, z + 0.02);
  k.box('stone', 1.6, 0.18, 0.5, x, 0.09, z + 1.75);
}
/** Dinding berongga bergaya rumah kayu di atas pondasi batu. */
function shell(k, w, d, h, wall) {
  k.box('stone', w + 0.3, 1.6, d + 0.3, 0, -0.45, 0); // pondasi: puncak di 0.35
  k.box(wall, w, h, d, 0, 0.35 + h / 2, 0);
  for (const x of [-w / 2, 0, w / 2]) for (const z of [-d / 2, d / 2]) if (x || z < 0) k.box('woodDark', 0.24, h + 0.1, 0.24, x, 0.35 + h / 2, z);
  for (const z of [-d / 2, d / 2]) k.box('woodDark', w + 0.2, 0.2, 0.22, 0, 0.35 + h, z);
  for (const x of [-w / 2, w / 2]) k.box('woodDark', 0.22, 0.2, d + 0.2, x, 0.35 + h, 0);
}
function terrace(k, w, d, h, depth = 1.6) {
  k.box('lantai', w, 0.2, depth, 0, 0.25, d / 2 + depth / 2);
  k.box('stone', w, 1.2, depth - 0.2, 0, -0.45, d / 2 + depth / 2);
  for (const x of [-w / 2 + 0.15, -w / 6, w / 6, w / 2 - 0.15]) k.box('woodDark', 0.18, h, 0.18, x, 0.35 + h / 2, d / 2 + depth - 0.15);
  for (const s of [-1, 1]) k.box('wood', w / 3 - 0.3, 0.09, 0.08, s * w / 3, 1.05, d / 2 + depth - 0.12);
}

function house(k, o, ruined, rand) {
  const { w, d, tone } = o, h = w >= 9 ? 3.1 : 2.8, inner = d - 1.6;
  const kb = { box: (m, sx, sy, sz, x, y, z, t) => k.box(m, sx, sy, sz, x, y, z - 0.8, t) }; // badan mundur, teras di depan
  shell(kb, w, inner, h, ruined ? 'plasterOld' : WALL[tone]);
  terrace(kb, w, inner, h);
  doorAt(kb, tone === 1 ? w * 0.18 : 0, inner / 2 + 0.03);
  for (const x of tone === 1 ? [-w * 0.27] : [-w * 0.31, w * 0.31]) windowAt(kb, x, 1.9, inner / 2 + 0.04, ruined, rand);
  windowAt(kb, -w * 0.22, 1.9, -inner / 2 - 0.04, ruined, rand, -1);
  // jendela samping: bingkai diputar 90 derajat menghadap keluar dinding
  for (const s of [-1, 1]) {
    const side = { box: (m, sx, sy, sz, x, y, z, t) => kb.box(m, sz, sy, sx, s * (w / 2 + 0.04 + z), y, -s * x, t) };
    windowAt(side, 0, 1.9, 0, ruined, rand);
  }
  roof(kb, w, inner + 1.3, 0.35 + h + 0.05, ruined ? 'roofRot' : ROOF[tone], { type: o.roof, hole: ruined ? (i, s) => i > 1 && i < 4 && s > 0 : null });
}

function warung(k, o, ruined, rand) {
  const { w, d } = o;
  k.box('stone', w + 0.4, 1.4, d + 2.6, 0, -0.55, 1.1); k.box('lantai', w + 0.2, 0.12, d + 2.4, 0, 0.14, 1.1);
  k.box('wood', w, 3, 0.25, 0, 1.6, -d / 2);
  for (const s of [-1, 1]) { k.box('wood', 0.25, 3, d - 1.4, s * w / 2, 1.6, -0.7); for (const z of [-d / 2, d / 2]) k.box('woodDark', 0.28, 3.1, 0.28, s * w / 2, 1.65, z); }
  k.box('woodDark', w + 0.3, 0.3, 0.3, 0, 3.15, d / 2);
  roof(k, w, d, 3.25, ruined ? 'roofRot' : 'roofBrown', { steps: 6, rise: 0.3, hole: ruined ? (i, s) => i === 2 && s > 0 : null });
  // kanopi merah-putih
  for (let i = 0; i < 12; i++) { const x = -w / 2 + (i + 0.5) * w / 12, m = ruined ? 'woodRot' : i % 2 ? 'white' : 'red'; for (let j = 0; j < 3; j++) k.box(m, w / 12, 0.1, 0.4, x, 3.0 - j * 0.16, d / 2 + 0.35 + j * 0.36); k.box(m, w / 12 - 0.06, 0.22, 0.05, x, 2.52, d / 2 + 1.24); }
  k.sign(['WARUNG BU SARI'], 4.4, 0.75, 0, 3.65, d / 2 + 0.82, { glow: false, bg: '#8a4f22', color: '#fff0cc' });
  const at = (dx, dz, t = 0) => ({ box: (m, sx, sy, sz, x, y, z, turn = 0) => k.box(m, sx, sy, sz, dx + x * Math.cos(t) + z * Math.sin(t), y + 0.2, dz - x * Math.sin(t) + z * Math.cos(t), t + turn) });
  if (ruined) { PROPS.peti(at(-2, 0)); PROPS.meja(at(1.5, 1)); return; }
  PROPS.rak(at(-2.3, -2.55), 2.6, rand); PROPS.rak(at(0.5, -2.55), 2.4, rand); PROPS.kulkas(at(3.2, -2.4));
  PROPS.etalase(at(-1.7, 1.7), 3.2); PROPS.tong(at(3.3, 0.4)); PROPS.karung(at(-3.3, -0.4)); PROPS.karung(at(-3.2, 0.35)); PROPS.peti(at(3.2, -0.8), 0.6);
  for (let i = -3.4; i <= -0.2; i += 0.36) { const c = ['red', 'yellow', 'blue', 'leafLight'][rand() * 4 | 0]; k.box('black', 0.03, 0.5, 0.03, i, 2.75, 2.85); k.box(c, 0.24, 0.36, 0.05, i, 2.34, 2.85); } // renceng sachet
  PROPS.meja(at(2.4, 4.0), 1.2, 0.8); for (const [x, z] of [[1.4, 4.0], [3.4, 4.0]]) PROPS.kursi(at(x, z));
  PROPS.bangku(at(-4.6, 1.2, -Math.PI / 2), 2.4);
  k.box('lamp', 0.3, 0.2, 0.3, 0, 2.95, 0); k.box('black', 0.04, 0.3, 0.04, 0, 3.15, 0);
  for (const s of [-1, 1]) k.box('lamp', 0.26, 0.36, 0.26, s * (w / 2 - 0.1), 2.4, d / 2 + 0.3);
}

function ronda(k, o, ruined) {
  k.box('stone', 5, 1.1, 4, 0, -0.45, 0); k.box('lantai', 4.6, 0.2, 3.6, 0, 0.2, 0);
  for (const x of [-2.1, 2.1]) for (const z of [-1.6, 1.6]) k.box('wood', 0.24, 2.7, 0.24, x, 1.65, z);
  for (const x of [-2.1, 2.1]) { k.box('wood', 0.12, 0.12, 3.2, x, 1.05, 0); k.box('woodDark', 0.14, 0.14, 3.4, x, 2.75, 0); }
  k.box('wood', 4.2, 0.12, 0.12, 0, 1.05, -1.6); k.box('wood', 4.2, 0.6, 0.08, 0, 0.7, -1.62);
  k.box('woodPale', 3.8, 0.14, 0.7, 0, 0.75, -1.1); for (const x of [-1.7, 1.7]) k.box('woodDark', 0.16, 0.45, 0.5, x, 0.5, -1.1);
  const at = { box: (m, sx, sy, sz, x, y, z) => k.box(m, sx, sy, sz, x, y + 0.3, z + 0.1) };
  PROPS.meja(at, 1, 0.7); k.box('white', 0.16, 0.2, 0.16, 0.2, 1.2, 0.1);
  roof(k, 4.4, 3.4, 3, ruined ? 'roofRot' : 'roofRed', { type: 'hip', steps: 5 });
  k.sign(['POS RONDA'], 2.2, 0.55, 0, 2.55, 1.75, { glow: false, bg: '#c99a55', color: '#2a1608' });
  k.box('woodPale', 0.2, 0.7, 0.2, 1.75, 2.2, 1.6); // kentongan
  if (!ruined) k.box('lamp', 0.26, 0.3, 0.26, 0, 2.35, 0);
  PROPS.bendera({ box: (m, sx, sy, sz, x, y, z) => k.box(m, sx, sy, sz, x - 3.1, y, z + 1.4) });
}

function well(k, o, ruined) {
  k.box('cobble', 4, 1, 4, 0, -0.42, 0);
  for (const [x, z, w, d] of [[0, 0.8, 1.9, 0.35], [0, -0.8, 1.9, 0.35], [0.8, 0, 0.35, 1.25], [-0.8, 0, 0.35, 1.25]]) { k.box('stone', w, 0.95, d, x, 0.55, z); k.box('rock', w + 0.12, 0.14, d + 0.12, x, 1.08, z); }
  k.box('water', 1.25, 0.06, 1.25, 0, 0.5, 0);
  for (const x of [-1.15, 1.15]) k.box('woodDark', 0.22, 2.6, 0.22, x, 1.4, 0);
  k.box('wood', 2.5, 0.18, 0.18, 0, 2.15, 0); k.box('woodDark', 0.1, 0.5, 0.1, 1.38, 2.0, 0); k.box('woodDark', 0.35, 0.1, 0.1, 1.5, 1.78, 0); // engkol
  k.box('metal', 0.3, 0.3, 0.12, 0, 2.15, 0); k.box('bamboo', 0.05, 0.75, 0.05, 0, 1.75, 0.12);
  PROPS.ember({ box: (m, sx, sy, sz, x, y, z) => k.box(m, sx, sy, sz, x, y + 1.0, z + 0.12) });
  roof(k, 2, 1.6, 2.75, ruined ? 'roofRot' : 'roofBrown', { steps: 4, rise: 0.24 });
  PROPS.ember({ box: (m, sx, sy, sz, x, y, z) => k.box(m, sx, sy, sz, x + 1.5, y + 0.08, z + 1.3) });
}

function balai(k, o, ruined, rand) {
  const { w, d } = o;
  k.box('stone', w + 0.4, 1.7, d + 0.4, 0, -0.35, 0); k.box('woodPale', w, 0.14, d, 0, 0.55, 0);
  for (let i = 0; i < 3; i++) k.box('stone', 3.6, 0.18, 0.4, 0, 0.45 - i * 0.18, d / 2 + 0.35 + i * 0.35);
  k.box(ruined ? 'plasterOld' : 'plaster', w, 3, 0.25, 0, 2.1, -d / 2);
  for (const x of [-w / 2 + 0.2, -w / 4, w / 4, w / 2 - 0.2]) for (const z of [-d / 2 + 0.2, d / 2 - 0.2]) k.box('wood', 0.3, 3.2, 0.3, x, 2.2, z);
  for (const x of [-3, 3]) windowAt(k, x, 2.2, -d / 2 + 0.17, ruined, rand);
  for (const x of [-3, 3]) windowAt(k, x, 2.2, -d / 2 - 0.17, ruined, rand, -1);
  for (const s of [-1, 1]) k.box('wood', w / 2 - 2.2, 0.5, 0.12, s * (w / 4 + 1), 0.95, d / 2 - 0.15);
  roof(k, w, d, 3.85, ruined ? 'roofRot' : 'roofRed', { type: 'hip', steps: 8, rise: 0.34 });
  k.sign(['BALAI DESA'], 3, 0.6, 0, 3.45, d / 2 + 0.05);
  for (const x of [-2.8, 0, 2.8]) { PROPS.meja({ box: (m, sx, sy, sz, a, y, c) => k.box(m, sx, sy, sz, x + a, y + 0.6, c - 0.8) }, 1.8, 0.7); PROPS.bangku({ box: (m, sx, sy, sz, a, y, c) => k.box(m, sx, sy, sz, x + a, y + 0.6, c + 0.3) }, 1.8); }
  if (!ruined) k.box('lamp', 0.4, 0.24, 0.4, 0, 3.6, 0);
}

function mushola(k, o, ruined, rand) {
  const { w, d } = o, body = d - 2;
  const kb = { box: (m, sx, sy, sz, x, y, z, t) => k.box(m, sx, sy, sz, x, y, z - 1, t) };
  shell(kb, w - 1, body, 2.8, ruined ? 'plasterOld' : 'white');
  terrace(kb, w - 1, body, 2.8, 1.7);
  doorAt(kb, 0, body / 2 + 0.03, 'pintu');
  for (const x of [-2, 2]) windowAt(kb, x, 1.9, body / 2 + 0.04, ruined, rand);
  roof(k, w, d, 3.25, ruined ? 'roofRot' : 'roofDark', { type: 'hip', steps: 5 });
  roof(k, 2.4, 2.4, 5.1, ruined ? 'roofRot' : 'roofDark', { type: 'hip', steps: 4, rise: 0.3 });
  k.box('woodDark', 1.8, 0.5, 1.8, 0, 4.9, 0);
}

function barn(k, o, ruined) {
  const { w, d } = o;
  for (const x of [-w / 2 + 0.3, 0, w / 2 - 0.3]) for (const z of [-d / 2 + 0.3, d / 2 - 0.3]) { k.box('stone', 0.6, 0.9, 0.6, x, 0, z); k.box('woodDark', 0.3, 0.8, 0.3, x, 0.7, z); }
  k.box('wood', w, 0.2, d, 0, 1.1, 0); k.box(ruined ? 'woodRot' : 'woodPale', w - 0.4, 2.2, d - 0.4, 0, 2.3, 0);
  for (let x = -w / 2 + 0.4; x < w / 2; x += 0.75) k.box('wood', 0.1, 2.2, 0.06, x, 2.3, d / 2 - 0.17);
  k.box('black', 1.3, 1.6, 0.06, 0, 2.0, d / 2 - 0.15); k.box('wood', 0.65, 1.6, 0.1, -0.98, 2.0, d / 2 - 0.1);
  for (const x of [-0.4, 0.4]) k.box('woodDark', 0.08, 1.8, 0.1, x, 0.6, d / 2 + 0.5); for (let y = 0.2; y < 1.3; y += 0.3) k.box('woodDark', 0.8, 0.07, 0.1, 0, y, d / 2 + 0.5);
  roof(k, w, d, 3.45, ruined ? 'roofRot' : 'roofBrown', { rise: 0.36 });
  PROPS.karung({ box: (m, sx, sy, sz, x, y, z) => k.box(m, sx, sy, sz, x - 2.2, y, z + d / 2 + 0.5) });
  PROPS.karung({ box: (m, sx, sy, sz, x, y, z) => k.box(m, sx, sy, sz, x - 1.6, y, z + d / 2 + 0.6) });
}

/** Rumah tua tanpa simbol keagamaan: tangga batu, kayu lapuk, kain pudar, lentera minyak. */
function punden(k, o, ruined, rand) {
  const { w, d } = o;
  k.box('stone', w, 2, d, 0, -0.1, -0.2); k.box('rock', w - 1, 0.3, d - 1, 0, 1.05, -0.4);
  for (let i = 0; i < 4; i++) k.box(i % 2 ? 'stone' : 'rock', 2.6, 0.22, 0.45, 0, 0.8 - i * 0.22, d / 2 + i * 0.42);
  k.box('woodRot', 5, 2.6, 3.6, 0, 2.5, -1); k.box('black', 1.3, 2, 0.08, 0, 2.2, 0.82);
  for (const x of [-2.8, -1, 1, 2.8]) k.box('woodDark', 0.3, 2.8, 0.3, x, 2.6, 1.9);
  roof(k, 6, 5, 3.95, 'roofRot', { steps: 6, rise: 0.36, hole: (i, s) => i === 4 && s > 0 });
  for (const x of [-2.2, 2.2]) { k.box('red', 0.4, 1.3, 0.06, x, 3.2, 2.05); k.box('rock', 0.55, 0.9, 0.55, x * 0.8, 1.6, 2.4); k.box('lamp', 0.2, 0.26, 0.2, x * 0.8, 2.18, 2.4); }
  for (let i = 0; i < 26; i++) k.box('leafDark', 0.3, 0.3 + rand() * 0.9, 0.16, (rand() - 0.5) * w, 0.9 + rand() * 0.3, -d / 2 - 0.2 + (rand() < 0.5 ? 0 : d));
  PROPS.tong({ box: (m, sx, sy, sz, x, y, z) => k.box(m, sx, sy, sz, x - 3.2, y + 1.15, z + 1.5) });
}

function abandoned(k, o, ruined, rand) {
  const { w, d } = o;
  k.box('rock', w + 0.3, 1.4, d + 0.3, 0, -0.45, 0);
  for (const [x, z, sx, sz, h] of [[0, -d / 2, w, 0.25, 3], [-w / 2, 0, 0.25, d, 2.7], [w / 2, -1, 0.25, d - 2, 1.8], [-w / 4 - 0.6, d / 2, w / 2 - 1.2, 0.25, 2.8], [w / 4 + 0.6, d / 2, w / 2 - 1.2, 0.25, 2.2]]) k.box('plasterOld', sx, h, sz, x, 0.25 + h / 2, z);
  k.box('black', w - 0.6, 0.1, d - 0.6, 0, 0.3, 0); k.box('black', 2.4, 2.4, 0.1, 0, 1.5, -d / 2 + 0.2);
  for (const x of [-w / 2, -1.25, 1.25, w / 2]) k.box('woodRot', 0.26, 3.1, 0.26, x, 1.7, d / 2);
  k.box('woodRot', 1.1, 2.2, 0.1, -0.9, 1.3, d / 2 + 0.35, 0.7);
  for (const x of [-2.7, 2.7]) windowAt(k, x, 1.7, d / 2 + 0.16, true, rand);
  roof(k, w, d, 3.3, 'roofRot', { rise: 0.36, hole: (i, s) => (s > 0 && i > 0 && i < 4) || (s < 0 && i === 4), gableWall: 'woodRot' });
  k.box('woodRot', 3.4, 0.16, 0.2, 1.6, 1.3, 1, 0.5);
  for (let i = 0; i < 90; i++) { const front = rand() < 0.5; k.box(rand() < 0.5 ? 'leafDark' : 'leaf', 0.18 + rand() * 0.25, 0.2 + rand() * 1.1, 0.14, front ? (rand() < 0.5 ? -1 : 1) * (1.6 + rand() * 2.4) : -w / 2 - 0.18, 0.3 + rand() * 0.6, front ? d / 2 + 0.2 + rand() * 2.5 : (rand() - 0.5) * d); }
}

function viewpoint(k) {
  k.box('stone', 5, 1.2, 5, 0, -0.5, 0); k.box('woodPale', 4, 0.16, 4, 0, 0.18, 0);
  for (const x of [-1.8, 1.8]) for (const z of [-1.8, 1.8]) k.box('woodDark', 0.22, 2.6, 0.22, x, 1.55, z);
  for (const [x, z, w, d] of [[0, -1.8, 3.6, 0.1], [-1.8, 0, 0.1, 3.6], [1.8, 0, 0.1, 3.6]]) k.box('wood', w, 0.12, d, x, 1.05, z);
  roof(k, 3.6, 3.4, 2.85, 'roofBrown', { type: 'hip', steps: 5 });
  PROPS.bangku({ box: (m, sx, sy, sz, x, y, z) => k.box(m, sx, sy, sz, x, y + 0.26, z - 1) }, 2.4);
}

export const BUILDERS = { house, warung, ronda, well, balai, mushola, barn, punden, abandoned, viewpoint };
/** Karakter material per jenis bangunan: warung lebih sering dipakai, rumah tua usang, terbengkalai rusak. */
const WEAR = {
  house: { stone: 'fondasi' }, balai: { stone: 'fondasi' }, mushola: { stone: 'fondasi' },
  warung: { wood: 'woodWarung', woodDark: 'woodAged', stone: 'fondasi' },
  punden: { woodDark: 'woodWeathered', stone: 'stoneOld', rock: 'stoneOld' },
  abandoned: { rock: 'stoneOld', woodDark: 'woodWeathered', lantai: 'woodRot' },
};
export function buildBuilding(b, o, y, ruined) {
  const base = kit(b, o.x, y, o.z, o.ry), wear = WEAR[o.kind] ?? {};
  const k = { ...base, box: (m, ...a) => base.box(wear[m] ?? m, ...a) };
  BUILDERS[o.kind](k, o, ruined, rng(Math.abs(Math.round(o.x * 31 + o.z * 7)) + 11));
}
