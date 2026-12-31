// Stage 04B: 12 skenario evaluasi akting. Satu definisi dipakai acting.html, video, dan test.
export const CALM = 0.8; // detik tenang sebelum stimulus
export const SCENARIOS = {
  strangeSound: { label: 'Mendengar suara aneh', length: 8, at: [[0, 'react', 'strangeSound']] },
  surprise: { label: 'Kaget mendadak', length: 8, at: [[0, 'react', 'surprise']] },
  unexpected: { label: 'Melihat sesuatu tak terduga', length: 8, at: [[0, 'react', 'unexpected']] },
  thinking: { label: 'Berpikir', length: 7, at: [[0, 'feel', 'thinking'], [4.8, 'calm']] },
  nervous: { label: 'Gugup', length: 8, at: [[0, 'fear', 'nervous'], [5, 'calm']] },
  fear4: { label: 'Takut tingkat 4 (afraid)', length: 8, at: [[0, 'fear', 'afraid'], [4.8, 'calm']] },
  fear7: { label: 'Takut tingkat 7 (panic)', length: 9, at: [[0, 'fear', 'panic'], [4.5, 'calm']] },
  happy: { label: 'Senang', length: 7, at: [[0, 'feel', 'happy'], [4.6, 'calm']] },
  smile: { label: 'Tersenyum', length: 6, at: [[0, 'grin', 'gentle'], [4.2, 'calm']] },
  laughing: { label: 'Tertawa', length: 7, at: [[0, 'grin', 'laughing'], [4.4, 'calm']] },
  protect: { label: 'Reaksi melindungi', length: 8, at: [[0, 'react', 'protect']] },
  relief: { label: 'Lega', length: 8, at: [[0, 'fear', 'scared'], [2.8, 'react', 'relief']] },
};
export const NAMES = ['father', 'mother', 'ari', 'lina'];
export const THREAT = { x: 2.2, y: 1, z: 4 };

/** Hubungan keluarga antar karakter yang sedang tampil. */
export function bond(cast) {
  const by = Object.fromEntries(cast.map((a) => [a.ch.def.name, a.ch.object]));
  for (const a of cast) a.personality.family = { ari: by.ari, children: by.lina ?? by.ari, guardian: by.father };
}
/** Jalankan skenario: panggil step(t) tiap frame dengan t detik sejak awal (termasuk masa tenang). */
export function director(cast, id, point = THREAT) {
  const s = SCENARIOS[id]; let next = 0;
  return (t) => {
    while (next < s.at.length && t >= CALM + s.at[next][0]) {
      const [, fn, arg] = s.at[next++];
      for (const a of cast) {
        const p = a.personality;
        if (fn === 'calm') p.calmDown();
        else if (fn === 'react') p.react(arg, a.ch.object.position.clone().add(point));
        else if (fn === 'fear') p.fear(arg, { flee: arg === 'panic' ? a.ch.object.position.clone().add(point) : null });
        else p[fn](arg);
      }
    }
  };
}
