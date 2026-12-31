// Studio: ID registry unik, referensi episode valid, sumber model ada.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const load = (n) => JSON.parse(fs.readFileSync(`shared/data-registry/${n}-registry.json`, 'utf8'));
test('registry studio konsisten', () => {
  const ids = (n) => { const x = load(n).map((e) => e.id); assert.equal(new Set(x).size, x.length, n); return new Set(x); };
  const ch = ids('character'), env = ids('environment');
  for (const e of load('episode')) {
    e.characters.forEach((c) => assert.ok(ch.has(c), `${e.id}: ${c}`));
    e.environments.forEach((c) => assert.ok(env.has(c), `${e.id}: ${c}`));
  }
  for (const c of load('character')) assert.ok(fs.existsSync(c.model), c.model);
});
