// Asal dan tempat benda Ari: brosur diambil di resepsionis (EV-02), disimpan di saku, dibandingkan dengan
// denah dinding di Kamar 307 (EV-05). Kartu kunci masuk saku sesudah pintu 307 dibuka. Durasi event tidak berubah.
const A = 'ari';
const cut = (at, from, look, fov) => ({ at, shot: { from, look, fov } });
const prop = (at, name, where) => ({ at, prop: [A, name, where] });
const sorted = (e, steps) => ({ ...e, steps: steps.sort((a, b) => a.at - b.at) });
const TAKE = [-2.7, 1.5, -6.98]; // brosur di meja resepsionis

function takeBrochure(e) {
  const t = e.steps.find((s) => s.actor === A && s.card === true).at; // kartu sudah di tangan
  return sorted(e, [...e.steps,
    { at: t + 0.3, actor: A, walk: [-2.75, -6.2, 'jalan'] },
    cut(t + 1.6, [-4.5, 3.4, -5.3], [-2.7, 1.4, -6.85], 34),
    { at: t + 1.7, actor: A, look: TAKE }, { at: t + 1.9, actor: A, press: [...TAKE, 1.4] },
    { at: t + 2.9, world: 'takeBrochure', sound: 'pageTurn' }, prop(t + 2.9, 'brochure', 'hand'),
    prop(t + 4.6, 'brochure', 'pocket'),
    // "kenapa nomornya berulang?": ia membuka brosurnya lagi, dilihat dari balik bahu
    cut(t + 7, [-2.3, 3.6, -5], [-2.7, 1.75, -6.5], 36), prop(t + 7, 'brochure', 'hand'), prop(t + 11, 'brochure', 'pocket'),
  ]);
}

// garis merah pada denah: turun dari baris 307 ke "ruang bawah"
export const ROUTE = [[3.84, 2.24, -2.42], [3.84, 1.79, -2.42], [3.84, 1.79, -2.1]];

function compareMaps(e) {
  const from = 109.5, to = 124;
  return sorted(e, [...e.steps.filter((s) => !(s.shot && s.at >= from && s.at < to)),
    prop(0, 'brochure', 'pocket'),
    { at: 10, actor: A, card: false }, prop(10, 'card', 'pocket'),
    { at: from + 0.3, actor: A, walk: [3.35, -1.9, 'jalan'] },
    cut(from + 0.4, [0.9, 2.7, 0.4], [3.4, 1.6, -1.5], 44),
    { at: 112.4, actor: A, look: [3.94, 1.9, -1.9] },
    prop(112.8, 'brochure', 'hand'), { at: 112.8, sound: 'pageTurn' },
    cut(112.8, [3.0, 3.1, -3.5], [3.6, 1.55, -1.75], 40), // dari balik bahu: brosur tiga lantai di depan denah
    prop(116, 'brochure', 'pocket'),
    cut(116.1, [2.1, 2.5, -3.7], [3.9, 1.95, -2.15], 36),
    { at: 116.4, actor: A, trace: { path: ROUTE, seconds: 4.8 } },
    cut(121.6, [1.6, 2.6, -3.4], [3.3, 1.9, -1.8], 40),
  ]);
}

export function directPropTrail(e) {
  if (e.id === 'EV-02') return takeBrochure(e);
  if (e.id === 'EV-05') return compareMaps(e);
  if (['EV-03', 'EV-04'].includes(e.id)) return sorted(e, [prop(0, 'brochure', 'pocket'), ...e.steps]);
  if (['EV-06', 'EV-07', 'EV-08', 'EV-09'].includes(e.id)) return sorted(e, [prop(0, 'brochure', 'pocket'), prop(0, 'card', 'pocket'), ...e.steps]);
  return e;
}
