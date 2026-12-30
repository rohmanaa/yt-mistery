// Produksi Episode 01: satu perintah -> satu MP4. Jalankan: npm run produce  (Windows: PRODUCE_EP01.bat)
//   --only EV-05,title   render segmen tertentu saja (uji cepat; hasil diberi nama _UJI)
//   --scale 0.5          resolusi uji
//   --fps 15             preview cepat: simulasi tetap 30 fps, gambar ditulis tiap frame ke-2
//   --subtitle           hanya buat EP01_ID.srt dan EP01_EN.srt (tanpa video)
//   --bakar              tanam teks Indonesia di gambar (default: track subtitle yang bisa dipilih)
//   --force              abaikan segmen yang sudah jadi
//   --redo EV-05,title   render ulang segmen itu saja, pakai hasil lama untuk yang lain
//   --preview            hanya frame sampel tiap 4 detik ke output/preview-cepat (tanpa video)
import { mkdir, readFile, writeFile, rename, rm, stat, readdir, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

import { createHash } from 'node:crypto';
import path from 'node:path';
import { ROOT, serve, openBrowser, openPage, ffmpeg, FFMPEG } from './lib.mjs';
import { qc } from './qc.mjs';
import { subtitles } from './subtitles.mjs';

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? fallback : process.argv[i + 1]; };
const edit = JSON.parse(await readFile(path.join(ROOT, 'production/config/episode01.edit.json')));
const audioConfig = JSON.parse(await readFile(path.join(ROOT, 'production/config/episode01.audio.json')));
const scale = +arg('scale', 1), only = arg('only')?.split(','), force = process.argv.includes('--force');
if (process.argv.includes('--bakar')) edit.burn = true; // teks Indonesia ditanam di gambar
const en = JSON.parse(await readFile(path.join(ROOT, 'production/config/subtitles.en.json')));
const redo = arg('redo')?.split(','), preview = process.argv.includes('--preview');
edit.width = Math.round(edit.width * scale / 2) * 2; edit.height = Math.round(edit.height * scale / 2) * 2;
edit.subtitle = { size: Math.round(edit.subtitle.size * scale), bottom: Math.round(edit.subtitle.bottom * scale) };
if (only) edit.segments = edit.segments.filter((s) => only.includes(s.id));

const every = arg('fps') ? Math.round(edit.fps / +arg('fps')) : 1, outFps = edit.fps / every;
const out = path.join(ROOT, 'output'), work = path.join(out, scale === 1 && every === 1 ? 'work' : `work-${scale}-${outFps}`);
await mkdir(work, { recursive: true });
if (!FFMPEG) { console.error('ffmpeg tidak ditemukan. Jalankan "npm install" atau pasang ffmpeg.'); process.exit(1); }

/** Sidik jari isi film: segmen lama dipakai ulang hanya bila source, konfigurasi, dan harness belum berubah. */
async function fingerprint() {
  const hash = createHash('sha1').update(JSON.stringify(edit));
  const walk = async (dir) => {
    for (const e of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== '_cadangan') await walk(p); } else hash.update(e.name).update(await readFile(p));
    }
  };
  await walk(path.join(ROOT, 'src')); await walk(path.join(ROOT, 'styles'));
  for (const f of ['index.html', 'production/harness.js']) hash.update(await readFile(path.join(ROOT, f)));
  return hash.digest('hex').slice(0, 10);
}
const key = await fingerprint(), started = Date.now(), log = [];
const elapsed = () => `${Math.floor((Date.now() - started) / 60000)} mnt`;
const server = await serve(), browser = await openBrowser();

async function studio() {
  const page = await openPage(browser, `${server.url}/index.html?render`, edit, log);
  await page.waitForFunction('window.studio?.manager.world');
  await page.addScriptTag({ path: path.join(ROOT, 'production/harness.js') });
  await page.evaluate((e) => window.pv.setup(e), edit);
  await page.waitForTimeout(400);
  return page;
}

if (preview) {
  const dir = path.join(out, 'preview-cepat');
  await mkdir(dir, { recursive: true });
  let n = 0;
  for (const [order, segment] of edit.segments.entries()) {
    const page = await studio();
    await page.evaluate(([s, o]) => window.pv.begin(s, o), [segment, order]);
    for (let i = 0; await page.evaluate(() => window.pv.next(false)); i++) {
      if (i % (4 * edit.fps) !== 2 * edit.fps) continue;
      await page.evaluate(() => window.pv.render());
      await page.screenshot({ type: 'jpeg', quality: 85, path: path.join(dir, `f${String(++n).padStart(4, '0')}.jpg`) });
    }
    await page.close();
    console.log(`${segment.id}: s.d. frame sampel ${n}`);
  }
  await ffmpeg(['-y', '-i', path.join(dir, 'f%04d.jpg'), '-vf', 'scale=384:216,tile=5x6', '-q:v', '4', path.join(dir, 'lembar-%02d.jpg')]);
  console.log(log.slice(0, 5).join('\n') || 'browser bersih');
  await browser.close();
  server.close();
  process.exit(0);
}

