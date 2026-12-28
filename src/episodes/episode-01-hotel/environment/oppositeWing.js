// Sayap hotel di seberang atap (EV-09): empat deret jendela. Jendela menyala satu per satu, tiap yang
// menyala berisi sosok yang sama dengan EV-01; jendela terakhir merah. Waktunya mengikuti waktu cerita.
import * as THREE from 'three';
import { Builder, box } from '../../../core/AssetManager.js';
import { createSilhouette } from '../entities/silhouette.js';

export const WING_Z = -30;
/** [kolom, baris] menurut urutan menyala; yang terakhir berlampu merah. */
export const LIT = [[2, 1], [6, 2], [0, 2], [5, 0], [7, 3], [1, 3], [3, 2], [4, 1]];
export const STEP = 0.75; // detik antar jendela

const owned = (color) => { const m = new THREE.MeshBasicMaterial({ color, fog: false }); m.userData.owned = true; return m; };
const at = (col, row) => [(col - 3.5) * 3.6 + 1, -1.6 + row * 3];

export function createOppositeWing(parent) {
  const b = new Builder();
  b.box('stoneDark', 33, 27, 3, 1, -2, WING_Z - 1.6).box('trim', 33.6, 0.5, 3.6, 1, 11.6, WING_Z - 1.6);
  for (let row = 0; row < 4; row++) for (let col = 0; col < 8; col++) {
    const [x, y] = at(col, row);
    b.box('glass', 1.7, 2, 0.1, x, y, WING_Z).box('trim', 2.1, 0.18, 0.4, x, y - 1.1, WING_Z + 0.1).box('woodDark', 2, 0.14, 0.2, x, y + 1.05, WING_Z + 0.05);
  }
  parent.add(b.build());
  const rooms = LIT.map(([col, row], i) => {
    const [x, y] = at(col, row), room = new THREE.Group();
    room.name = 'kamar-seberang';
    const pane = box(1.66, 1.96, 0.04, owned(i === LIT.length - 1 ? 0x8a1a14 : 0x9a6a2c), x, y, WING_Z + 0.09);
    pane.castShadow = false;
    const figure = createSilhouette({ scale: 0.72, bust: true });
    figure.position.set(x, y - 0.98, WING_Z + 0.3);
    figure.visible = true;
    room.add(pane, figure);
    room.visible = false;
    parent.add(room);
    return room;
  });
  let t = -1; // belum dinyalakan
  return {
    rooms,
    light: () => { t = 0; rooms[0].visible = true; },
    tick(dt) {
      if (t < 0) return;
      t += dt;
      rooms.forEach((r, i) => { r.visible = t >= i * STEP - 1e-6; });
    },
  };
}
