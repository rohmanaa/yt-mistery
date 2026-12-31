// Detail permukaan dan lampu tepi untuk Episode 02. Opt-in: hanya karakter yang di-dress() yang berubah,
// sehingga tampilan Episode 01 tetap. Warna desain tidak diubah; yang divariasikan hanya kekasaran,
// relief halus, dan ±7% terang-gelap dengan rata-rata tetap.
import * as THREE from 'three';

const rim = { color: { value: new THREE.Color(0, 0, 0) }, dir: { value: new THREE.Vector3(0, 1, 0) } };

/** roughness dasar, kerapatan pola (per satuan sendi), relief, pola. */
export const SURFACES = {
  hair: { roughness: 0.58, scale: [11, 2.5, 11], bump: 0.25, pattern: 0 },   // helai memanjang, sedikit berkilau
  shirt: { roughness: 0.9, scale: [16, 16, 16], bump: 0.35, pattern: 0 }, // tenunan
  jacket: { roughness: 0.8, scale: [9, 9, 9], bump: 0.45, pattern: 0 },
  pants: { roughness: 0.93, scale: [20, 20, 20], bump: 0.35, pattern: 1 }, // serat miring (twill)
  shoe: { roughness: 0.45, scale: [8, 8, 8], bump: 0.25, pattern: 0 },
  sole: { roughness: 0.82, scale: [12, 12, 12], bump: 0.5, pattern: 0 },
};

const PARTS = { hair: 'hair', hairAlt: 'hair', top: 'jacket', inner: 'shirt', pants: 'pants', shoe: 'shoe', sole: 'sole' };

/** Warna desain -> jenis permukaan. Warna yang sama untuk dua bagian memakai yang pertama. */
export function surfaceMap(design) {
  const map = new Map();
  for (const [key, kind] of Object.entries(PARTS)) if (design[key] !== undefined && !map.has(design[key])) map.set(design[key], kind);
  return map;
}

const head = `
varying vec3 vSurf;
float sHash(vec3 p) { p = fract(p * 0.3183 + vec3(0.1, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float sNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(sHash(i), sHash(i + vec3(1,0,0)), f.x), mix(sHash(i + vec3(0,1,0)), sHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(sHash(i + vec3(0,0,1)), sHash(i + vec3(1,0,1)), f.x), mix(sHash(i + vec3(0,1,1)), sHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

function detail(material, kind) {
  const s = SURFACES[kind];
  material.roughness = s.roughness;
  material.userData.surface = kind;
  material.userData.owned = true;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.sScale = { value: new THREE.Vector3(...s.scale) };
    shader.uniforms.rimColor = rim.color; shader.uniforms.rimDir = rim.dir;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSurf;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf = position;');
    // pola diredam saat lebih halus dari piksel, supaya tidak berkerlip pada tokoh yang jauh
    const pattern = s.pattern === 1
      ? 'mix(sNoise(q), 0.5 + 0.5 * sin((q.x + q.y + q.z) * 3.0), 0.4)'
      : 'sNoise(q)';
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec3 sScale, rimColor, rimDir;${head}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 q = vSurf * sScale;
  float fade = 1.0 - smoothstep(0.4, 1.2, length(fwidth(q)));
  float grain = (${pattern} - 0.5) * fade;
  diffuseColor.rgb *= 1.0 + 0.14 * grain;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + 0.22 * grain, 0.2, 1.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
  float det = dot(dpx, r1);
  vec3 grad = sign(det) * (dFdx(grain) * r1 + dFdy(grain) * r2);
  normal = normalize(abs(det) * normal - ${s.bump.toFixed(2)} * 0.012 * grad);`)
      .replace('#include <opaque_fragment>', `
  vec3 rimL = normalize((viewMatrix * vec4(rimDir, 0.0)).xyz);
  float facing = max(dot(normal, rimL), 0.0);
  float graze = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
  // bagian albedo menjaga warna; sisa kecil yang tetap memisahkan rambut dan celana hitam dari latar
  outgoingLight += rimColor * facing * (0.35 + 0.65 * graze) * (diffuseColor.rgb + 0.06);
#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `surface-${kind}`;
  return material;
}

/** Ganti material bersama karakter ini dengan salinan berdetail. Aman dipanggil dua kali. */
export function dress(character) {
  const map = surfaceMap(character.def.design), own = new Map();
  // di kaki, warna sepatu menang: sepatu bisa sewarna dengan jaket (Ari)
  const feet = new Set([character.rig.LeftFoot, character.rig.RightFoot]);
  const shoes = surfaceMap({ shoe: character.def.design.shoe, sole: character.def.design.sole });
  const onFoot = (o) => { for (let p = o.parent; p; p = p.parent) if (feet.has(p)) return true; return false; };
  let count = 0;
  character.object.traverse((o) => {
    const m = o.material;
    if (!o.isMesh || !m?.isMeshStandardMaterial || m.userData.surface || m.emissive.getHex() !== 0) return;
    const color = m.color.getHex(), kind = (onFoot(o) && shoes.get(color)) || map.get(color);
    if (!kind) return;
    const key = `${m.uuid}/${kind}`;
    if (!own.has(key)) { own.set(key, detail(m.clone(), kind)); count++; }
    o.material = own.get(key);
  });
  return count;
}

/**
 * Cahaya belakang khusus karakter (light linking): arah datangnya seperti bulan atau jendela di belakang
 * tokoh. Hanya bidang yang menghadap sumbernya yang kena; lantai dan set tidak ikut menjadi terang.
 * Satu pengaturan untuk semua karakter yang di-dress(); intensity 0 mematikannya.
 * `from` arah dunia: atur per shot agar tetap di belakang tokoh menurut kamera (lihat rimFor).
 */
export function setRim({ color = 0x8fb2ff, intensity = 0, from = [-3, 2.5, -2.5] } = {}) {
  rim.color.value.set(color).multiplyScalar(intensity);
  rim.dir.value.set(...from).normalize();
}

/** Arah cahaya belakang untuk kamera yang mengelilingi tokoh dengan sudut `yaw` (0 = dari depan, +z). */
export function rimFor(yaw, [x, y, z] = [-3, 2.5, -2]) {
  return [x * Math.cos(yaw) + z * Math.sin(yaw), y, -x * Math.sin(yaw) + z * Math.cos(yaw)];
}
