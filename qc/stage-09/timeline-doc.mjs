// Menulis docs/production/TIMELINE.md dari data. Pakai: node qc/stage-09/timeline-doc.mjs
import { writeFileSync } from 'node:fs';
import { timeline } from '../../src/episodes/episode-01-hotel/scripts/timeline.js';
const LIGHT = { exterior: 'biru malam, lampu hangat', lobby: 'amber hangat', lift: 'amber hangat', corridor: 'amber hangat', room307: 'lampu meja amber, cahaya bulan biru', basement: 'biru dingin, satu lampu berkedip', secret404: 'merah redup, lampu berkedip', ending: 'biru gelap, pintu putih', rooftop: 'biru malam, hujan' };
const NAME = { ari: 'Ari', lina: 'Lina', attendant: 'Petugas' };
const shot = (s) => (typeof s === 'string' ? s : s.follow ? `khusus: wajah/badan ${NAME[s.follow]}` : 'khusus');
const action = (s) => {
  const who = NAME[s.actor];
  if (s.walk) return `${who} ${s.walk[2]}`;
  if (s.set) return `${who}: ${s.set}`;
  if (s.look) return `${who} menatap`;
  if (s.pick) return `${who} mengambil buku`;
  if (s.tryDoor) return `${who} mencoba gagang`;
  if (s.sense) return `anomali ${s.sense} aktif`;
  if (s.otherPresence) return 'Other Presence';
  if (s.world) return `kejadian ${s.world}`;
  if (s.visible) return `${NAME[s.visible[0]]} disembunyikan`;
  return '';
};
let out = '# Timeline Episode 01\n\nDibuat dari `scripts/timeline.js` oleh `qc/stage-09/timeline-doc.mjs`; jangan diedit manual.\n';
for (const e of timeline) {
  out += `\n## ${e.id} · ${e.sc} · ${e.title}\n\nLokasi: \`${e.scene}\` · Durasi: ${e.duration} dtk · Cahaya: ${LIGHT[e.scene]} · Suara: ${e.sound}${e.trigger ? ` · Pemicu: ${e.trigger}` : ''}\n\n| Detik | Shot | Aksi | Dialog |\n|---|---|---|---|\n`;
  let n = 0, current = '';
  for (const s of [...e.steps].sort((a, b) => a.at - b.at)) {
    if (s.shot) current = `${e.id}-S${String(++n).padStart(2, '0')} (${shot(s.shot)})`;
    const act = action(s), line = s.say ? `${NAME[s.say[0]]}: ${s.say[1]}` : '';
    if (act || line || s.shot) out += `| ${s.at} | ${current} | ${act} | ${line} |\n`;
  }
}
out += `\nTotal: ${timeline.reduce((a, e) => a + e.duration, 0)} detik. Storyboard merencanakan 8–10 menit; bagian di luar EV-05 dan EV-07 baru beat ringkas.\n`;
writeFileSync('docs/production/TIMELINE.md', out);
