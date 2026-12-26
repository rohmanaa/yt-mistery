// Builder dinding, pintu, jendela, furnitur, properti, lampu, pohon.
import * as THREE from 'three';
import { textSign, Builder, box, mat, flat } from '../assets.js';

export const createVoxelWall = (b, w, h, d, x, y, z, m = 'stone') => b.box(m, w, h, d, x, y + h / 2, z);

export function createVoxelWindow(b, x, y, z, { w = 2, h = 2, lit = true, ry = 0 } = {}) {
  const at = (m, sx, sy, sz, lx, ly, lz) => b.box(m, sx, sy, sz, x + lx * Math.cos(ry) + lz * Math.sin(ry), y + ly, z - lx * Math.sin(ry) + lz * Math.cos(ry), ry);
  at(lit ? 'winWarm' : 'glass', w, h, 0.1, 0, 0, 0);
  at('woodDark', 0.14, h, 0.16, 0, 0, 0.02);
  at('woodDark', w, 0.14, 0.16, 0, 0, 0.02);
  for (const s of [-1, 1]) { at('woodDark', 0.2, h + 0.4, 0.3, s * (w / 2 + 0.1), 0, 0.05); at('woodDark', w, 0.2, 0.3, 0, s * (h / 2 + 0.1), 0.05); }
  at('trim', w + 0.7, 0.25, 0.55, 0, -h / 2 - 0.32, 0.15);
}

export function createVoxelDoor(b, x, y, z, { ry = 0, w = 1.5, h = 2.7, number } = {}) {
  const at = (m, sx, sy, sz, lx, ly, lz) => b.box(m, sx, sy, sz, x + lx * Math.cos(ry) + lz * Math.sin(ry), y + ly, z - lx * Math.sin(ry) + lz * Math.cos(ry), ry);
  at('wood', w, h, 0.14, 0, h / 2, 0.05);
  for (const s of [-1, 1]) at('woodDark', 0.2, h + 0.2, 0.26, s * (w / 2 + 0.1), h / 2 + 0.1, 0.05);
  at('woodDark', w + 0.4, 0.22, 0.26, 0, h + 0.11, 0.05);
  for (const ly of [0.75, 1.95]) at('woodDark', w * 0.65, 0.75, 0.08, 0, ly, 0.13);
  at('gold', 0.14, 0.14, 0.14, w * 0.32, 1.3, 0.2);
  if (number) {
    const s = textSign([String(number)], 0.7, 0.34, { glow: false, bg: '#c99a32', color: '#241208' });
    s.position.set(x + Math.sin(ry) * 0.18, y + 2.25, z + Math.cos(ry) * 0.18);
    s.rotation.y = ry;
    b.add(s);
  }
}

export function createVoxelLamp(b, kind, x, y, z, { light = true, intensity = 6, distance = 9, color = 0xffb45a } = {}) {
  if (kind === 'post') { b.box('metal', 0.25, 3.2, 0.25, x, y + 1.6, z).box('lamp', 0.55, 0.7, 0.55, x, y + 3.5, z).box('metal', 0.8, 0.15, 0.8, x, y + 3.95, z); y += 3.5; }
  else if (kind === 'wall') { b.box('gold', 0.18, 0.25, 0.3, x, y - 0.3, z).box('lamp', 0.3, 0.4, 0.3, x, y, z); }
  else if (kind === 'table') { b.box('gold', 0.3, 0.1, 0.3, x, y + 0.05, z).box('gold', 0.1, 0.45, 0.1, x, y + 0.3, z).box('lamp', 0.55, 0.42, 0.55, x, y + 0.7, z); y += 0.75; }
  else if (kind === 'ceiling') { b.box('metal', 0.8, 0.12, 0.8, x, y, z).box('lamp', 0.55, 0.12, 0.55, x, y - 0.1, z); y -= 0.35; }
  else if (kind === 'industrial') { b.box('metal', 0.1, 0.5, 0.1, x, y + 0.3, z).box('metal', 1.6, 0.16, 0.5, x, y, z).box('lampCool', 1.4, 0.08, 0.3, x, y - 0.1, z); y -= 0.4; color = 0xbcdcff; }
  else if (kind === 'chandelier') {
    b.box('gold', 0.1, 1.2, 0.1, x, y + 0.6, z).box('gold', 2.2, 0.12, 0.12, x, y, z).box('gold', 0.12, 0.12, 2.2, x, y, z);
    for (const [dx, dz] of [[1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1], [0.6, 0.6], [-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0, 0]]) b.box('lamp', 0.22, 0.35, 0.22, x + dx, y + 0.25, z + dz);
  }
  if (!light) return null;
  const l = new THREE.PointLight(color, intensity, distance, 1.3);
  l.position.set(x, y, z);
  b.add(l);
  return l;
}

