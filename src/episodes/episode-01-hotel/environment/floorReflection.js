// Pantulan dalam ruangan: cermin tipis tembus pandang di atas permukaan yang dipoles (ubin) dan kaca jendela.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const shader = (strength) => ({
  name: 'PantulanTipis',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, strength: { value: strength } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv;
    void main() { vUv = textureMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float strength; varying vec4 vUv;
    void main() {
      gl_FragColor = vec4(texture2DProj(tDiffuse, vUv).rgb, strength);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});

let rendering = false;

function thinMirror(geometry, strength) {
  const mirror = new Reflector(geometry, { textureWidth: 640, textureHeight: 360, shader: shader(strength) });
  mirror.material.transparent = true;
  mirror.material.depthWrite = false;
  // cermin di dalam pantulan cermin lain tidak merender ulang adegan (biayanya berlipat)
  const render = mirror.onBeforeRender;
  mirror.onBeforeRender = (...args) => {
    if (rendering) return;
    rendering = true;
    render(...args);
    rendering = false;
  };
  return mirror;
}

/** Ubin yang dipoles. Karpet lebih tinggi dari cermin, jadi tidak ikut memantul. */
export function floorReflection(w, d, y = 0.006) {
  const mirror = thinMirror(new THREE.PlaneGeometry(w, d), 0.16);
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = y;
  mirror.name = 'pantulan-lantai';
  return mirror;
}

/** Kaca jendela sebidang (satu dinding) berbagi satu cermin. panes: [{ x, y, w, h }] dalam koordinat dinding; at + ry = bidang dindingnya. */
export function glassReflection(at, ry, panes, strength = 0.14) {
  const positions = [], index = [];
  panes.forEach(({ x, y, w, h }, i) => {
    positions.push(x - w / 2, y - h / 2, 0, x + w / 2, y - h / 2, 0, x + w / 2, y + h / 2, 0, x - w / 2, y + h / 2, 0);
    index.push(...[0, 1, 2, 0, 2, 3].map((k) => k + i * 4));
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  const mirror = thinMirror(geometry, strength);
  mirror.position.set(...at);
  mirror.rotation.y = ry;
  mirror.name = 'pantulan-kaca';
  return mirror;
}
