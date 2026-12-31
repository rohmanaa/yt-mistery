// Pintu lingkungan EP02 yang memakai kontrak Door yang sama dengan Interaction.js (value, target, apply, frame, handle, dll).
// Pivot dan engsel tetap dari house.js; modul ini tidak membuat geometri baru yang terlihat.
import * as THREE from 'three';
import { Door } from '../../../../components/environment/builders.js';

/** Sudut buka default (rad). Sama dengan sudut buka swing di EP01 agar perilaku konsisten. */
export const DEFAULT_OPEN_ANGLE = 1.45;

/**
 * Bungkus pivot pintu (engsel di tepi kiri daun) menjadi objek Door.
 * pivot: grup dengan origin di engsel; frameObj: acuan ambang pintu (tidak ikut berayun);
 * handleLocal: posisi gagang di ruang lokal pivot; onEvent: hook suara/efek, dipanggil saat pintu mulai bergerak dan saat berhenti.
 */
export function wrapDoor(pivot, { width, height, frameObj, handleLocal, openAngle = DEFAULT_OPEN_ANGLE, dir = 1, passable = true, id = 'pintu', onEvent = () => {} }) {
  if (!pivot?.isObject3D) throw new Error('wrapDoor: pivot tidak valid');
  if (!(openAngle > 0 && openAngle < Math.PI)) throw new Error('wrapDoor: sudut buka harus 0..π');
  const door = new Door();
  // gagang tak terlihat, hanya sebagai titik interaksi (tidak mengubah visual)
  const handle = new THREE.Object3D();
  handle.name = `${id}:gagang`;
  handle.position.copy(handleLocal);
  pivot.add(handle);
  Object.assign(door, {
    id, pivot, handle, frame: { pivot: frameObj }, width, height, passable, dir, openAngle,
    moving: false,
  });
  door.apply = (v) => { pivot.rotation.y = -v * openAngle * door.dir + 0; }; // + 0 menghindari -0
  const emit = (type) => onEvent({ id, type, value: door.value, target: door.target });
  door.open = () => { if (door.target !== 1) { door.target = 1; emit('mulai-buka'); } };
  door.close = () => { if (door.target !== 0) { door.target = 0; emit('mulai-tutup'); } };
  door.toggle = () => (door.target ? door.close() : door.open());
  door.update = (dt) => {
    if (door.value === door.target) { door.moving = false; return; }
    door.moving = true;
    door.value = THREE.MathUtils.damp(door.value, door.target, 3, dt);
    if (Math.abs(door.value - door.target) < 1e-3) door.value = door.target;
    door.apply(door.value);
    if (door.value === door.target) { door.moving = false; emit(door.target ? 'terbuka' : 'tertutup'); }
  };
  /** Status untuk collision dan interaksi: pintu dianggap menghalangi sampai terbuka penuh. */
  door.state = () => ({ id, value: door.value, target: door.target, blocks: door.value < 0.5, moving: door.moving, angle: door.value * openAngle * door.dir * -1 });
  door.apply(0);
  /** Lepas gagang tak terlihat dari pivot dan kembalikan pintu ke posisi tertutup. */
  door.dispose = () => { pivot.remove(handle); handle.geometry?.dispose?.(); door.apply(0); door.value = door.target = 0; };
  return door;
}
