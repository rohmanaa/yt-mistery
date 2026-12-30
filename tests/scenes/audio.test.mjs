import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { EPISODES } = await import('../../src/episodes/EpisodeRegistry.js');
const { manifest, KINDS } = await import('../../tools/audio-manifest.mjs');
const { voiceList } = await import('../../tools/voice-list.mjs');
const { AudioManager } = await import('../../src/systems/AudioManager.js');

const dirs = ['episode-01-hotel', 'episode-02-village', 'episode-03-train'].map((n) => new URL(`../../src/episodes/${n}/audio/`, import.meta.url));

test('tiap episode punya folder audio dan manifest yang sesuai isinya', () => {
  for (const dir of dirs) {
    for (const kind of KINDS) assert.ok(existsSync(new URL(`${kind}/`, dir)), `${dir.pathname}${kind}`);
    assert.equal(readFileSync(new URL('manifest.js', dir), 'utf8'), manifest(dir), 'jalankan: npm run audio');
  }
  for (const e of EPISODES) for (const group of Object.values(e.audio)) for (const url of Object.values(group)) assert.ok(existsSync(fileURLToPath(url)), url);
});

test('daftar voice sama dengan naskah timeline', () => {
  assert.equal(readFileSync(new URL('voice/DAFTAR-VOICE.md', dirs[0]), 'utf8'), voiceList(), 'jalankan: node --import ./tests/register.mjs tools/voice-list.mjs');
});

test('voice yang belum ada tidak membuat galat', () => {
  assert.equal(new AudioManager().voice('ev01_01_ari'), false);
});

test('lembar spotting hanya memakai file yang ada dan waktunya di dalam event', async () => {
  const { episode } = await import('../../src/preview/scenes.js');
  const { cues, beds } = await import('../../src/episodes/episode-01-hotel/audio/cues.js');
  const audio = episode.audio;
  for (const [name] of Object.values(beds)) assert.ok(audio.ambience[name], `ambience ${name}`);
  for (const [id, list] of Object.entries(cues)) {
    const event = episode.timeline.find((e) => e.id === id);
    for (const c of list) {
      assert.ok(c.at < event.duration + (event.squeezed ?? 0), `${id} ${c.at}`); // waktu lembar = sebelum jump cut
      if (c.music?.[0]) assert.ok(audio.music[c.music[0]], c.music[0]);
      if (c.sfx) assert.ok(audio.files[c.sfx[0]], c.sfx[0]);
    }
  }
});

test('musik diingat saat suara masih mati, dan SFX tanpa file tidak galat', () => {
  const a = new AudioManager();
  a.music('theme', 0.4);
  assert.deepEqual(a.song, ['theme', 0.4]);
  assert.equal(a.sfx('tidak-ada'), false);
  a.mix(0.1);
});
