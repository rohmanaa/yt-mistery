// Tirai jendela belakang: setiap panel meluncur di rel (sumbu x) menjauhi bukaan jendela.
// Tidak memakai pivot; posisi dihitung dari nilai 0 (tertutup) .. 1 (terbuka penuh).
import * as THREE from 'three';
import { HOUSE } from '../layout.js';

/** Lebar satu panel (sesuai addCurtain di house.js: 5 bilah bw.w/10). */
export const panelWidth = (bw) => 5 * (bw.w / 10 + 0.01);

/** Jarak pusat panel dari pusat jendela saat tertutup dan saat terbuka penuh. */
export function curtainDistances(bw = HOUSE.backWindow) {
  const closed = bw.w / 4 + 0.03;
  const open = bw.w / 2 + 0.5 + panelWidth(bw) / 2; // tepi dalam panel berada 0,5 m di luar tepi jendela
  return { closed, open };
}

/**
 * panels: hasil addCurtain (urutan [-1, +1]). Mengembalikan objek dengan value/target/update/apply/state.
 * Tidak memotong geometri: panel hanya bergeser sepanjang rel di bidang z yang sama.
 */
export function wrapCurtain(panel, s, bw = HOUSE.backWindow, { id = 'tirai' } = {}) {
  const { closed, open } = curtainDistances(bw);
  const c = { id, value: 0, target: 0, moving: false };
  c.apply = (v) => { panel.position.x = bw.x + s * (closed + v * (open - closed)); };
  c.open = () => { c.target = 1; };
  c.close = () => { c.target = 0; };
  c.toggle = () => (c.target ? c.close() : c.open());
  c.update = (dt) => {
    if (c.value === c.target) { c.moving = false; return; }
    c.moving = true;
    c.value = THREE.MathUtils.damp(c.value, c.target, 4, dt);
    if (Math.abs(c.value - c.target) < 1e-3) c.value = c.target;
    c.apply(c.value);
  };
  c.state = () => ({ id, value: c.value, target: c.target, moving: c.moving });
  c.apply(0);
  return c;
}

/**
 * Daftarkan tirai ke registry. panels: hasil addCurtain (urutan [-1, +1]).
 * Titik berdiri di dalam rumah, menghadap jendela (yaw π). Tirai tidak dibuat di sini: panggil addCurtain sendiri (opt-in).
 */
export function registerCurtains(registry, panels, bw = HOUSE.backWindow, { d = HOUSE.d } = {}) {
  const sides = [-1, 1];
  return panels.map((panel, i) => {
    const s = sides[i];
    const id = s < 0 ? 'ari.tirai-kiri' : 'ari.tirai-kanan';
    const curtain = wrapCurtain(panel, s, bw, { id });
    const stand = new THREE.Vector3(bw.x + s * (curtainDistances(bw).closed), 0, -d + 1.2);
    registry.register({ id, type: 'curtain', position: [stand.x, 1.2, stand.z], yaw: Math.PI, reach: 1.6, requiredYaw: Math.PI, tolerance: Math.PI / 2.5, animHook: 'curtain.slide', collision: 'none' });
    curtain.standPos = stand;
    return curtain;
  });
}
