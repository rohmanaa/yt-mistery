// Variasi liputan dialog, pengurangan sisipan petunjuk, dan pemangkasan jeda di Kamar 307 dan basement.
import { trim } from './finalCut.js';

const other = { ari: 'lina', lina: 'ari' };
const at = (s, t) => Math.abs(s.at - t) < 0.05;

/** Dari deretan close-up wajah: satu tetap, berikutnya dari balik bahu, lalu berdua dalam satu frame. */
function vary(event) {
  let i = 0;
  const steps = [...event.steps].sort((a, b) => a.at - b.at).map((s) => {
    const who = s.shot?.front ?? s.shot?.face;
    if (!other[who]) return s;
    const turn = i++ % 3;
    return turn === 0 ? s : { ...s, shot: turn === 1 ? { ots: who, by: other[who], fallback: s.shot } : { two: [who, other[who]], fallback: s.shot } };
  });
  return { ...event, steps };
}

/** Potong jeda tanpa dialog dan catat durasinya. */
const tighten = (e, from, to) => ({ ...trim(e, from, to), squeezed: (e.squeezed ?? 0) + to - from });
/** Variasi hanya mulai dari detik tertentu (reaksi sebelum POV bayangan tetap utuh). */
const varyFrom = (e, t) => ({ ...e, steps: [...e.steps.filter((s) => s.at < t), ...vary({ ...e, steps: e.steps.filter((s) => s.at >= t) }).steps].sort((a, b) => a.at - b.at) });

const EDITS = {
  // lorong lantai 3: diam panjang sebelum Lina bicara dipersingkat
  'EV-04': (e) => varyFrom(tighten(e, 16, 18), 27),
  'EV-07': vary,
  // atap: tahanan sebelum fasad dipersingkat
  'EV-09': (e) => vary(tighten(e, 31, 34)),
  'EV-05': (e) => {
    // denah tidak disisipkan lagi untuk kalimat yang tidak memberi informasi visual baru
    const steps = e.steps.map((s) => {
      if (s.shot && at(s, 44.0)) return { ...s, shot: { face: 'lina', turn: 0.4, distance: 2.6, fov: 40 } };
      if (s.shot && at(s, 111.2)) { const { shot, ...rest } = s; return rest; }
      return s;
    }).filter((s) => Object.keys(s).length > 1);
    // jeda tanpa dialog, dipotong dari belakang agar waktu di depannya tidak bergeser
    let out = trim({ ...e, steps }, 69.6, 71.6);
    out = trim(out, 30.0, 34.0);
    return vary({ ...out, squeezed: (e.squeezed ?? 0) + 6 });
  },
  // label 404 baru diperlihatkan dekat saat Ari menyebutnya (48,6), jadi kejutannya utuh
  'EV-06': (e) => vary({ ...e, steps: e.steps.map((s) => (s.shot === 'closeup' && at(s, 20.4) ? { ...s, shot: 'medium' }
    : s.shot === 'closeup' && at(s, 40.4) ? { ...s, shot: { two: ['ari', 'lina'], fallback: { front: 'ari', distance: 3.6 } } } : s)) }),
};
export const coverage = (event) => EDITS[event.id]?.(event) ?? event;
