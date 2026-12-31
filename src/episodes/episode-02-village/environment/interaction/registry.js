// Registry titik interaksi lingkungan: ID stabil, posisi dunia, orientasi, jarak jangkau, dan hook animasi.
// Dipakai on-demand (saat karakter meminta), bukan dipindai setiap frame.
import * as THREE from 'three';

export const TYPES = new Set(['door', 'window', 'curtain', 'switch', 'seat', 'table', 'shelf', 'pickup', 'place']);
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class InteractionRegistry {
  constructor() { this.items = new Map(); }

  /**
   * def: { id, type, position:[x,y,z] | object (Object3D), yaw, reach, requiredYaw?, tolerance?, animHook?, collision? }
   * Jika position berupa Object3D, posisi dunia diambil darinya saat sync().
   */
  register(def) {
    if (typeof def?.id !== 'string' || !def.id) throw new Error('registry: id wajib berupa string');
    if (this.items.has(def.id)) throw new Error(`registry: id ganda ${def.id}`);
    if (!TYPES.has(def.type)) throw new Error(`registry: tipe tidak dikenal ${def.type}`);
    if (!(def.reach > 0)) throw new Error(`registry: reach harus > 0 (${def.id})`);
    if (!Number.isFinite(def.yaw)) throw new Error(`registry: yaw harus angka (${def.id})`);
    const source = def.position?.isObject3D ? def.position : null;
    const pos = source ? new THREE.Vector3() : new THREE.Vector3(...def.position);
    if (!source && ![pos.x, pos.y, pos.z].every(Number.isFinite)) throw new Error(`registry: posisi tidak valid (${def.id})`);
    const item = {
      id: def.id, type: def.type, source, position: pos, yaw: def.yaw, reach: def.reach,
      requiredYaw: def.requiredYaw ?? null, tolerance: def.tolerance ?? Math.PI / 3,
      animHook: def.animHook ?? null, collision: def.collision ?? 'none',
    };
    if (source) { source.updateWorldMatrix(true, false); item.position.setFromMatrixPosition(source.matrixWorld); }
    this.items.set(item.id, item);
    return item;
  }

  get(id) { return this.items.get(id) ?? null; }
  list(type = null) { return [...this.items.values()].filter((i) => !type || i.type === type); }

  unregister(id) { return this.items.delete(id); }

  /** Perbarui posisi item yang terikat ke Object3D (dipanggil saat objek dipindah, bukan tiap frame). */
  sync() {
    for (const item of this.items.values()) if (item.source) { item.source.updateWorldMatrix(true, false); item.position.setFromMatrixPosition(item.source.matrixWorld); }
  }

  /** Item terdekat yang masih dalam jangkauan. Mengembalikan { item, distance } atau null. */
  nearest(point, { type = null, maxDistance = Infinity } = {}) {
    let best = null;
    for (const item of this.list(type)) {
      const d = item.position.distanceTo(point);
      if (d <= Math.min(item.reach, maxDistance) && (!best || d < best.distance)) best = { item, distance: d };
    }
    return best;
  }

  /** Apakah karakter di `point` dengan yaw `yaw` boleh memakai item. Alasan: 'ok' | 'jauh' | 'arah'. */
  canUse(id, point, yaw) {
    const item = this.get(id);
    if (!item) return { ok: false, reason: 'tidak-ada' };
    if (item.position.distanceTo(point) > item.reach) return { ok: false, reason: 'jauh' };
    if (item.requiredYaw !== null) {
      const diff = Math.abs(wrap(yaw - item.requiredYaw));
      if (diff > item.tolerance) return { ok: false, reason: 'arah' };
    }
    return { ok: true, reason: 'ok' };
  }

  dispose() { this.items.clear(); }
}
export { TAU };
