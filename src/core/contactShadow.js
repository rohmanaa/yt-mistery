// Bayangan kontak: bercak lunak di bawah kaki tokoh, supaya tidak tampak melayang di ruang tanpa bayangan lampu.
import * as THREE from 'three';

let geometry, material;

/** scale = skala objek tokoh; ukuran bercak tetap dalam satuan dunia. */
export function createContactShadow(scale = 1) {
  if (!material) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d'), fade = g.createRadialGradient?.(32, 32, 4, 32, 32, 32); // kanvas tiruan di tes tidak punya gradien
    if (fade) {
      fade.addColorStop(0, 'rgba(0,0,0,0.62)'); fade.addColorStop(0.55, 'rgba(0,0,0,0.34)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = fade; g.fillRect(0, 0, 64, 64);
    }
    material = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    geometry = new THREE.PlaneGeometry(1.5, 1.3).rotateX(-Math.PI / 2);
  }
  const blob = new THREE.Mesh(geometry, material);
  blob.name = 'bayangan-kontak';
  blob.scale.setScalar(1 / scale);
  blob.position.y = 0.075 / scale; // sedikit di atas karpet
  blob.raycast = () => {}; // tidak ikut uji pandang kamera
  return blob;
}