export function createVoxelFurniture(b, kind, x, z, { ry = 0, y = 0 } = {}) {
  const at = (m, sx, sy, sz, lx, ly, lz) => b.box(m, sx, sy, sz, x + lx * Math.cos(ry) + lz * Math.sin(ry), y + ly, z - lx * Math.sin(ry) + lz * Math.cos(ry), ry);
  const legs = (w, d, h) => { for (const i of [-1, 1]) for (const j of [-1, 1]) at('woodDark', 0.16, h, 0.16, i * (w / 2 - 0.1), h / 2, j * (d / 2 - 0.1)); };
  switch (kind) {
    case 'sofa': at('fabric', 3.4, 0.6, 1.4, 0, 0.5, 0); at('fabric', 3.4, 1.1, 0.4, 0, 1.2, -0.55); for (const s of [-1.6, 1.6]) at('fabric', 0.4, 0.55, 1.4, s, 1.05, 0); for (const s of [-0.75, 0.75]) at('fabricBrown', 0.7, 0.55, 0.22, s, 1.1, -0.28); legs(3.4, 1.4, 0.22); break;
    case 'table': at('wood', 1.8, 0.18, 1.4, 0, 0.85, 0); legs(1.8, 1.4, 0.76); break;
    case 'desk': at('wood', 2.2, 0.18, 1.1, 0, 1.0, 0); at('woodDark', 0.6, 0.9, 1.0, 0.75, 0.46, 0); legs(2.2, 1.1, 0.92); break;
    case 'chair': at('wood', 0.8, 0.14, 0.8, 0, 0.55, 0); at('wood', 0.8, 0.9, 0.14, 0, 1.05, -0.33); legs(0.8, 0.8, 0.5); break;
    case 'bed': at('woodDark', 2.7, 0.45, 3.8, 0, 0.35, 0); at('linen', 2.5, 0.35, 3.6, 0, 0.75, 0); at('fabric', 2.56, 0.14, 2.2, 0, 0.98, 0.72); for (const s of [-0.6, 0.6]) at('white', 0.9, 0.25, 0.6, s, 1.03, -1.35); at('wood', 2.8, 1.8, 0.25, 0, 0.9, -1.98); break;
    case 'nightstand': at('wood', 0.9, 0.85, 0.9, 0, 0.45, 0); at('gold', 0.2, 0.08, 0.06, 0, 0.62, 0.47); break;
    case 'wardrobe': at('woodDark', 1.8, 3.2, 1.0, 0, 1.6, 0); for (const s of [-0.45, 0.45]) { at('wood', 0.82, 2.9, 0.08, s, 1.6, 0.52); at('gold', 0.07, 0.35, 0.07, s * 0.25, 1.6, 0.59); } break;
    case 'reception': at('woodDark', 6, 1.25, 1.2, 0, 0.63, 0); at('wood', 6.3, 0.18, 1.5, 0, 1.34, 0); for (let i = -2; i <= 2; i++) at('wood', 0.8, 0.8, 0.08, i * 1.15, 0.65, 0.64); break;
    case 'shelf': for (const s of [-1.5, 1.5]) for (const t of [-0.4, 0.4]) at('metal', 0.14, 3, 0.14, s, 1.5, t); for (const h of [0.4, 1.4, 2.4]) { at('rust', 3.1, 0.1, 0.95, 0, h, 0); at('fabricBrown', 0.7, 0.55, 0.7, -0.9, h + 0.33, 0); at('wood', 0.9, 0.4, 0.6, 0.4, h + 0.25, 0); } break;
  }
}

