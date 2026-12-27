// Daftar nama file voice dan naskahnya, dibuat dari timeline Episode 01.
import '../tests/setup.mjs';
import { writeFileSync } from 'node:fs';
const { episode } = await import('../src/preview/scenes.js');
const { voiceLines } = await import('../src/systems/StoryDirector.js');

export function voiceList() {
  const rows = episode.timeline.flatMap((e) => [...voiceLines(e)].map(([s, id]) => `| \`${id}.mp3\` | ${s.say[0]} | ${s.say[1]} |`));
  return `# Daftar voice Episode 01\n\nDibuat oleh \`tools/voice-list.mjs\`. ${rows.length} baris.\n\n| File | Tokoh | Naskah |\n|---|---|---|\n${rows.join('\n')}\n`;
}
if (process.argv[1]?.endsWith('voice-list.mjs')) writeFileSync(new URL('../src/episodes/episode-01-hotel/audio/voice/DAFTAR-VOICE.md', import.meta.url), voiceList());
