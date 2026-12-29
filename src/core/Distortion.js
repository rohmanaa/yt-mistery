// Pass layar: riak sangat tipis dan sedikit pudar di sekitar titik anomali. Nonaktif saat kekuatan 0.
import { Vector2, Vector3 } from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export function createDistortionPass() {
  const pass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, center: { value: new Vector2(0.5, 0.5) }, amount: { value: 0 }, time: { value: 0 }, vignette: { value: 0 }, grain: { value: 0 }, grainTime: { value: 0 }, tint: { value: new Vector3(1, 1, 1) }, saturation: { value: 1 }, contrast: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform vec2 center; uniform float amount, time, vignette, grain, grainTime, saturation, contrast; uniform vec3 tint; varying vec2 vUv;
      void main() {
        float near = 1.0 - smoothstep(0.05, 0.45, distance(vUv, center));
        vec2 wave = vec2(sin(vUv.y * 46.0 + time * 2.1), cos(vUv.x * 38.0 + time * 1.7)) * 0.0038 * amount * near;
        vec4 c = texture2D(tDiffuse, vUv + wave);
        float grey = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        c.rgb = mix(c.rgb, vec3(grey), 0.28 * amount * near);
        c.rgb *= 1.0 - 0.22 * amount * smoothstep(0.35, 0.8, distance(vUv, vec2(0.5)));
        // grade per adegan, di ruang linear sebelum tone mapping; pivot kontras di abu tengah
        c.rgb *= tint;
        c.rgb = mix(vec3(dot(c.rgb, vec3(0.2126, 0.7152, 0.0722))), c.rgb, saturation);
        c.rgb = 0.18 * pow(max(c.rgb, 0.0) / 0.18, vec3(contrast));
        c.rgb *= 1.0 - vignette * smoothstep(0.3, 0.75, distance(vUv, vec2(0.5)));
        float n = fract(sin(dot(vUv * vec2(1920.0, 1080.0) + grainTime, vec2(12.9898, 78.233))) * 43758.5453);
        c.rgb *= 1.0 + (n - 0.5) * grain * 2.0;
        gl_FragColor = c;
      }`,
  });
  pass.enabled = false;
  const v = new Vector3();
  const u = pass.uniforms;
  const neutral = () => u.saturation.value === 1 && u.contrast.value === 1 && u.tint.value.x === 1 && u.tint.value.y === 1 && u.tint.value.z === 1;
  const graded = () => u.vignette.value > 0 || u.grain.value > 0 || !neutral();
  /** Grade milik adegan (look.grade = { tint, saturation, contrast }). */
  pass.look = ({ tint = [1, 1, 1], saturation = 1, contrast = 1 } = {}) => {
    u.tint.value.set(...tint); u.saturation.value = saturation; u.contrast.value = contrast;
    pass.enabled = u.amount.value > 0.01 || graded();
  };
  /** Grade sinematik: vignette dan grain; grainTime dari waktu event supaya bisa diulang persis. */
  pass.grade = (key, value, time = 0) => {
    u[key].value = value;
    u.grainTime.value = Math.floor(time * 24) % 97;
    pass.enabled = u.amount.value > 0.01 || graded();
  };
  pass.set = (camera, strength, point, time = 0) => {
    u.amount.value = strength > 0.01 ? strength : 0;
    pass.enabled = strength > 0.01 || graded();
    if (!(strength > 0.01)) return;
    v.copy(point).project(camera);
    // sumber di belakang kamera: jangan memproyeksikan riak ke sisi yang salah
    pass.uniforms.center.value.set(v.z < 1 ? (v.x + 1) / 2 : -1, v.z < 1 ? (v.y + 1) / 2 : -1);
    pass.uniforms.amount.value = strength;
    pass.uniforms.time.value = time;
  };
  return pass;
}
