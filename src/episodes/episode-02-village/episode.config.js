import audio from './audio/manifest.js';
// Tahap blockout: lokasi di scenes/, pratinjau di ep02.html. Karakter baru dan timeline belum ada.
import { ari, lina } from '../../characters/index.js';
import { SCENES } from './scenes/index.js';

export default {
  id: 'episode-02-village',
  title: 'Abandoned Village',
  status: 'blockout lokasi',
  characters: [ari, lina],
  environment: [],
  scenes: SCENES,
  audio,
  timeline: [],
  storyEvents: [],
};
