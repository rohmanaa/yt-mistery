// Penyuntingan hasil audit pacing. Semua waktu memakai timeline sesudah meja sunting (finalCut.js),
// sama dengan waktu di docs/EP01_DEAD_AIR_AND_PACING_AUDIT.md.
const A = 'ari', L = 'lina', P = 'attendant';
const cam = (from, look, fov = 40) => ({ from, look, fov });
const cut = (at, shot) => ({ at, shot });

/** Langkah shot pada detik `at`. */
function shotAt(e, at) {
  const s = e.steps.find((x) => x.shot && Math.abs(x.at - at) < 0.06);
  if (!s) throw new Error(`${e.id}: tidak ada cut di ${at}`);
  return s;
}

/**
 * Jump cut: buang detik from..to. Perintah di dalamnya dijalankan di `from`, lalu panggung dimajukan
 * (op `skip`) sehingga posisi tokoh sama dengan bila waktunya ditayangkan. Hanya kamera terakhir yang dipakai.
 */
export function squeeze(e, from, to) {
  const length = to - from;
  if (e.steps.some((s) => s.say && s.at >= from && s.at < to)) throw new Error(`${e.id}: potongan ${from} membuang dialog`);
  const inside = (s) => s.at >= from - 1e-6 && s.at < to - 1e-6;
  const shot = e.steps.filter((s) => s.shot && inside(s)).at(-1);
  const steps = e.steps.filter((s) => !(s.shot && inside(s)) || s === shot)
    .map((s) => (inside(s) ? { ...s, at: from } : s.at >= to - 1e-6 ? { ...s, at: s.at - length } : s));
  // skip harus sesudah semua perintah di detik yang sama
  const at = steps.filter((s) => s.at <= from + 1e-6).length;
  steps.sort((a, b) => a.at - b.at).splice(at, 0, { at: from, skip: length });
  return { ...e, duration: e.duration - length, squeezed: (e.squeezed ?? 0) + length, steps };
}

/** edit: add = langkah baru · drop = detik cut yang dibuang · set = { detik: shot pengganti } · move = [[dari, ke]] · squeeze = [[from, to]] */
function apply(e, { add = [], drop = [], set = {}, move = [], squeeze: cuts = [] }) {
  const gone = new Set(drop.map((at) => shotAt(e, at)));
  const changed = new Map([
    ...Object.entries(set).map(([at, shot]) => { const s = shotAt(e, +at); return [s, { ...s, shot }]; }),
    ...move.map(([at, to]) => { const s = shotAt(e, at); return [s, { ...s, at: to }]; }),
  ]);
  const steps = [...e.steps.filter((s) => !gone.has(s)).map((s) => changed.get(s) ?? s), ...add].sort((a, b) => a.at - b.at);
  // potong dari belakang supaya waktu potongan lain tidak bergeser
  return [...cuts].sort((a, b) => b[0] - a[0]).reduce((event, [from, to]) => squeeze(event, from, to), { ...e, steps });
}

export const refine = (event) => (REFINE[event.id] ? apply(event, REFINE[event.id](event)) : event);

// sudut yang dipakai berulang
const GAP = { from: [0.72, 0.26, -19], look: [-0.05, 0.1, -19.6], fov: 58 };
const NEW_DOOR = cam([0.4, 2.6, 0.6], [-4, 1.5, -1.6], 44);
// meja sisipan di luar pandangan lorong (lihat buildSecret404)
const COLD_BOOK = cam([29.68, 2.3, 0.01], [30.02, 1.12, 0.01], 46);
const BOOK = cam([2.25, 2.35, 0.55], [3.35, 1.1, 0], 34);

