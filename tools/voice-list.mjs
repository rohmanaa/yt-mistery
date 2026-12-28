// Daftar nama file voice dan naskahnya, dibuat dari timeline Episode 01.
import '../tests/setup.mjs';
import { writeFileSync } from 'node:fs';
const { episode } = await import('../src/preview/scenes.js');
const { voiceLines, senseVoiceId } = await import('../src/systems/StoryDirector.js');

const { anomalies404, anomalies307 } = await import('../src/episodes/episode-01-hotel/scripts/anomalies.js');
const { otherPresenceLine } = await import('../src/characters/shared/otherPresenceState.js');

/** Baris indra keenam: muncul dari reaksi Lina, bukan dari langkah `say` di timeline. */
export const senseList = () => [...anomalies404, ...anomalies307].map((a) => [senseVoiceId(a.id), a.line]).concat([[senseVoiceId('story:otherPresence'), otherPresenceLine]]);

export function voiceList() {
  const rows = episode.timeline.flatMap((e) => [...voiceLines(e)].map(([s, id]) => `| \`${id}.mp3\` | ${s.say[0]} | ${s.say[1]} |`))
    .concat(senseList().map(([id, line]) => `| \`${id}.mp3\` | lina | ${line} |`));
  return `# Daftar voice Episode 01\n\nDibuat oleh \`tools/voice-list.mjs\`. ${rows.length} baris.\n\n| File | Tokoh | Naskah |\n|---|---|---|\n${rows.join('\n')}\n`;
}
if (process.argv[1]?.endsWith('voice-list.mjs')) writeFileSync(new URL('../src/episodes/episode-01-hotel/audio/voice/DAFTAR-VOICE.md', import.meta.url), voiceList());