export function createVoxelProp(b, kind, x, y, z, ry = 0) {
  if (kind === 'bell') b.box('woodDark', 0.55, 0.08, 0.55, x, y + 0.04, z).box('gold', 0.42, 0.16, 0.42, x, y + 0.16, z).box('gold', 0.26, 0.12, 0.26, x, y + 0.3, z).box('gold', 0.09, 0.1, 0.09, x, y + 0.41, z);
  if (kind === 'key') b.box('gold', 0.3, 0.07, 0.3, x, y, z).box('black', 0.1, 0.08, 0.1, x, y, z).box('gold', 0.42, 0.07, 0.09, x + 0.34, y, z).box('gold', 0.07, 0.07, 0.14, x + 0.52, y, z + 0.1).box('gold', 0.07, 0.07, 0.11, x + 0.38, y, z + 0.09);
  if (kind === 'clock') {
    b.box('woodDark', 1.3, 1.3, 0.2, x, y, z, ry).box('linen', 1.0, 1.0, 0.24, x, y, z, ry);
    b.box('black', 0.08, 0.42, 0.28, x, y + 0.17, z, ry).box('black', 0.3, 0.08, 0.28, x - 0.11, y, z, ry); // jarum berhenti di 3:00-an
  }
  if (kind === 'plant') { b.box('rust', 0.8, 0.7, 0.8, x, y + 0.35, z); for (const [dx, dy, dz, s] of [[0, 1.1, 0, 0.8], [0.3, 1.5, 0.1, 0.5], [-0.35, 1.35, -0.1, 0.55], [0, 1.85, 0, 0.45]]) b.box('leaf', s, s, s, x + dx, y + dy, z + dz); }
  if (kind === 'luggage') b.box('fabricBrown', 1.1, 0.9, 0.5, x, y + 0.45, z, ry).box('gold', 0.35, 0.14, 0.12, x, y + 0.97, z, ry);
}

export function createVoxelTree(b, x, z, s = 1) {
  b.box('woodDark', 0.9 * s, 4 * s, 0.9 * s, x, 2 * s, z);
  for (const [dx, dy, dz, w, h] of [[0, 4.5, 0, 4, 2], [0, 6.2, 0, 3, 1.6], [0, 7.5, 0, 1.8, 1.2], [2, 4, 0.5, 1.5, 1.2], [-1.8, 5, -0.8, 1.6, 1.4], [0.5, 3.8, 1.8, 1.6, 1]]) b.box('leaf', w * s, h * s, w * s, x + dx * s, dy * s, z + dz * s);
}

// Huruf voxel 3x5 untuk papan nama dan nomor.
const FONT = { R: '110101110101101', I: '111010010010111', V: '101101101101010', E: '111100110100111', M: '1000111011101011000110001', S: '011100010001110', T: '111010010010010', H: '101101111101101', O: '111101101101111', L: '100100100100111', 0: '111101101101111', 1: '010110010010111', 3: '111001111001111', 4: '101101111001001', 7: '111001001010010' };
export function createVoxelText(b, text, x, y, z, cell, material) {
  const glyphs = [...text].map((ch) => FONT[ch] ?? '');
  const widths = glyphs.map((g) => g.length / 5 || 3);
  let col = 0;
  const left = x - (widths.reduce((a, w) => a + w + 1, -1)) * cell / 2;
  glyphs.forEach((g, i) => {
    const w = widths[i];
    [...g].forEach((bit, k) => { if (bit === '1') b.box(material, cell, cell, cell, left + (col + (k % w) + 0.5) * cell, y + (2 - Math.floor(k / w)) * cell, z); });
    col += w + 1;
  });
}

