import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
const { createSilhouette } = await import('../../src/episodes/episode-01-hotel/entities/silhouette.js');

test('bentuk: siluet jendela hanya kepala dan bahu; siluet atap berdiri utuh bergaris tepi', () => {
  const bust = createSilhouette({ bust: true }), full = createSilhouette({ rim: 0x9dbdf0 });
  const parts = (g) => g.children[0].children;
  assert.equal(parts(bust).length, 4);
  // tidak ada dua balok terpisah (kaki) di bagian bawah siluet jendela
  assert.ok(parts(bust).filter((m) => m.position.y < 0.5).every((m) => m.position.x === 0 && m.scale.x > 1));
  assert.equal(parts(full).filter((m) => m.material.side === THREE.BackSide).length, 6);
});
