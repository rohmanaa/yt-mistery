// Subtitle ID dan EN dari teks yang benar-benar tampil di pemutar, jadi waktunya sama dengan animasi dan audio.
const WIDTH = 42;

const wrap = (text) => text.split(' ').reduce((lines, word) => {
  const last = lines.at(-1);
  if (last && `${last} ${word}`.length <= WIDTH) lines[lines.length - 1] = `${last} ${word}`; else lines.push(word);
  return lines;
}, []);
const stamp = (s) => {
  const ms = Math.round(s * 1000), p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

/** captions: [{ start, end, text }] · en: kamus baris Indonesia -> Inggris. Kembalikan { id, en, missing }. */
export function subtitles(captions, en) {
  const missing = new Set();
  const tracks = { id: [], en: [] };
  for (const { start, end, text } of captions) {
    const [, who, line] = text.match(/^([^:“]+): “(.*)”$/s) ?? [null, null, text];
    if (who && !en[line]) missing.add(line);
    for (const [lang, body] of [['id', line], ['en', who ? en[line] ?? line : en[line] ?? line]]) {
      const lines = wrap(who ? `${who === 'Petugas' && lang === 'en' ? 'Attendant' : who}: ${body}` : body);
      // lebih dari dua baris dipecah menjadi beberapa cue berurutan
      const parts = [];
      for (let i = 0; i < lines.length; i += 2) parts.push(lines.slice(i, i + 2).join('\n'));
      const each = (end - start) / parts.length;
      parts.forEach((part, i) => tracks[lang].push([start + i * each, start + (i + 1) * each, part]));
    }
  }
  const srt = (cues) => cues.map(([a, b, t], i) => `${i + 1}\n${stamp(a)} --> ${stamp(b)}\n${t}\n`).join('\n');
  return { id: srt(tracks.id), en: srt(tracks.en), missing: [...missing] };
}