/** Pintu yang bisa dibuka. kind: 'swing' (engsel kiri) atau 'slide' (lift). */
export class Door {
  constructor() { this.value = 0; this.target = 0; this.apply = () => {}; this.dir = 1; }
  toggle() { this.target = this.target ? 0 : 1; }
  update(dt) { this.value = THREE.MathUtils.damp(this.value, this.target, 3, dt); this.apply(this.value); }
}
export function createSwingDoor(parent, x, y, z, { w = 1.8, h = 3, material = 'wood', label, labelColor, passable = false } = {}) {
  const pivot = new THREE.Group();
  pivot.position.set(x - w / 2, y, z);
  const b = new Builder();
  b.box(material, w, h, 0.14, w / 2, h / 2, 0);
  for (const ly of [h * 0.27, h * 0.7]) b.box(material, w * 0.66, h * 0.3, 0.1, w / 2, ly, 0.08);
  if (label) createVoxelText(b, label, w / 2, h * 0.66, 0.18, 0.1, labelColor ?? 'gold');
  const handle = box(0.14, 0.14, 0.16, mat('gold'), w * 0.84, h * 0.46, 0.14); // terpisah agar bisa diputar
  const frame = new THREE.Object3D(); // acuan ambang pintu (tidak ikut berayun)
  frame.position.set(x, y, z);
  pivot.add(b.build(), handle);
  parent.add(pivot, frame);
  const door = new Door();
  Object.assign(door, { pivot, handle, frame: { pivot: frame }, width: w, height: h, passable });
  door.apply = (v) => { pivot.rotation.y = -v * 1.7 * door.dir; };
  return door;
}

export function createTrolley(b, x, z) {
  b.box('gold', 2.0, 0.12, 1.1, x, 0.45, z).box('carpet', 1.8, 0.06, 0.95, x, 0.54, z);
  for (const s of [-0.92, 0.92]) b.box('gold', 0.1, 2.0, 0.1, x + s, 1.5, z - 0.45).box('gold', 0.1, 2.0, 0.1, x + s, 1.5, z + 0.45).box('gold', 0.1, 0.1, 1.0, x + s, 2.5, z);
  b.box('gold', 1.94, 0.1, 0.1, x, 2.5, z);
  for (const i of [-0.8, 0.8]) for (const k of [-0.4, 0.4]) b.box('black', 0.24, 0.34, 0.24, x + i, 0.2, z + k);
  b.box('fabric', 0.8, 0.6, 0.8, x - 0.35, 0.87, z).box('fabricBrown', 0.7, 0.9, 0.7, x + 0.45, 1.02, z).box('fabric', 0.55, 0.4, 0.6, x - 0.35, 1.37, z);
}
export function createAccessCard(b, x, y, z) {
  b.box('white', 0.42, 0.04, 0.6, x, y, z).box('carpet', 0.42, 0.05, 0.12, x, y, z - 0.18).box('black', 0.26, 0.05, 0.05, x, y, z + 0.06).box('black', 0.18, 0.05, 0.05, x - 0.04, y, z + 0.17);
}
export function createHotelBook(b, x, y, z) {
  b.box('fabricBrown', 0.7, 0.18, 0.9, x, y + 0.09, z).box('linen', 0.64, 0.12, 0.84, x + 0.05, y + 0.09, z);
  b.box('fabricBrown', 0.7, 0.03, 0.9, x, y + 0.19, z);
  createVoxelText(b, '307', x, y + 0.21, z, 0.045, 'gold');
}
export function createBackpack(b, x, y, z) {
  b.box('rust', 0.8, 0.9, 0.42, x, y + 0.45, z).box('wood', 0.62, 0.34, 0.14, x, y + 0.3, z + 0.27);
  for (const s of [-0.2, 0.2]) b.box('gold', 0.08, 0.32, 0.05, x + s, y + 0.66, z + 0.24);
}
export function createFlashlight(b, x, y, z) {
  b.box('metal', 0.7, 0.24, 0.24, x, y + 0.17, z).box('metal', 0.22, 0.34, 0.34, x + 0.45, y + 0.17, z).box('lamp', 0.04, 0.26, 0.26, x + 0.57, y + 0.17, z);
}
export function createNotebook(b, x, y, z) {
  b.box('fabric', 0.7, 0.14, 0.9, x, y + 0.07, z).box('linen', 0.62, 0.08, 0.82, x + 0.05, y + 0.07, z);
  for (let i = -3; i <= 3; i++) b.box('metal', 0.14, 0.18, 0.05, x - 0.36, y + 0.07, z + i * 0.12);
  b.box('metal', 0.08, 0.08, 0.8, x + 0.55, y + 0.05, z);
}
