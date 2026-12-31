// Sumber cahaya praktis. Tiap titik menempel pada benda lampu/jendela yang memang ada di geometri.
import * as L from '../layout.js';
import { LAMPS } from '../village.js';

const WARM = 0xffaa55, WINDOW = 0xff9a45, LANTERN = 0xff8c3a;
/** kind: 'street' | 'interior' | 'window'. priority: makin besar makin didahulukan oleh kolam lampu. */
export function practicalSources() {
  const out = [];
  const add = (id, kind, position, intensity, distance, color = WARM, priority = 1) => out.push({ id, kind, position, intensity, distance, color, priority });
  LAMPS.forEach(([x, z], i) => add(`jalan-${i}`, 'street', [x + (x > 0 ? -0.6 : 0.6), L.groundY(x, z) + 2.6, z], 14, 11, WARM, 1));
  const gy = L.groundY(0, L.GATE_Z);
  for (const s of [-1, 1]) add(`gerbang-${s}`, 'street', [s * 2.7, gy + 2.5, L.GATE_Z + 0.75], 7, 9, WARM, 0.8);
  // posisi lokal bangunan (depan = +z lokal) -> dunia
  const at = (o, [lx, ly, lz]) => [o.x + lx * Math.cos(o.ry) + lz * Math.sin(o.ry), L.baseY(o) + ly, o.z - lx * Math.sin(o.ry) + lz * Math.cos(o.ry)];
  for (const o of L.BUILDINGS) {
    const { w, d, id } = o;
    if (o.kind === 'house') for (const [n, x] of (o.tone === 1 ? [-w * 0.27] : [-w * 0.31, w * 0.31]).entries()) add(`jendela-${id}-${n}`, 'window', at(o, [x, 1.8, d / 2 - 0.95]), 4.5, 6, WINDOW, n ? 0.45 : 0.7);
    if (o.kind === 'warung') {
      add('warung-dalam', 'interior', at(o, [0, 2.7, 0]), 16, 10, WARM, 2.2);
      add('warung-etalase', 'interior', at(o, [-1.7, 1.7, 2.3]), 4, 4.5, WARM, 1.4);
      for (const s of [-1, 1]) add(`warung-teras-${s}`, 'window', at(o, [s * (w / 2 - 0.1), 2.3, d / 2 + 0.65]), 5, 6, WARM, 1.3);
    }
    if (o.kind === 'ronda') add('pos-ronda', 'interior', at(o, [0, 2.2, 0.2]), 11, 9, WARM, 1.8);
    if (o.kind === 'balai') add('balai', 'interior', at(o, [0, 3.3, 0]), 12, 10, WARM, 0.8);
    if (o.kind === 'mushola') add('mushola', 'window', at(o, [0, 1.9, d / 2 - 0.4]), 7, 7, WARM, 0.8);
    if (o.kind === 'punden') for (const s of [-1, 1]) add(`lentera-punden-${s}`, 'interior', at(o, [s * 1.76, 2.2, 2.7]), 4, 6, LANTERN, 0.6);
  }
  for (const [n, x] of L.HOUSE.frontWindows.entries()) add(`jendela-ari-${n}`, 'window', [x, 1.9, 0.7], 5.5, 7, WINDOW, 1.6);
  return out;
}

/** Pilih sumber untuk kolam lampu: prioritas tinggi dan dekat titik fokus. Deterministik. */
export function pickSources(sources, focus, count) {
  const score = (s) => s.priority / (1 + (Math.hypot(s.position[0] - focus[0], s.position[2] - focus[2]) / 14) ** 2);
  return [...sources].sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id)).slice(0, count);
}