const REFINE = {
  // Lina menyebut nama di buku: perlihatkan buku tamu 307 itu sekejap, lalu kembali ke pintu
  'EV-00': () => ({ add: [cut(5.6, COLD_BOOK), cut(8.8, 'closeup')] }),
  // P0: petugas tidak terlihat saat Ari memanggil; ia sudah berdiri di sana ketika Lina menoleh
  'EV-02': () => ({
    add: [
      { at: 0, visible: [P, false] }, { at: 11.8, visible: [P, true] },
      cut(17, { front: P, distance: 3.4 }),
    ],
    set: { 6: cam([0.5, 2.7, -3.6], [0, 1.4, 3], 42) },
    drop: [68.7], // brosur di tangan bertahan selama "kenapa nomornya berulang?"
    squeeze: [[19.3, 21.6], [3, 5]],
  }),
  'EV-03': () => ({ squeeze: [[2.5, 5.5]] }),
  // lorong kosong dan close-up diam yang berulang
  'EV-04': () => ({ add: [{ at: 39.9, world: 'torchScan' }], move: [[18.2, 15.7]], squeeze: [[47.9, 50.9], [57.5, 60]] }),
  'EV-05': () => ({
    move: [[55.9, 57.6]], // insert engsel cukup lama untuk terbaca
    add: [
      cut(19.3, BOOK), cut(21.4, 'wide'),
      cut(25.4, NEW_DOOR), cut(28, { face: L, turn: 0.45, distance: 2.3, rise: 0.4, fov: 38, toward: [-3.9, -1.6] }),
      cut(39.2, NEW_DOOR), { at: 41.8, shot: { face: A, turn: -0.4, distance: 2.4, rise: 0.2, fov: 40 } },
      cut(45.6, cam([1.9, 2.5, -0.6], [3.94, 2.2, -1.9], 36)), // "307 yang terakhir… 404": denahnya
      cut(55.2, cam([-2.3, 1.9, 0.1], [-3.8, 1.4, -1.0], 34)), // engsel berkarat
    ],
    squeeze: [[68.8, 74.4], [99.9, 102.4], [123.6, 125.9], [130, 131.5]],
  }),
  // panel dan kabel diperlihatkan saat dibicarakan, bukan sesudah enam close-up wajah
  'EV-06': () => ({
    add: [
      cut(27, 'closeup'), cut(29.6, 'medium'),
      cut(36.2, cam([5.4, 2.5, -4.6], [7.2, 3.6, -8.4], 46)), cut(39.4, { front: A, distance: 2.6 }),
      cut(47, 'closeup'), cut(49.8, { front: A, distance: 2 }),
    ],
    drop: [29.6, 57.5],
    squeeze: [[13.8, 16], [49.9, 52.6], [63.6, 66.4], [68, 71.5]],
  }),
  // P0: Ari benar-benar mendekat, berjongkok, dan mengintip celah sebelum Lina melarangnya
  'EV-07': () => ({
    add: [
      cut(23.2, cam([1.8, 2.2, -16.4], [0.1, 1.5, -19.4], 40)), cut(25.6, { from: [0, 2.6, -14.5], look: [0, 1.8, -20], fov: 40 }),
      { at: 65.6, actor: A, walk: [-0.15, -18.45, 'jalan pelan'] },
      cut(66.2, cam([1.7, 1.7, -16.6], [-0.1, 1.0, -19], 40)),
      { at: 67.8, actor: A, look: [0, 0.2, -20] }, { at: 68, actor: A, crouch: [1.1, 0.55] },
      cut(70, GAP), { at: 70, visible: [A, false] }, { at: 73.4, visible: [A, true] }, { at: 69.9, world: 'peek' }, // sudut pandang Ari { at: 73.4, actor: A, crouch: [0, 0] }, { at: 73.8, actor: A, walk: [-0.2, -17.6, 'jalan pelan'] },
      cut(73.4, cam([2.4, 2.1, -16.4], [0, 1.4, -18.6], 42)),
    ],
    drop: [69],
    squeeze: [[76.6, 79.4], [92, 95], [99, 103]],
  }),
  // wajah Lina terlihat saat "Kita jalan bersama."
  'EV-08': () => ({ set: { 26.5: cam([0.15, 2.2, -5.7], [0.15, 1.6, -3.3], 46) } }),
  'EV-09': () => ({ squeeze: [[7, 11.5]] }),
};
