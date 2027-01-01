// Pendaftaran pintu rumah Ari ke registry interaksi. Hanya pintu depan yang punya engsel (pintu bawah tanah
// belum punya pivot di house.js dan belum didaftarkan).
import * as THREE from 'three';
import { wrapDoor } from './doors.js';
import { HOUSE } from '../layout.js';

/**
 * house: hasil buildHouseShell (memiliki doors.front = pivot pintu depan).
 * Mengembalikan { door, interior, exterior } dan mendaftarkan 'ari.pintu-depan' ke registry.
 * Titik interior di dalam rumah (z < 0), titik exterior di jalan (z > 0), karena pintu menghadap +z.
 */
/** Grup akar rumah (induk pintu depan). buildHouseShell tidak mengembalikan grup sendiri. */
export function houseRoot(house) { return house.doors.front.parent; }

/** Jarak langkah berdiri dari gagang (m), di sisi luar dan dalam pintu. */
export const STAND_DIST = 0.6;
/** Pergeseran titik berdiri dari pusat pintu (m). Harus dalam jangkauan gagang (1,6 m) dan jauh dari kusen. */
export const STAND_X = 0.25;

export function registerHouseDoors(registry, house, { onEvent = () => {}, openAngle } = {}) {
  const pivot = house.doors.front;
  const w = HOUSE.door.w, h = HOUSE.door.h;
  const frame = new THREE.Object3D();
  frame.name = 'ari.pintu-depan:ambang';
  frame.position.set(HOUSE.door.x, 0, 0);
  pivot.parent.add(frame);
  const door = wrapDoor(pivot, {
    id: 'ari.pintu-depan', width: w, height: h, frameObj: frame,
    // pivot house.js berada di tengah tinggi daun (y = h/2), jadi gagang di 46% tinggi dari lantai = h*0.46 - h/2
    handleLocal: new THREE.Vector3(w * 0.84, h * 0.46 - h / 2, 0.14),
    openAngle, passable: true, onEvent,
  });
  // yaw karakter yang menghadap pintu dari luar (menghadap -z) dan dari dalam (menghadap +z)
  // jangkauan diukur dari posisi tangan (gagang), bukan dari lantai: 1,6 cukup untuk bahu dan lengan
  registry.register({ id: 'ari.pintu-depan', type: 'door', position: door.handle, yaw: Math.PI, reach: 1.6, requiredYaw: Math.PI, tolerance: Math.PI / 2.5, animHook: 'door.open', collision: 'door' });
  // titik berdiri di lantai, tepat di depan gagang; normal pintu menunjuk ke luar (+z pada rumah ini)
  frame.updateWorldMatrix(true, false);
  const handleWorld = door.handle.getWorldPosition(new THREE.Vector3());
  const normal = new THREE.Vector3(0, 0, 1).applyMatrix4(new THREE.Matrix4().extractRotation(frame.matrixWorld));
  // titik berdiri digeser ke tengah bukaan (x = 0,25 dari pusat pintu): gagang di x ≈ 0,61 terlalu dekat kusen (0,9)
  // dan berada di dalam dilatasi dinding karakter (radius 0,3), sehingga karakter tidak bisa berjalan dari titik itu
  const stand = (sign) => new THREE.Vector3(HOUSE.door.x + STAND_X, 0, handleWorld.z).addScaledVector(normal, sign * STAND_DIST);
  return { door, exterior: stand(1), interior: stand(-1) };
}
