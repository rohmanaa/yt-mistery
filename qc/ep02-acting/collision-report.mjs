// Laporan tabrakan 48 kombinasi + lokomosi: node --import ./tests/register.mjs qc/ep02-acting/collision-report.mjs [akarRepo] [keluaran.json]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import '../../tests/setup.mjs';
const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const R = path.resolve(process.argv[2] ?? here), out = process.argv[3] ?? path.join(here, 'qc/ep02-acting/collision-report');
const load = (f) => import(path.join(R, f));
const C = await load('src/characters/index.js'), { createCharacter } = await load('src/characters/CharacterFactory.js');
// detektor dan skenario selalu versi sekarang, supaya "sebelum" dan "sesudah" diukur sama
const { collisionSet, inspect, severity } = await load('src/characters/shared/collision.js');
const { SCENARIOS, NAMES, CALM, bond, director } = await load('src/characters/shared/scenarios.js');
const P = await load('src/characters/shared/personality.js');
const found = [], combos = [];
function run(n, label, setup, sec) {
  const a = createCharacter(C[n]).useNatural().usePersonality(7), set = collisionSet(a.ch); bond([a]);
  const step = setup(a), worst = {};
  for (let i = 0; i < sec * 30; i++) {
    step?.(i / 30); a.update(1 / 30);
    for (const h of inspect(a.ch, set)) { const w = (worst[h.type] ??= { excess: 0, frames: 0 }); w.frames++; if (h.excess > w.excess) Object.assign(w, { excess: h.excess, frame: i, t: +(i / 30).toFixed(2) }); }
  }
  for (const [type, w] of Object.entries(worst)) found.push({ character: n, anim: label, type, ...w, severity: severity(w.excess) });
  return Object.keys(worst).length;
}
for (const n of NAMES) {
  run(n, 'idle', () => null, 3);
  for (const id in SCENARIOS) {
    if (SCENARIOS[id].at.some(([, f, x]) => f === 'react' && !P.SCENES[x])) continue;
    combos.push({ n, id, hits: run(n, id, (a) => director([a], id), SCENARIOS[id].length + CALM) });
  }
  for (const id of Object.keys(P.FEAR)) run(n, 'jalan-' + id, (a) => { a.personality.fear(id); a.move(id === 'panic' ? 'panic' : 'walk'); }, 5);
  for (const id of ['feel:thinking', 'grin:laughing', 'feel:happy']) run(n, id, (a) => { const [f, k] = id.split(':'); a.personality[f](k); }, 4);
}
found.sort((a, b) => b.excess - a.excess);
fs.writeFileSync(out + '.json', JSON.stringify({ combos, found }, null, 1));
console.log('temuan', found.length, Object.fromEntries(['parah', 'sedang', 'ringan'].map((s) => [s, found.filter((f) => f.severity === s).length])), 'kombinasi', combos.length);
