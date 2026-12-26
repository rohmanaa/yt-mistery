// Profil reaksi indra keenam per tingkat intensitas. Waktu dalam detik sejak terdeteksi.
export const sense = {
  levels: { weak: 0, medium: 0.4, strong: 0.7 }, // batas bawah intensitas anomali
  reactions: {
    weak: { expression: 'curiga', tense: 0.4, tremor: 0.25, stepBack: 0, warnAt: 2.2, warnFor: 1.6, total: 5,
      line: 'Sebentar, Ari… rasanya ada yang janggal.' },
    medium: { expression: 'khawatir', tense: 0.75, tremor: 0.6, stepBack: 0.2, stepAt: 1.3, warnAt: 2.4, warnFor: 2.2, total: 6.8,
      line: 'Ari, tunggu. Aku merasakan sesuatu di sana.' },
    strong: { expression: 'takut', tense: 1, tremor: 1, stepBack: 0.34, stepAt: 0.9, closeEyes: [2, 3.3], holdHead: [1.9, 3.7], warnAt: 3.9, warnFor: 2.4, total: 8, fatigue: true,
      line: 'Ari… jangan terlalu dekat. Ada yang tidak beres.' },
  },
};
