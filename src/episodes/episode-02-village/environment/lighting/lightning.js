// Petir: jadwal acak berbiji (bisa diulang), kilat pendek, kilat susulan opsional, lalu kembali ke nol.
import { rng } from '../../../../core/AssetManager.js';

const pulse = (t, at, peak, decay) => (t < at ? 0 : peak * Math.min(1, (t - at) / 0.03 + 0.4) * Math.exp(-(t - at) / decay));
export const FLASH_SECONDS = 0.7;
/** Terang kilat 0..1 pada detik ke-t sejak sambaran. */
export function flashLevel(t, second) {
  if (t < 0 || t >= FLASH_SECONDS) return 0;
  return Math.min(1, pulse(t, 0, 1, 0.07) + (second ? pulse(t, 0.24, 0.65, 0.09) : 0));
}

export function createLightning({ seed = 1402, min = 5, max = 13, onThunder = null } = {}) {
  let rand, wait, age, second, thunderIn, angle, auto = false;
  const next = () => min + rand() * (max - min);
  const reset = () => { rand = rng(seed); wait = next(); age = FLASH_SECONDS; second = false; thunderIn = null; angle = 0; };
  const trigger = () => {
    if (age < FLASH_SECONDS) return false; // satu sambaran pada satu waktu
    age = 0; second = rand() < 0.55; angle = rand() * Math.PI * 2; thunderIn = 0.5 + rand() * 1.8; wait = next();
    return true;
  };
  reset();
  return {
    reset, trigger,
    set auto(v) { auto = v; }, get auto() { return auto; },
    get angle() { return angle; },
    get level() { return flashLevel(age, second); },
    update(dt) {
      if (age < FLASH_SECONDS) age += dt;
      if (thunderIn !== null && (thunderIn -= dt) <= 0) { thunderIn = null; onThunder?.(); }
      if (auto && (wait -= dt) <= 0) trigger();
      return this.level;
    },
  };
}
