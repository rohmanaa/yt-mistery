// Pintu ganda yang benar-benar berayun: tiap daun punya engsel di tepi luarnya.
import { Builder } from '../../../core/AssetManager.js';
import { createVoxelDoor } from '../../../components/environment/builders.js';

/** y/z: posisi daun tertutup · ry: arah muka pintu · swing: sudut buka (negatif = ke arah belakang muka luar, yaitu masuk ke gedung). */
export function createSwingDoors({ y, z, w, h, ry = 0, swing = -1.45 }) {
  const leaves = [-1, 1].map((side) => {
    const b = new Builder();
    createVoxelDoor(b, -side * w / 2, 0, 0, { w, h });
    b.box('gold', 0.14, 0.7, 0.14, -side * (w - 0.3), h * 0.34, 0.24); // gagang di dekat celah tengah
    const leaf = b.build();
    leaf.position.set(side * w * Math.cos(ry), y, z);
    return { leaf, side: side * (Math.cos(ry) > 0 ? 1 : -1), hinge: leaf };
  });
  let open = 0, target = 0;
  const pose = () => { const k = open * open * (3 - 2 * open); for (const l of leaves) l.leaf.rotation.y = ry + l.side * swing * k; };
  pose();
  return {
    meshes: leaves.map((l) => l.leaf),
    open: () => { target = 1; },
    close: () => { target = 0; },
    get amount() { return open; },
    update(dt) { if (open === target) return; open = target > open ? Math.min(target, open + dt / 1.4) : Math.max(target, open - dt / 1.4); pose(); },
  };
}
