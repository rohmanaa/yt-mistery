// Ukur keterbacaan wajah dari piksel render: node qc/ep02-acting/readability.mjs
// Lintasan 1 = gambar asli; lintasan 2 = peta kelas (material datar) untuk tahu piksel mata/alis/mulut/kulit.
import fs from 'node:fs';
import { open } from './serve.mjs';
const { p, errors, close } = await open('manual&w=512&h=512');
const rows = [];
for (const light of ['netral', 'hangat', 'dingin', 'horor', 'belakang', 'samping']) for (const fill of [false, true]) for (const who of ['father', 'mother', 'ari', 'lina']) for (const cam of ['face', 'full']) {
  const r = await p.evaluate(async ([light, fill, who, cam]) => {
    api.set({ who, cam: 'face', light, fill, faces: false, caption: ' ' });
    api.run('fear', 'scared'); for (let i = 0; i < 60; i++) api.frame(1 / 30);
    const THREE = await import('three');
    const ch = api.cast[0].ch, R = api.renderer, scene = api.scene;
    const head = ch.rig.Head.localToWorld(new THREE.Vector3(0, 1.25, 0)), yaw = ch.object.rotation.y + (cam === 'full' ? 0.7 : 0);
    const c = new THREE.PerspectiveCamera(24, 1, 0.05, 50);
    c.position.set(head.x + Math.sin(yaw) * 2.3, head.y, head.z + Math.cos(yaw) * 2.3); c.lookAt(head);
    const read = () => { R.setViewport(0, 0, 512, 512); R.setScissorTest(false); R.render(scene, c); const gl = R.getContext(), px = new Uint8Array(512 * 512 * 4); gl.readPixels(0, 0, 512, 512, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    const real = read();
    // peta kelas
    const flat = (hex) => new THREE.MeshBasicMaterial({ color: hex, fog: false });
    const K = { other: flat(0x000000), skin: flat(0xff0000), eye: flat(0x00ff00), pupil: flat(0x0000ff), brow: flat(0xffff00), mouth: flat(0xff00ff) };
    const saved = [], bg = scene.background; scene.background = new THREE.Color(0);
    const under = (o, set) => { for (let q = o; q; q = q.parent) if (set.has(q)) return true; return false; };
    const f = ch.face, pupils = new Set(f.pupils), eyes = new Set(f.eyes), brows = new Set(f.brows), mouths = new Set(Object.values(f.mouths));
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const col = o.material.color?.getHex();
      const k = under(o, pupils) ? (col === 0xffffff ? 'other' : 'pupil') : under(o, eyes) ? (col === 0xf4f4f4 ? 'eye' : 'other') : under(o, brows) ? 'brow' : under(o, mouths) ? 'mouth' : col === 0xf0b58a ? 'skin' : 'other';
      saved.push([o, o.material]); o.material = K[k];
    });
    const mask = read();
    for (const [o, m] of saved) o.material = m;
    scene.background = bg;
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const Lstar = (y) => (y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y);
    const bins = { skin: [], eye: [], pupil: [], brow: [], mouth: [] };
    const key = { '255,0,0': 'skin', '0,255,0': 'eye', '0,0,255': 'pupil', '255,255,0': 'brow', '255,0,255': 'mouth' };
    for (let i = 0; i < mask.length; i += 4) {
      const k = key[`${mask[i]},${mask[i + 1]},${mask[i + 2]}`];
      if (k) bins[k].push(Lstar(0.2126 * lin(real[i]) + 0.7152 * lin(real[i + 1]) + 0.0722 * lin(real[i + 2])));
    }
    const med = (a) => (a.length ? a.sort((x, y) => x - y)[a.length >> 1] : NaN);
    const m = Object.fromEntries(Object.entries(bins).map(([k, a]) => [k, med(a)]));
    return { skin: m.skin, eye: m.eye - m.pupil, brow: m.skin - m.brow, mouth: m.skin - m.mouth, px: bins.eye.length };
  }, [light, fill, who, cam]);
  rows.push({ light, fill, who, view: cam === 'face' ? 'depan' : 'serong', ...r });
}
await close();
// ambang L* (0..100): kulit cukup terang, mata-pupil, alis, dan mulut masih terpisah
export const MIN = { skin: 22, eye: 18, brow: 8, mouth: 6 };
for (const r of rows) r.pass = Object.entries(MIN).every(([k, v]) => r[k] >= v);
const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : '-');
const agg = (l, fill) => { const s = rows.filter((r) => r.light === l && r.fill === fill); return { n: s.filter((r) => r.pass).length, of: s.length, min: Object.fromEntries(Object.keys(MIN).map((k) => [k, Math.min(...s.map((r) => r[k]))])) }; };
let md = `# Keterbacaan wajah (ekspresi takut, median L* per bagian, nilai terburuk dari 4 karakter × 2 sudut)\n\nAmbang: kulit ≥ ${MIN.skin}, mata-pupil ≥ ${MIN.eye}, alis ≥ ${MIN.brow}, mulut ≥ ${MIN.mouth}.\n\n| Cahaya | Isian | Lulus | Kulit | Mata | Alis | Mulut |\n|---|---|---|---|---|---|---|\n`;
for (const l of ['netral', 'hangat', 'dingin', 'horor', 'belakang', 'samping']) for (const fill of [false, true]) { const a = agg(l, fill); md += `| ${l} | ${fill ? 'ya' : 'tidak'} | ${a.n}/${a.of} | ${f1(a.min.skin)} | ${f1(a.min.eye)} | ${f1(a.min.brow)} | ${f1(a.min.mouth)} |\n`; }
fs.writeFileSync('qc/ep02-acting/readability.md', md);
fs.writeFileSync('qc/ep02-acting/readability.json', JSON.stringify(rows, null, 1));
console.log(md, errors);
