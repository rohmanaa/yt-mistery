import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { episode } from '../../src/preview/scenes.js';
import { subtitles } from '../../production/subtitles.mjs';

const en = JSON.parse(readFileSync('production/config/subtitles.en.json'));
const edit = JSON.parse(readFileSync('production/config/episode01.edit.json'));

test('setiap baris dialog punya terjemahan Inggris', () => {
  const lines = episode.timeline.flatMap((e) => e.steps.filter((s) => s.say).map((s) => s.say[1]));
  assert.deepEqual(lines.filter((l) => !en[l]), []);
});
test('SRT: paling banyak dua baris per cue', () => {
  const out = subtitles([{ start: 1, end: 9, text: 'Ari: “Denahnya punya garis turun dari 307 ke ruang bawah.”' }], en);
  assert.ok(out.id.startsWith('1\n00:00:01,000 --> '));
  for (const block of `${out.id}\n${out.en}`.split('\n\n').filter(Boolean)) assert.ok(block.trim().split('\n').length <= 4, block);
});
test('disclaimer berada setelah hook dan sebelum cerita', () => {
  const ids = edit.segments.map((s) => s.id);
  assert.ok(ids.indexOf('EV-00') < ids.indexOf('disclaimer') && ids.indexOf('disclaimer') < ids.indexOf('EV-01'));
  assert.ok(en[edit.segments.find((s) => s.id === 'disclaimer').text]);
});
