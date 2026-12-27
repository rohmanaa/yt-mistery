// Lip-sync dari teks dialog: suku kata -> viseme voxel. Tanpa berkas suara, tempo diatur lewat CPS.
export const CPS = 14; // huruf per detik
export const VISEMES = { closed: ['rapat', 1, 1], open: ['terbuka', 1, 1.15], wide: ['terbuka', 1.35, 0.6], round: ['terbuka', 0.6, 0.95], narrow: ['sedikit', 1, 1] };
const shapeOf = (c) => ('a'.includes(c) ? 'open' : 'ie'.includes(c) ? 'wide' : 'ou'.includes(c) ? 'round' : /[a-z0-9]/.test(c) && !'mbp'.includes(c) ? 'narrow' : 'closed');

export function speak(ch, text) {
  const keys = [...text.toLowerCase()].flatMap((c) => (/[.,!?…]/.test(c) ? ['closed', 'closed', 'closed'] : [shapeOf(c)]));
  ch.speech = { keys, t: 0 };
  return keys.length / CPS;
}
/** Viseme saat ini, atau null bila tokoh diam (mulut kembali mengikuti ekspresi). */
export function viseme(ch, dt) {
  const s = ch.speech;
  if (!s) return null;
  const key = s.keys[Math.floor(s.t * CPS)];
  s.t += dt;
  if (!key) { ch.speech = null; return null; }
  return VISEMES[key];
}
