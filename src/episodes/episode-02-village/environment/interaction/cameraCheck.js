// Validasi kamera untuk bidikan showcase: apakah garis pandang dari kamera ke target terhalang geometri,
// dan apakah kamera berada di dalam batas yang ditetapkan. Dipakai di tes dan showcase; tidak mengubah adegan.
import * as THREE from 'three';

/**
 * Raycast dari `from` ke `target` terhadap semua mesh di bawah `root`.
 * Mengabaikan tabrakan di dalam `ignoreRadius` meter dari target (misal permukaan jendela yang dituju).
 * Mengembalikan { occluded, hit: { distance, name } | null, distance }.
 */
export function lineOfSight(root, from, target, { ignoreRadius = 0.4 } = {}) {
  root.updateWorldMatrix(true, true);
  const dir = new THREE.Vector3().subVectors(target, from);
  const dist = dir.length();
  const ray = new THREE.Raycaster(from.clone(), dir.clone().normalize(), 0, dist);
  const hits = ray.intersectObject(root, true).filter((h) => h.distance < dist - ignoreRadius);
  const first = hits[0] ?? null;
  return { occluded: !!first, distance: dist, hit: first ? { distance: first.distance, name: first.object.name || first.object.type } : null };
}

/** Kamera di dalam kotak tertentu (mis. denah rumah) dengan toleransi margin. */
export function insideBox(p, box, margin = 0) {
  return p.x >= box.min.x + margin && p.x <= box.max.x - margin && p.y >= box.min.y + margin && p.y <= box.max.y - margin && p.z >= box.min.z + margin && p.z <= box.max.z - margin;
}
