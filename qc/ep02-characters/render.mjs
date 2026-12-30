// Pratinjau karakter EP02 dari model asli. Jalankan: node qc/ep02-characters/render.mjs [--video]
import { open } from './lib.mjs';
import { mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const DIR = import.meta.dirname, PNG = `${DIR}/png`, FRAMES = `${DIR}/.frames`;
await mkdir(PNG, { recursive: true });
const { page, errors, save, close } = await open();
const shot = async (file, fn, arg) => save(`${PNG}/${file}.png`, await page.evaluate(fn, arg));
const NAMES = ['ari', 'lina', 'father', 'mother'];
const LINE = [{ who: 'father', x: -1.35 }, { who: 'mother', x: -0.45 }, { who: 'ari', x: 0.45 }, { who: 'lina', x: 1.35 }];

// jajaran keluarga: kamera, lantai, dan skala sama; empat cahaya
for (const l of ['netral', 'hangat', 'malam', 'horor'])
  await shot(`lineup-${l}`, ([l, list]) => { qc.light(l); qc.cast(list); return qc.view(0, 1.1, 7.6, 0.35); }, [l, LINE]);
await page.evaluate(() => qc.light('netral'));
for (const [n, yaw] of [['samping', Math.PI / 2], ['belakang', Math.PI], ['serong', Math.PI / 5]])
  await shot(`lineup-${n}`, ([list, yaw]) => { qc.cast(list.map((c) => ({ ...c, yaw }))); return qc.view(0, 1.1, 7.6, 0.35); }, [LINE, yaw]);

// per karakter: depan, samping, belakang, 3/4, kepala
for (const who of NAMES) {
  await page.evaluate((w) => qc.cast([{ who: w }]), who);
  for (const [n, yaw] of [['depan', 0], ['samping', Math.PI / 2], ['belakang', Math.PI], ['serong', Math.PI / 4]]) await shot(`${who}-${n}`, (y) => qc.view(y, 1.12, 5.6), yaw);
  await shot(`${who}-wajah`, () => { const b = qc.bounds(0); return qc.view(0.25, b.max.y - 0.35, 2.3, 0.05); });
}

// gerakan: [nama, aksi, detik, ekstra]
const MOVES = [['netral', 'idle', 0.1], ['diam', 'idle', 2.5], ['jalan', 'jalan', 1.2], ['lari', 'lari', 1.1], ['putar', 'kiri', 0.25],
  ['toleh-kiri', 'idle', 1.2, { look: 1 }], ['toleh-kanan', 'idle', 1.2, { look: -1 }], ['dongak', 'idle', 1.2, { head: -0.3 }], ['tunduk', 'idle', 1.2, { head: 0.35 }],
  ['kaget', 'kaget', 0.6], ['takut', 'takut', 1.5], ['duduk', 'idle', 0.5, { sit: true }]];
for (const who of NAMES) for (const [n, action, t, x = {}] of MOVES)
  await shot(`gerak-${who}-${n}`, ([who, action, t, x]) => {
    qc.clearSeats(); qc.cast([{ who }]);
    const a = qc.actors[0], o = a.ch.object;
    a.set(action);
    if (x.look) a.look({ x: x.look * 3, y: 1.5, z: 1 });
    if (x.head) qc.setHeadPose(a.ch, [x.head, 0, 0]);
    qc.advance(t);
    if (x.sit) qc.sit();
    return qc.view(x.sit ? Math.PI / 3 : 0.55, 1.2, 6.4, 0.3, o.position.x, o.position.z);
  }, [who, action, t, x]).catch((e) => { throw new Error(`${who} ${n}: ${e.message}`); });
await page.evaluate(() => qc.clearSeats());

// interaksi tangan di ruang uji
for (const who of NAMES) {
  await shot(`tangan-${who}-pintu`, (w) => { qc.interact(w, 'door'); const a = qc.actors[0]; for (let i = 0; i < 400 && !(a.hand.grip > 0.95); i++) qc.step(1 / 30); qc.step(0.5); return qc.free([-0.9, 2.3, 3.2], [-2.7, 1.2, -0.6]); }, who);
  await shot(`tangan-${who}-benda`, (w) => { qc.interact(w, 'pick'); qc.step(12); return qc.free([5.2, 2.3, -3.2], [2.75, 1.25, 0.3]); }, who);
}
await page.evaluate(() => qc.clearLab());

if (process.argv.includes('--video')) { // pameran gerak keluarga, 15 fps
  await rm(FRAMES, { recursive: true, force: true }); await mkdir(FRAMES);
  await page.evaluate((list) => { qc.light('netral'); qc.cast(list); }, LINE);
  const plan = [[2, () => {}], [2.5, 'gestur'], [2.5, 'melihat sekitar'], [2, 'kaget'], [3, 'takut'], [2.5, 'berpikir'], [3, 'jalan'], [2, 'lari'], [1.5, 'berhenti'], [1.5, 'kiri'], [1.5, 'kanan']];
  let k = 0, hangatAt = 9 * 15;
  for (const [sec, action] of plan) {
    if (typeof action === 'string') await page.evaluate((act) => { for (const a of qc.actors) a.set(a.ch.def.actions.includes(act) ? act : 'idle'); }, action);
    for (let i = 0; i < sec * 15; i++, k++) {
      if (k === hangatAt) await page.evaluate(() => qc.light('hangat'));
      if (k === hangatAt * 2) await page.evaluate(() => qc.light('malam'));
      await save(`${FRAMES}/${String(k).padStart(4, '0')}.png`, await page.evaluate(() => {
        qc.advance(1 / 15);
        const z = qc.actors.reduce((s, a) => s + a.ch.object.position.z, 0) / qc.actors.length;
        return qc.view(0, 1.1, 8, 0.45, 0, z);
      }));
    }
  }
  const { default: ffmpeg } = await import('ffmpeg-static');
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-framerate', '15', '-i', `${FRAMES}/%04d.png`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', `${DIR}/pameran-gerak.mp4`]);
  await rm(FRAMES, { recursive: true, force: true });
}
console.log('error halaman:', errors.length ? errors : 'tidak ada');
await close();
