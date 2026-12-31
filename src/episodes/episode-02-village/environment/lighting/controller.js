// Satu pengendali cahaya untuk desa EP02. Memakai renderer/scene milik Engine; tidak membuat renderer baru.
import * as THREE from 'three';
import { PRESETS, resolve, mix } from './presets.js';
import { practicalSources, pickSources } from './practicals.js';
import { createLightning } from './lightning.js';
import { createRain, createMist, createWetness, RAIN_MAX } from './weather.js';
import { setLamps, setReflections } from '../materials.js';

export const QUALITY = {
  low: { shadow: 1024, pool: 6, rain: 2000 },
  medium: { shadow: 2048, pool: 10, rain: 4000 },
  high: { shadow: 4096, pool: 14, rain: RAIN_MAX },
};
const DEFAULTS = { intensity: 1, fogIntensity: 1, fog: true, rain: null, wind: null, rainSpeed: 1, windDirection: 0.6, street: true, interior: true, shadows: true, autoLightning: true, quality: 'medium' };

function skyDome() {
  const material = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 horizon; varying vec3 d; void main(){ float h = clamp(normalize(d).y, 0.0, 1.0); gl_FragColor = vec4(mix(horizon, top, pow(h, 0.55)), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(320, 24, 12), material);
  mesh.name = 'langit'; mesh.renderOrder = -1; mesh.frustumCulled = false;
  return mesh;
}

/** engine: { scene, renderer, bloom, distortion }. village: hasil createVillage('normal'). */
export function createLighting(engine, village, { seed = 1402, onThunder = null } = {}) {
  const root = new THREE.Group();
  root.name = 'pencahayaan';
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), fill = new THREE.DirectionalLight(), sky = skyDome();
  sun.castShadow = true;
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.035;
  const rain = createRain(), mist = createMist(), wetness = createWetness(), lightning = createLightning({ seed, onThunder });
  root.add(hemi, sun, sun.target, fill, sky, rain.object, mist.object);

  // lampu bawaan desa digantikan kolam ini; lampu dalam rumah Ari dipakai ulang (bukan digandakan)
  village.setTime(0, false);
  const builtIn = new Set(village.lamps), interior = [];
  village.group.traverse((o) => { if (o.isPointLight && !builtIn.has(o)) interior.push({ light: o, full: o.intensity }); });
  for (const l of builtIn) l.visible = false;
  let moon = null;
  village.group.traverse((o) => { if (o.isMesh && o.material.name === '' && o.material.emissive?.getHex() === 0xdce9ff) moon = o; });

  const sources = practicalSources(), pool = [];
  let settings = { ...DEFAULTS }, preset = 'siang', time = 'day', weather = 'clear', config, clock = 0;
  const focus = [0, 0, 20], eye = [0, 20, 60];
  let extent = 45;

  function buildPool() {
    const n = QUALITY[settings.quality].pool;
    while (pool.length > n) { const l = pool.pop(); root.remove(l); l.dispose(); }
    while (pool.length < n) { const l = new THREE.PointLight(0xffaa55, 0, 10, 1.3); l.name = `praktis-${pool.length}`; pool.push(l); root.add(l); }
  }
  function assignPool() {
    const active = config.lamps > 0 ? sources.filter((s) => (s.kind === 'street' ? settings.street : settings.interior)) : [];
    const chosen = pickSources(active, focus, pool.length);
    pool.forEach((l, i) => {
      const s = chosen[i];
      if (!s) { l.intensity = 0; l.userData.source = null; return; }
      l.userData.source = s.id;
      l.position.set(...s.position); l.color.set(s.color); l.distance = s.distance;
      l.intensity = s.intensity * config.lamps * settings.intensity;
    });
  }
  function placeSun(flash) {
    const [, , dir] = config.sun;
    const a = lightning.angle, d = flash > 0 ? [Math.cos(a) * 40, 30, Math.sin(a) * 40] : dir;
    const texel = (extent * 2) / QUALITY[settings.quality].shadow, snap = (v) => Math.round(v / texel) * texel; // cegah bayangan berkedip
    sun.target.position.set(snap(focus[0]), focus[1], snap(focus[2]));
    sun.position.set(...d).setLength(100).add(sun.target.position);
    sun.target.updateMatrixWorld();
    fill.position.set(-dir[0], Math.abs(dir[1]) * 0.6 + 12, -dir[2]);
  }
  function frameShadow() {
    const cam = sun.shadow.camera;
    Object.assign(cam, { left: -extent, right: extent, top: extent, bottom: -extent, near: 1, far: 240 });
    cam.updateProjectionMatrix();
    const size = QUALITY[settings.quality].shadow;
    if (sun.shadow.mapSize.x !== size) { sun.shadow.mapSize.set(size, size); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    sun.castShadow = settings.shadows;
  }
  /** Keadaan sesaat: dipanggil tiap frame agar kilat selalu kembali ke nilai dasar. */
  function flashState(flash) {
    const k = settings.intensity;
    sun.color.set(mix(config.sun[0], 0xdde8ff, Math.min(1, flash * 1.5)));
    sun.intensity = config.sun[1] * k + flash * 3.2;
    hemi.color.set(config.hemi[0]); hemi.groundColor.set(config.hemi[1]);
    hemi.intensity = config.hemi[2] * k + flash * 1.6;
    sky.material.uniforms.top.value.set(mix(config.sky.top, 0x8fa3c4, flash * 0.6));
    sky.material.uniforms.horizon.value.set(mix(config.sky.horizon, 0xc6d4ea, flash * 0.6));
    placeSun(flash);
  }
  function apply() {
    config = resolve(time, weather);
    fill.color.set(config.fill[0]); fill.intensity = config.fill[1] * settings.intensity;
    const f = Math.max(0.05, settings.fogIntensity), { near, far, color } = config.fog;
    engine.scene.fog = settings.fog && settings.fogIntensity > 0 ? new THREE.Fog(color, near, near + (far - near) / f) : null;
    engine.fog = engine.scene.fog;
    engine.scene.background = null;
    engine.renderer.toneMappingExposure = config.exposure; // kilat tidak pernah mengubah eksposur
    engine.bloom.strength = config.bloom;
    engine.distortion.look(config.grade);
    // bahan lampu dipakai bersama jalan dan rumah: baru padam kalau kedua saklar mati
    setLamps(settings.street || settings.interior ? config.lamps : 0);
    setReflections(Math.max(config.lamps, weather === 'clear' ? 0 : 0.5));
    for (const { light, full } of interior) light.intensity = settings.interior ? full * (0.1 + 0.9 * config.lamps) * settings.intensity : 0;
    if (moon) moon.visible = config.moon;
    mist.set(settings.fog ? config.mist * settings.fogIntensity : 0, mix(config.fog.color, 0xffffff, 0.12));
    wetness.apply(village.group, config.wet);
    lightning.auto = config.lightning && settings.autoLightning;
    buildPool(); assignPool(); frameShadow(); flashState(lightning.level); rainStep();
  }
  const rainStep = () => rain.update(clock, focus, { density: settings.rain ?? config.rain, wind: settings.wind ?? config.wind, speed: settings.rainSpeed, direction: settings.windDirection, limit: QUALITY[settings.quality].rain, area: Math.max(44, Math.min(130, extent * 1.8)) });

  const api = {
    root, sun, hemi, fill, pool, sources, rain, mist, lightning,
    get state() { return { preset, time, weather, settings: { ...settings }, config }; },
    applyPreset(id) {
      const p = PRESETS[id];
      if (!p) throw new Error(`preset tidak dikenal: ${id}`);
      preset = id; time = p.time; weather = p.weather; settings = { ...settings, rain: null, wind: null };
      lightning.reset(); apply();
    },
    setTime(v) { resolve(v, weather); time = v; preset = null; apply(); },
    setWeather(v) { resolve(time, v); weather = v; preset = null; settings = { ...settings, rain: null, wind: null }; lightning.reset(); apply(); },
    set(key, value) {
      if (!(key in DEFAULTS)) throw new Error(`pengaturan tidak dikenal: ${key}`);
      if (key === 'quality' && !QUALITY[value]) throw new Error(`kualitas tidak dikenal: ${value}`);
      settings[key] = value; apply();
    },
    reset() { settings = { ...DEFAULTS, quality: settings.quality }; api.applyPreset('siang'); },
    trigger() { return lightning.trigger(); },
    /** Arahkan bayangan, hujan, dan kolam lampu ke bidikan kamera. */
    frame(from, look) {
      const distance = Math.hypot(look[0] - from[0], look[1] - from[1], look[2] - from[2]);
      focus.splice(0, 3, ...look); eye.splice(0, 3, ...from);
      extent = Math.max(20, Math.min(80, distance * 0.95));
      sky.position.set(...eye);
      apply();
    },
    update(dt) {
      clock += dt;
      flashState(lightning.update(dt));
      rainStep();
    },
    dispose() {
      wetness.restore(); rain.dispose(); mist.dispose();
      sky.geometry.dispose(); sky.material.dispose(); sun.shadow.map?.dispose();
      for (const l of [...pool, hemi, sun, fill]) l.dispose();
      pool.length = 0; root.removeFromParent(); root.clear();
      engine.scene.fog = engine.fog = null;
      for (const l of builtIn) l.visible = true;
      for (const { light, full } of interior) light.intensity = full;
      setLamps(0);
    },
  };
  engine.scene.add(root);
  apply();
  return api;
}
