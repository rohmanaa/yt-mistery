import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { CinematicDirector, sample, validateCue } = await import('../../src/cinematic/CinematicDirector.js');
const { episode } = await import('../../src/preview/scenes.js');

test('cue episode sah dan hanya memakai channel yang ada', async () => {
  const { buildCorridor } = await import('../../src/episodes/episode-01-hotel/environment/corridor.js');
  const names = ['audio.ambience', 'audio.drone', 'post.vignette', 'post.grain', ...Object.keys(buildCorridor({ quality: 'high' }).channels)];
  for (const cue of episode.cinematics) {
    assert.deepEqual(validateCue(cue, episode.timeline.find((e) => e.id === cue.event).duration), []);
    for (const name of Object.keys(cue.tracks)) assert.ok(names.includes(name), name);
  }
});

test('nilai hanya bergantung pada waktu, dan reset mengembalikan keadaan normal', () => {
  let value = 1;
  const warnings = [];
  const d = new CinematicDirector({ warn: (w) => warnings.push(w), channels: { x: { rest: 1, set: (v) => { value = v; } } },
    cues: [{ id: 'A', event: 'E', tracks: { x: [[2, 1], [4, 0]], hilang: [[0, 1]] } }, { id: 'B', event: 'E', tracks: { x: [[5, 1], [3, 0]] } }] });
  d.load({ id: 'E', duration: 10 });
  d.apply(3); assert.equal(value, 0.5);
  d.apply(9); d.apply(3); assert.equal(value, 0.5);
  d.reset(); assert.equal(value, 1);
  assert.equal(warnings.filter((w) => w.includes('ditolak')).length, 1);
  assert.equal(warnings.filter((w) => w.includes('hilang')).length, 1);
  assert.equal(sample([[1, 2], [3, 4]], 0), 2);
});
