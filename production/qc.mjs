// QC otomatis atas file MP4 akhir: seluruh film didekode dari awal sampai akhir, lalu diukur.
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { ffmpeg } from './lib.mjs';
import * as audio from '../src/episodes/episode-01-hotel/audio/manifest.js';

const all = (text, re) => [...text.matchAll(re)].map((m) => m.slice(1).map(Number));

export async function qc(file, { edit, info, expected, log, out }) {
  const head = await ffmpeg(['-i', file, '-t', '0.1', '-f', 'null', '-']);
  const video = head.match(/Video: (\w+).*?(\d{3,4})x(\d{3,4}).*?([\d.]+) fps/), sound = head.match(/Audio: (\w+).*?(\d+) Hz, (\w+)/);
  // satu lintasan penuh: rusak/tidaknya, jumlah bingkai, layar hitam, gambar beku, hening, loudness
  const run = await ffmpeg(['-xerror', '-i', file, '-vf', 'blackdetect=d=0.5:pix_th=0.04,freezedetect=n=-60dB:d=4', '-af', 'silencedetect=n=-55dB:d=2,ebur128=peak=true', '-f', 'null', '-']);
  const decoded = +[...run.matchAll(/frame=\s*(\d+)/g)].at(-1)[1];
  const black = all(run, /black_start:([\d.]+) black_end:([\d.]+)/g);
  const freeze = all(run, /freeze_start: ([\d.]+)[\s\S]*?freeze_end: ([\d.]+)/g);
  const silence = all(run, /silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g);
  const summary = run.slice(run.lastIndexOf('Summary:'));
  const loudness = +summary.match(/I:\s+(-?[\d.]+) LUFS/)[1], peak = +summary.match(/Peak:\s+(-?[\d.]+) dBFS/)[1];
  const where = (t) => [...info.marks].reverse().find((m) => t >= m.start)?.id;
  const spans = (list) => list.map(([a, b]) => `${a.toFixed(1)}–${b.toFixed(1)} (${where(a)})`).join(', ') || 'tidak ada';

  await mkdir(path.join(out, 'preview'), { recursive: true });
  await ffmpeg(['-y', '-i', file, '-vf', 'fps=1/4,scale=384:216,drawtext=text=\'%{pts\\:hms}\':fontcolor=yellow:fontsize=16:x=6:y=6,tile=5x6', '-q:v', '4', path.join(out, 'preview', 'sheet-%02d.jpg')])
    .catch(() => ffmpeg(['-y', '-i', file, '-vf', 'fps=1/4,scale=384:216,tile=5x6', '-q:v', '4', path.join(out, 'preview', 'sheet-%02d.jpg')]));

  const voices = Object.keys(audio.voice).length;
  const checks = [
    ['Codec H.264 + AAC', video?.[1] === 'h264' && sound?.[1] === 'aac', `${video?.[1]} / ${sound?.[1]}`],
    [`Resolusi ${edit.width}x${edit.height}`, +video?.[2] === edit.width && +video?.[3] === edit.height, `${video?.[2]}x${video?.[3]}`],
    [`${edit.fps} FPS`, +video?.[4] === edit.fps, video?.[4]],
    ['Track subtitle Indonesia dan Inggris', /Stream #\S+\(ind\): Subtitle/.test(head) && /Stream #\S+\(eng\): Subtitle/.test(head), (head.match(/Subtitle/g) ?? []).length + ' track'],
    ['Semua bingkai ada dan bisa didekode', Math.abs(decoded - expected) <= 2, `${decoded} dari ${expected}`],
    ['Durasi tidak lebih dari 12 menit', expected / edit.fps <= 720, `${Math.floor(expected / edit.fps / 60)}:${String(Math.round(expected / edit.fps % 60)).padStart(2, '0')}`],
    ['Loudness -18 s.d. -14 LUFS', loudness >= -18 && loudness <= -14, `${loudness} LUFS`],
    ['Puncak audio di bawah -0,5 dBFS (tanpa clipping)', peak <= -0.5, `${peak} dBFS`],
    ['Tidak ada error atau warning browser', !log.length, log.slice(0, 5).join(' | ') || 'bersih'],
  ];
  const ok = checks.every((c) => c[1]);
  const report = `# QC ${path.basename(file)}

| Pemeriksaan | Hasil | Nilai |
|---|---|---|
${checks.map(([n, pass, v]) => `| ${n} | ${pass ? 'LOLOS' : 'GAGAL'} | ${String(v).replace(/\|/g, '/')} |`).join('\n')}

## Untuk ditinjau (bukan otomatis gagal; hitam dan hening bisa disengaja)
- Layar hitam ≥ 0,5 dtk: ${spans(black)}
- Gambar diam ≥ 4 dtk: ${spans(freeze)}
- Hening ≥ 2 dtk: ${spans(silence)}

## Voice
${voices ? `${voices} file voice dipakai.` : 'TIDAK ADA FILE VOICE. Dialog tampil sebagai subtitle; lip-sync mengikuti teks dan belum bisa divalidasi terhadap suara.'}

## Susunan film
| Segmen | Mulai (dtk) | Durasi (dtk) |
|---|---|---|
${info.marks.map((m) => `| ${m.id} | ${m.start.toFixed(1)} | ${(m.frames / edit.fps).toFixed(1)} |`).join('\n')}

## Audio yang benar-benar terpakai
${[...new Set(info.clips.map((c) => c.file))].sort().map((f) => `- ${f}: ${info.clips.filter((c) => c.file === f).length}x`).join('\n')}
`;
  const target = path.join(out, `${path.basename(file, '.mp4')}_QC.md`);
  await writeFile(target, report);
  return { ok, file: target, checks };
}
