import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { SCENES } = await import('../../src/preview/scenes.js');

test('berkas cahaya hanya pada kualitas tinggi, tanpa menambah lampu, dan ikut lampu yang berkedip', () => {
  for (const id of ['lobby', 'corridor', 'basement']) {
    const lights = (w) => { let n = 0; w.group.traverse((o) => { n += o.isLight ? 1 : 0; }); return n; };
    const high = SCENES[id].build({ quality: 'high' }), low = SCENES[id].build({ quality: 'low' });
    assert.ok(high.group.getObjectByName('berkas-cahaya').children.length > 0, id);
    assert.equal(low.group.getObjectByName('berkas-cahaya').children.length, 0, id);
    assert.equal(lights(high), lights(low), id);
    for (let t = 0; t < 8; t += 0.1) {
      high.update(0.1, t);
      for (const m of high.group.getObjectByName('berkas-cahaya').children) {
        const s = m.material.uniforms.strength.value;
        assert.ok(s >= 0 && s <= 0.2, `${id} ${s}`);
      }
    }
  }
});
