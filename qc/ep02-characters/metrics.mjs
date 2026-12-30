// QC terukur keluarga EP02: setiap aksi diputar pada model asli, lalu diperiksa kaki, kepala, dan angka tidak sah.
import { open } from './lib.mjs';
import { writeFile } from 'node:fs/promises';

const { page, errors, close } = await open();
const out = await page.evaluate(() => {
  const { THREE, CHARS } = window.qc, res = {};
  for (const who of ['ari', 'lina', 'father', 'mother']) {
    qc.cast([{ who }]);
    const def = CHARS[who], rows = [];
    for (const action of def.actions) {
      qc.cast([{ who }]);
      const a = qc.actors[0], c = a.ch, P = def.anatomy;
      a.set(action);
      let ground = 0, head = 0, nan = false;
      const v = new THREE.Vector3();
      for (let f = 0; f < 120; f++) {
        a.update(1 / 30); c.object.updateMatrixWorld(true);
        for (const s of ['Left', 'Right']) { // titik terendah sol
          const box = new THREE.Box3().setFromObject(c.rig[s + 'Foot']); ground = Math.min(ground, box.min.y);
        }
        // sudut bawah tengkorak (tanpa rambut) diukur terhadap bidang atas torso, hanya di dalam tapak torso
        for (const x of [-1.25 * P.face.jaw, 0, 1.25 * P.face.jaw]) for (const z of [-1.2, 0, 1.2]) {
          v.set(x * P.head.sx, 0, z * P.head.sz).divide(c.head.scale.clone()).multiply(c.head.scale);
          v.set(x, 0, z).applyMatrix4(c.head.matrixWorld); c.rig.Chest.worldToLocal(v);
          if (Math.abs(v.x) < 1.1 * P.torso.w && Math.abs(v.z) < 0.62 * P.torso.d) head = Math.max(head, 2.0 * P.torso.k - (v.y - 0.0) + 0.0);
        }
        for (const j of Object.values(c.rig)) if (!Number.isFinite(j.quaternion.x + j.position.y)) nan = true;
      }
      rows.push({ action, sole: +ground.toFixed(3), chin: +(head * 0.25).toFixed(3), nan });
    }
    qc.cast([{ who }]);
    const b = qc.bounds(0); let meshes = 0, tris = 0;
    qc.actors[0].ch.object.traverse((o) => { if (o.isMesh) { meshes++; tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; } });
    res[who] = { height: +(b.max.y - b.min.y).toFixed(3), meshes, tris, rows };
  }
  return res;
});
await writeFile(new URL('metrics.json', import.meta.url), JSON.stringify(out, null, 1));
for (const [who, r] of Object.entries(out)) {
  console.log(who, 'tinggi', r.height, 'mesh', r.meshes, 'tri', r.tris);
  console.log('  sol terendah', Math.min(...r.rows.map((x) => x.sole)), '| dagu masuk torso maks', Math.max(...r.rows.map((x) => x.chin)), '| NaN', r.rows.some((x) => x.nan));
  console.log('  ', r.rows.filter((x) => x.chin > 0.02 || x.sole < -0.02).map((x) => `${x.action}:${x.sole}/${x.chin}`).join('  '));
}
console.log(errors); await close();
