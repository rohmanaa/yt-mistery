// Berkas cahaya volumetrik tiruan: kerucut aditif yang memudar ke bawah, di tepi, dan di dekat lensa.
// Murah (tanpa ray marching dan tanpa lampu tambahan); geraknya hanya bergantung pada waktu adegan.
import * as THREE from 'three';

const vertexShader = `
  varying vec2 vUv; varying vec3 vWorld; varying vec3 vNormalW;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;
const fragmentShader = `
  uniform vec3 color; uniform float strength, time;
  varying vec2 vUv; varying vec3 vWorld; varying vec3 vNormalW;
  void main() {
    vec3 view = cameraPosition - vWorld;
    float edge = pow(abs(dot(normalize(vNormalW.xz), normalize(view.xz))), 3.5);
    float fall = smoothstep(0.0, 0.6, vUv.y) * (0.3 + 0.7 * vUv.y) * (1.0 - 0.6 * smoothstep(0.8, 1.0, vUv.y));
    float near = smoothstep(1.0, 4.0, length(view));
    float haze = 0.85 + 0.15 * sin(vWorld.x * 2.3 + time * 0.37) * sin(vWorld.y * 1.7 - time * 0.23) * sin(vWorld.z * 2.9 + time * 0.19);
    float fibre = 0.8 + 0.2 * sin(vUv.x * 75.398 + time * 0.11) * sin(vUv.x * 31.416 - time * 0.07);
    gl_FragColor = vec4(color, strength * edge * fall * near * haze * fibre);
  }`;

/** shafts: [{ at: [x, yAtas, z], height, top, bottom, color, strength }] */
export function createLightShafts(shafts) {
  const group = new THREE.Group();
  group.name = 'berkas-cahaya';
  const list = shafts.map(({ at: [x, y, z], height, top, bottom, color, strength }) => {
    const material = new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(color) }, strength: { value: strength }, time: { value: 0 } },
      vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    });
    material.userData.owned = true;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, 24, 1, true), material);
    mesh.position.set(x, y - height / 2, z);
    group.add(mesh);
    return { material, strength };
  });
  /** level(i): pengali kekuatan, misalnya mengikuti lampu yang berkedip. */
  const update = (t, level = () => 1) => list.forEach(({ material, strength }, i) => {
    material.uniforms.time.value = t;
    material.uniforms.strength.value = strength * level(i);
  });
  return { group, update };
}
