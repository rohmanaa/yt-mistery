// Indra keenam: halus dan misterius, bukan kekuatan tanpa batas. Batasan ada di story/abilityRules.js.
// Other Presence BUKAN kemampuan Lina: pengaruh asing atas dirinya (lihat behavior/EyeStates.js).
export const abilities = {
  special: 'Sixth Sense (intuisi luar biasa)',
  supernatural: [
    { id: 'anomalySense', name: 'Anomaly Sense', description: 'Merasakan tempat, benda, atau situasi yang tidak wajar.', examples: ['ruangan yang seharusnya tidak ada', 'lorong dengan ruang yang janggal', 'benda yang terkait kejadian misterius'] },
    { id: 'presenceDetection', name: 'Presence Detection', description: 'Kadang merasakan kehadiran entitas tak terlihat; tidak selalu tahu apa atau di mana.' },
    { id: 'echoPerception', name: 'Echo Perception', description: 'Sesekali mendengar suara, bisikan, langkah, atau gema yang tidak didengar orang lain.' },
    { id: 'memoryEcho', name: 'Memory Echo', description: 'Kesan singkat dan terpotong tentang kejadian lampau dari benda atau tempat; bukan rekaman yang bisa diandalkan.' },
    { id: 'dangerIntuition', name: 'Danger Intuition', description: 'Kadang merasakan bahaya sebelum terlihat; peringatan, bukan ramalan pasti.' },
  ],
};
