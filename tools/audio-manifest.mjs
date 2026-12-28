// Memindai folder audio tiap episode lalu menulis manifest.js. Jalankan setelah menambah file: npm run audio
import { readdirSync, writeFileSync, existsSync } from 'node:fs';

const root = new URL('../src/episodes/', import.meta.url);
const AUDIO = /\.(mp3|ogg)$/i;
export const KINDS = ['voice', 'music', 'ambience', 'sfx'];

export function manifest(dir) {
  const list = (kind) => (existsSync(new URL(`${kind}/`, dir)) ? readdirSync(new URL(`${kind}/`, dir)).filter((f) => AUDIO.test(f)).sort() : []);
  const block = (kind) => `export const ${kind} = {${list(kind).map((f) => `\n  ${JSON.stringify(f.replace(AUDIO, ''))}: url(${JSON.stringify(`${kind}/${f}`)}),`).join('')}${list(kind).length ? '\n' : ''}};\n`;
  return `// Dibuat oleh tools/audio-manifest.mjs (npm run audio). Jangan diedit manual.
const url = (path) => new URL(path, import.meta.url).href;
${KINDS.map(block).join('')}
// ambience dinamai menurut lokasi (corridor.mp3); sfx yang dikenal: rain, footstep, door, senseTone, senseWhisper, senseLow
export default { voice, ambience, files: sfx, music };
`;
}

if (process.argv[1]?.endsWith('audio-manifest.mjs')) {
  for (const e of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const dir = new URL(`${e.name}/audio/`, root);
    if (existsSync(dir)) writeFileSync(new URL('manifest.js', dir), manifest(dir));
  }
}
