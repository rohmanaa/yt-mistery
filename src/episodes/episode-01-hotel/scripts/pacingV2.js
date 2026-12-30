// Temuan "paling mendesak" docs/EP01_FINAL_DEAD_AIR_AND_PACING_AUDIT_V2.md.
// Waktu memakai timeline sesudah cutContinuity, sama dengan waktu di audit tersebut.
import { squeeze } from './refine.js';

const cam = (from, look, fov = 40) => ({ from, look, fov });
const face = (who, turn, distance, fov = 38) => ({ face: who, turn, distance, fov });
const FLASH = 0.35;

/** Shot yang tampil kurang dari FLASH detik hanya terbaca sebagai kedipan: shot berikutnya mengambil tempatnya. */
function dropFlashes(e) {
  // cutContinuity menambahkan cut di ujung daftar, jadi urutkan dulu
  const shots = e.steps.filter((s) => s.shot).sort((a, b) => a.at - b.at), gone = new Set(), at = new Map();
  shots.forEach((s, i) => {
    const next = shots[i + 1];
    if (next && next.at - (at.get(s) ?? s.at) < FLASH) { gone.add(s); at.set(next, at.get(s) ?? s.at); }
  });
  if (!gone.size) return { ...e, steps: [...e.steps].sort((a, b) => a.at - b.at) };
  return { ...e, steps: e.steps.filter((s) => !gone.has(s)).map((s) => (at.has(s) ? { ...s, at: at.get(s) } : s)).sort((a, b) => a.at - b.at) };
}

/** add = cut baru · set = { detik: shot pengganti } · move = [[dari, ke]] · squeeze = [[from, to]] (selalu mulai pada sebuah cut) */
const EDITS = {
  // petugas berjalan memutari meja: lompat ke sudut dekat meja
  'EV-02': { move: [[52.4, 49.2]], squeeze: [[49.2, 52.4]] },
  // "Jangan sentuh pintu" di wajah Lina, bukan di atas denah; denah basement dipendekkan
  // (denah juga dimajukan: shot Ari sebelumnya berakhir di dalam lemari)
  'EV-05': { move: [[50.4, 49], [45.6, 44]], set: { 113.5: cam([2.3, 2.4, -0.1], [3.45, 1.55, -1.9], 40) }, moveLater: [[113.5, 111.2]], squeeze: [[111.2, 113.4]] },
  // turun ke basement: menunggu lift dan keluar kabin dipersingkat
  'EV-06': { move: [[21.4, 19]], squeeze: [[3, 5], [19, 21.4]] },
  // 13 detik punggung Ari: reaksi Lina, Ari dari samping saat bicara, lalu kembali ke Lina
  'EV-07': {
    add: [[27.4, face('lina', 0.35, 2.4)], [29.3, cam([1.8, 2.3, -17.2], [-0.3, 1.4, -19.2], 40)], [32.4, face('lina', -0.3, 2.2, 36)],
      [35, cam([-1.3, 2.3, -16.2], [0.1, 1.4, -19.2], 40)]],
    squeeze: [[35, 37.6]],
  },
};

export function pacingV2(event) {
  let e = dropFlashes(event);
  const { add = [], set = {}, move = [], moveLater = [], squeeze: cuts = [] } = EDITS[e.id] ?? {};
  const find = (at) => {
    const s = e.steps.find((x) => x.shot && Math.abs(x.at - at) < 0.06);
    if (!s) throw new Error(`${e.id}: tidak ada cut di ${at}`);
    return s;
  };
  const changed = new Map();
  for (const [at, shot] of Object.entries(set)) { const s = find(+at); changed.set(s, { ...s, shot }); }
  for (const [from, to] of [...move, ...moveLater]) { const s = find(from); changed.set(s, { ...(changed.get(s) ?? s), at: to }); }
  e = { ...e, steps: [...e.steps.map((s) => changed.get(s) ?? s), ...add.map(([at, shot]) => ({ at, shot }))].sort((a, b) => a.at - b.at) };
  // potong dari belakang supaya waktu potongan lain tidak bergeser
  return [...cuts].sort((a, b) => b[0] - a[0]).reduce((event, [from, to]) => squeeze(event, from, to), e);
}
