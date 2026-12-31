// Stage 04B: enam kondisi cahaya evaluasi + isian wajah.
// Isian hanya menaikkan wajah yang terlalu gelap sampai "lantai" terang tertentu, sebanding warna aslinya,
// jadi kontras mata/alis/mulut terjaga, desain tidak berubah, dan cahaya terang tidak ikut ditambah.
// Tanpa emissive, tanpa bloom. Arah diambil dari normal ruang-kamera sehingga ikut sudut kamera.
import * as THREE from 'three';

/** sun: [warna, kuat, x,y,z] · hemi: [langit, tanah, kuat] · fill: [warna, tingkat] */
export const RIGS = {
  netral: { label: 'Studio netral', bg: 0x9aa3b0, sun: [0xffffff, 1.6, 4, 8, 5], hemi: [0xffffff, 0x6a6a72, 1.6], fill: [0xffffff, 0.3] },
  hangat: { label: 'Interior hangat', bg: 0x6a5648, sun: [0xffc98a, 1.3, 3, 5, 4], hemi: [0xffe0c0, 0x5a4434, 1.1], fill: [0xffe2c4, 0.3] },
  dingin: { label: 'Malam dingin', bg: 0x2c3850, sun: [0x9fc0ff, 0.9, -3, 7, 4], hemi: [0xc0d4ff, 0x20283a, 0.7], fill: [0xc9d8f4, 0.27] },
  horor: { label: 'Horor gelap', bg: 0x0c0e16, sun: [0xb04a4a, 0.6, 4, 8, 5], hemi: [0x38405a, 0x101218, 0.6], fill: [0xb9c2dc, 0.25] },
  belakang: { label: 'Cahaya belakang', bg: 0x10141f, sun: [0x8fb2ff, 2.2, -1, 4, -6], hemi: [0x39425c, 0x14161e, 0.5], fill: [0xb9c6e6, 0.25] },
  samping: { label: 'Cahaya samping', bg: 0x14141a, sun: [0xffd2a0, 2.0, 7, 3, 0.5], hemi: [0x3a3f52, 0x15161c, 0.45], fill: [0xc6cbdc, 0.25] },
};

const uniforms = { faceColor: { value: new THREE.Color(1, 1, 1) }, faceLevel: { value: 0 } };
export function setFaceFill(color = 0xffffff, level = 0) { uniforms.faceColor.value.set(color); uniforms.faceLevel.value = level; }

/** Pasang isian pada kepala satu karakter (material disalin, badan dan set tidak tersentuh). */
export function faceFill(character) {
  const own = new Map();
  character.rig.Head.traverse((o) => {
    const m = o.material;
    if (!o.isMesh || !m?.isMeshStandardMaterial || m.userData.faceFill) return;
    if (!own.has(m)) {
      // iris milik karakter diubah di tempat (warnanya dikendalikan EyeController)
      const copy = m.userData.owned ? m : m.clone();
      const before = copy.onBeforeCompile, key = m.customProgramCacheKey();
      copy.userData.faceFill = true;
      copy.onBeforeCompile = (shader, renderer) => {
        before.call(copy, shader, renderer);
        Object.assign(shader.uniforms, uniforms);
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform vec3 faceColor; uniform float faceLevel;')
          .replace('#include <opaque_fragment>', `
  {
    vec3 W = vec3(0.2126, 0.7152, 0.0722);
    float lit = dot(outgoingLight, W) / max(dot(diffuseColor.rgb, W), 0.02);
    float front = 0.35 + 0.65 * clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
    outgoingLight += diffuseColor.rgb * faceColor * front * max(0.0, faceLevel - 0.6 * lit);
  }
#include <opaque_fragment>`);
      };
      copy.customProgramCacheKey = () => `facefill-${key}`;
      own.set(m, copy);
    }
    o.material = own.get(m);
  });
}

/** Terapkan satu rig ke { scene, sun, hemi }. */
export function applyRig(name, { scene, sun, hemi }, fill = true) {
  const r = RIGS[name];
  const [c, i, x, y, z] = r.sun;
  sun.color.set(c); sun.intensity = i; sun.userData.offset = [x, y, z];
  hemi.color.set(r.hemi[0]); hemi.groundColor.set(r.hemi[1]); hemi.intensity = r.hemi[2];
  scene.background.set(r.bg);
  setFaceFill(r.fill[0], fill ? r.fill[1] : 0);
}
