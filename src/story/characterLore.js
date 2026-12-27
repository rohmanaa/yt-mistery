// Pintu masuk tunggal untuk semua episode. Impor dari sini, jangan menyalin profil ke naskah episode.
import { profile as ariProfile } from '../characters/ari/ari.config.js';
import { abilities as ariAbilities } from '../characters/ari/behavior/AriAbilities.js';
import { acting as ariAnimation } from '../characters/ari/animation/AriAnimation.js';
import { profile as linaProfile } from '../characters/lina/lina.config.js';
import { abilities as linaAbilities } from '../characters/lina/behavior/LinaAbilities.js';
import { acting as linaAnimation } from '../characters/lina/animation/LinaAnimation.js';
export { abilityRules } from './abilityRules.js';
export { relationshipRules } from './relationshipRules.js';

export const protagonists = {
  ari: { ...ariProfile, abilities: ariAbilities, animation: ariAnimation },
  lina: { ...linaProfile, abilities: linaAbilities, animation: linaAnimation },
};

export const seriesRules = {
  series: 'Cinematic Voxel Mystery',
  recurring: ['ari', 'lina'],
  perEpisode: ['lokasi misterius baru', 'karakter pendukung baru', 'aset lingkungan baru', 'misteri utama baru', 'petunjuk fisik dan supranatural baru'],
  supporting: 'Karakter pendukung hanya untuk episodenya, kecuali sengaja dimunculkan lagi.',
  consistency: 'Kemampuan dan kepribadian Ari dan Lina konsisten di semua episode.',
  design: 'Desain voxel yang sudah disetujui (pakaian, warna, proporsi, rambut, aset) tidak diubah.',
};
