import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { addRain } = await import('../../src/episodes/episode-01-hotel/environment/rain.js');

const matrices = (mesh) => [...mesh.instanceMatrix.array];
function make(options) {
  const group = new THREE.Group(), update = addRain(group, 200, 20, 20, 20, 0, options);
  return { update, rain: group.getObjectByName('hujan'), splash: group.getObjectByName('cipratan') };
}

test('hujan dan cipratan hanya bergantung pada waktu (aman untuk ulang dan seek)', () => {
  const opts = { splash: { y: 0.04, count: 50 } };
  const a = make(opts), b = make(opts);
  for (let i = 0; i < 30; i++) a.update(1 / 30);
  b.update(1);
  matrices(a.rain).forEach((v, i) => assert.ok(Math.abs(v - matrices(b.rain)[i]) < 1e-3));
  matrices(a.splash).forEach((v, i) => assert.ok(Math.abs(v - matrices(b.splash)[i]) < 1e-3));
});

test('tidak ada tetes di bawah atap dan tidak ada riak di daerah terlarang', () => {
  const r = make({ shelter: (x) => (x < 0 ? 100 : 0), splash: { y: 0.04, count: 80, allow: (x) => x >= 0 } });
  r.update(0.4);
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  for (const [mesh, axis] of [[r.rain, 'y'], [r.splash, 'x']]) for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, m); m.decompose(p, q, s);
    if (p.x < -0.01) assert.ok(Math.abs(s[axis]) < 1e-6, `${mesh.name} ${i}`);
  }
});
