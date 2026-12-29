// Pantulan lantai dalam yang dipoles: cermin tipis tembus pandang di atas ubin (karpet lebih tinggi, jadi tidak ikut).
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const shader = {
  name: 'PantulanLantai',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, strength: { value: 0.16 } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv;
    void main() { vUv = textureMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float strength; varying vec4 vUv;
    void main() {
      gl_FragColor = vec4(texture2DProj(tDiffuse, vUv).rgb, strength);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function floorReflection(w, d, y = 0.006) {
  const mirror = new Reflector(new THREE.PlaneGeometry(w, d), { textureWidth: 640, textureHeight: 360, shader });
  mirror.material.transparent = true;
  mirror.material.depthWrite = false;
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = y;
  mirror.name = 'pantulan-lantai';
  return mirror;
}