// ---------- 1. audio ----------
console.log('[1/4] Mencampur audio seluruh episode…');
const master = path.join(work, `master-${key}.wav`), meta = path.join(work, `audio-${key}.json`);
let info;
// --audio-lama: pakai campuran terakhir (hanya bila dialog, SFX, musik, dan durasi tidak berubah)
if (process.argv.includes('--audio-lama')) {
  const last = (await readdir(work)).filter((f) => f.startsWith('master-')).sort().at(-1)?.slice(7, -4);
  if (last) { await copyFile(path.join(work, `master-${last}.wav`), master); await copyFile(path.join(work, `audio-${last}.json`), meta); }
}
if (!force && existsSync(master) && existsSync(meta)) info = JSON.parse(await readFile(meta));
else {
  const page = await studio();
  info = await page.evaluate(([e, c]) => window.pv.audio(e, c), [edit, audioConfig]);
  const parts = [];
  for (let at = 0; at < info.bytes; at += 6_000_000) parts.push(Buffer.from(await page.evaluate(([a, n]) => window.pv.chunk(a, n), [at, 6_000_000]), 'base64'));
  await page.close();
  const raw = path.join(work, 'mix.f32'), pcm = ['-f', 'f32le', '-ar', String(audioConfig.sampleRate), '-ac', '2', '-i', raw];
  await writeFile(raw, Buffer.concat(parts));
  const m = audioConfig.master, target = `I=${m.loudness}:TP=${m.truePeak}:LRA=${m.range}`;
  const first = JSON.parse((await ffmpeg([...pcm, '-af', `loudnorm=${target}:print_format=json`, '-f', 'null', '-'])).match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
  const measured = `measured_I=${first.input_i}:measured_TP=${first.input_tp}:measured_LRA=${first.input_lra}:measured_thresh=${first.input_thresh}:offset=${first.target_offset}`;
  // gain tetap (linear) bila puncaknya muat, supaya dinamika dan keheningan tidak diratakan; limiter menjaga puncak
  const gain = m.loudness - +first.input_i, limit = (10 ** ((m.truePeak - 0.5) / 20)).toFixed(4);
  await ffmpeg(['-y', ...pcm, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=${limit}:level=false`, '-ar', String(audioConfig.sampleRate), '-c:a', 'pcm_s16le', master]);
  info.mix = { measuredBefore: measured, gainDb: +gain.toFixed(2) };
  await writeFile(meta, JSON.stringify(info, null, 1));
}
console.log(`      ${info.seconds.toFixed(1)} detik audio, ${info.clips.length} klip (${elapsed()})`);

// subtitle dibuat sebelum gambar, supaya baris yang belum diterjemahkan ketahuan lebih awal
const subs = subtitles(info.captions, en), srt = { id: path.join(out, 'EP01_ID.srt'), en: path.join(out, 'EP01_EN.srt') };
if (subs.missing.length) { console.error(`Terjemahan Inggris belum ada untuk:\n- ${subs.missing.join('\n- ')}\nTambahkan di production/config/subtitles.en.json.`); process.exit(1); }
await writeFile(srt.id, subs.id);
await writeFile(srt.en, subs.en);
if (process.argv.includes('--subtitle')) { console.log(`Subtitle: ${srt.id}\n          ${srt.en}`); await browser.close(); server.close(); process.exit(0); }

// ---------- 2. gambar, per segmen supaya bisa dilanjutkan ----------
console.log('[2/4] Merender gambar…');
const videos = [];
let previous = null;
for (const [order, segment] of edit.segments.entries()) {
  let file = path.join(work, `${String(order).padStart(2, '0')}-${segment.id}-${key}.mp4`);
  if (redo && !redo.includes(segment.id)) {
    const old = (await readdir(work)).filter((f) => f.startsWith(`${String(order).padStart(2, '0')}-${segment.id}-`) && f.endsWith('.mp4') && !f.includes('partial'));
    if (old.length) file = path.join(work, old.sort().at(-1));
  }
  const last = file.replace('.mp4', '.jpg');
  videos.push(file);
  if (!force && existsSync(file) && existsSync(last)) { console.log(`      ${segment.id}: sudah ada`); previous = last; continue; }
  const page = await studio();
  const total = await page.evaluate(([s, o]) => window.pv.begin(s, o), [segment, order]);
  if (segment.in?.type === 'dissolve' && previous) await page.evaluate((u) => window.pv.setStill(u), `data:image/jpeg;base64,${(await readFile(previous)).toString('base64')}`);
  const dissolve = Math.round((segment.in?.seconds ?? 0) * edit.fps);
  const partial = file.replace('.mp4', '.partial.mp4');
  let frame = null;
  await ffmpeg(['-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(outFps), '-i', '-', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', edit.preset, '-crf', String(edit.crf),
    '-color_range', 'tv', '-g', String(Math.round(outFps * 2)), '-video_track_timescale', '90000', partial], {
    input: async (stdin) => {
      try {
        for (let i = 0; await page.evaluate((still) => window.pv.next(still), !!previous && i <= dissolve); i++) {
          if (i % every) continue;
          await page.evaluate(() => window.pv.render());
          frame = await page.screenshot({ type: 'jpeg', quality: 95 });
          if (!stdin.write(frame)) await new Promise((r) => stdin.once('drain', r));
          if (i % 150 === 0) console.log(`      ${segment.id}: ${i}/${total} (${elapsed()})`);
        }
      } catch (e) { log.push(`render ${segment.id}: ${e.message}`); }
      stdin.end();
    },
  });
  if (log.some((l) => l.startsWith(`render ${segment.id}`))) throw new Error(log.at(-1));
  await rename(partial, file);
  await writeFile(last, frame);
  previous = last;
  await page.close();
}
await browser.close();
server.close();

// ---------- 3. gabungkan ----------
console.log('[3/4] Menggabungkan video dan audio…');
const list = path.join(work, 'concat.txt');
await writeFile(list, videos.map((v) => `file '${v.replace(/\\/g, '/')}'`).join('\n'));
const name = only || scale !== 1 || every > 1 ? edit.output.replace('.mp4', '_UJI.mp4') : edit.output;
const final = path.join(out, name);
// ditulis dulu sebagai berkas sementara; nama FINAL hanya diberikan bila QC lolos
const draft = path.join(work, name);
await ffmpeg(['-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', master, '-i', srt.id, '-i', srt.en, '-map', '0:v', '-map', '1:a', '-map', '2', '-map', '3',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-c:s', 'mov_text',
  '-metadata:s:a:0', 'language=ind', '-metadata:s:s:0', 'language=ind', '-metadata:s:s:0', 'title=Indonesia', '-metadata:s:s:1', 'language=eng', '-metadata:s:s:1', 'title=English',
  '-disposition:s:0', edit.burn ? '0' : 'default', '-disposition:s:1', '0', '-movflags', '+faststart', draft]);
await ffmpeg(['-y', '-i', master, '-c:a', 'pcm_s16le', path.join(out, 'EP01_master_audio.wav')]);

// ---------- 4. QC: memutar ulang seluruh file hasil ----------
console.log('[4/4] QC: memutar seluruh film…');
const expected = info.marks.reduce((n, m) => n + Math.ceil(m.frames / every), 0);
const report = await qc(draft, { edit: { ...edit, fps: outFps }, info: every > 1 ? { ...info, marks: info.marks.map((m) => ({ ...m, frames: Math.ceil(m.frames / every) })) } : info, expected, log, out });
const delivered = report.ok ? final : final.replace('.mp4', '_GAGAL-QC.mp4');
await rm(final, { force: true }); // hasil lama tidak boleh terlihat seperti hasil kali ini
await rename(draft, delivered);
await writeFile(path.join(out, 'EP01_render_manifest.json'), JSON.stringify({ video: path.basename(delivered), lolosQC: report.ok, burn: edit.burn, segmen: info.marks, subtitle: ['EP01_ID.srt', 'EP01_EN.srt'] }, null, 1));
await writeFile(path.join(out, 'EP01_render.log'), log.join('\n') || 'tidak ada error browser');
console.log(`\nSelesai dalam ${elapsed()}.\nVideo : ${delivered}  (${((await stat(delivered)).size / 1048576).toFixed(0)} MB)\nQC    : ${report.file}  -> ${report.ok ? 'LOLOS' : 'ADA MASALAH, lihat laporan'}`);
process.exit(report.ok ? 0 : 2);
