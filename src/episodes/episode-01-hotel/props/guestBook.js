import * as THREE from 'three';
import { textSign } from '../../../core/AssetManager.js';

/** Buku tamu fisik: punggung, tebal halaman, sampul berengsel, lembar yang dibalik. Pembaca menghadap +x. */
export function createGuestBook() {
  const group = new THREE.Group();
  const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
  const leather = mat(0x4a2a1c), paper = mat(0xe8dcc0);
  const box = (parent, m, sx, sy, sz, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const write = (parent, lines, y, z) => {
    const t = textSign(lines, 0.47, 0.44, { glow: false, bg: '#e8dcc0', color: '#2b1a10' });
    t.material[4].color.setScalar(0.6); // kertas tidak boleh silau sampai tulisannya hilang
    t.scale.z = 0.1; // textSign tebalnya 0,12: tanpa ini halaman menembus sampul dan terlihat melayang
    t.rotation.order = 'YXZ'; t.rotation.set(-Math.PI / 2, -Math.PI / 2, 0); t.position.set(0, y, z); parent.add(t);
  };
  box(group, leather, 0.66, 0.03, 0.5, 0, 0.015, 0.25);
  box(group, paper, 0.62, 0.08, 0.47, 0, 0.07, 0.25);
  box(group, leather, 0.68, 0.12, 0.05, 0, 0.06, -0.01); // punggung
  write(group, ['12 Maret  ---', '', '13 Maret', 'ARI & LINA'], 0.106, 0.25);
  const cover = new THREE.Group(); cover.position.y = 0.125; group.add(cover);
  box(cover, leather, 0.66, 0.025, 0.5, 0, 0, 0.25);
  write(cover, ['BUKU TAMU', '', 'KAMAR 307'], 0.009, 0.25); // judul di sampul
  const inside = new THREE.Group(); inside.rotation.x = Math.PI; inside.position.set(0, -0.015, 0.25); cover.add(inside);
  write(inside, ['BUKU TAMU 307', 'Hari ini: 12 Maret', '', '11 Maret  ---'], 0, 0);
  const leaf = new THREE.Group(); leaf.position.y = 0.118; leaf.visible = false; group.add(leaf);
  box(leaf, paper, 0.6, 0.006, 0.45, 0, 0, 0.24);
  let open = 0, goal = 0, flip = 1;
  return {
    group,
    open: () => { goal = 1; },
    flip: () => { flip = 0; },
    update(dt) {
      open += Math.sign(goal - open) * Math.min(Math.abs(goal - open), dt / 0.9);
      cover.rotation.x = -Math.PI * open;
      cover.position.y = 0.125 - 0.11 * open; // sampul rebah di meja
      if (flip < 1) flip = Math.min(1, flip + dt / 0.55);
      leaf.visible = flip < 1; leaf.rotation.x = -Math.PI * flip;
    },
  };
}
