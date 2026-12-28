import { SCENES } from './scenes/index.js';
import { timeline } from './scripts/timeline.js';
import { storyEvents } from './scripts/storyEvents.js';
import audio from './audio/manifest.js';
import { beds } from './audio/cues.js';
import { cinematics } from './scripts/cinematics.js';
import { roles } from './scripts/characterRoles.js';
import { ari, lina } from '../../characters/index.js';
import { attendant } from './characters/index.js';

export default {
  id: 'episode-01-hotel',
  title: 'The Hotel That Never Ends',
  status: 'validasi aset',
  characters: [ari, lina, attendant],
  environment: ['EN-01', 'EN-02', 'EN-03', 'EN-04', 'EN-05', 'EN-06', 'EN-07', 'EN-08', 'EN-09'], // lihat docs/asset-manifest
  scenes: SCENES, // urutan lokasi; preset kamera (shots) dan cahaya (look) ada di modul environment tiap adegan
  cinematics, // arahan lampu, suara, dan grade per event
  beds, // ambience tiap lokasi (audio/cues.js)
  audio, // dari folder audio/ episode ini; kosong = hujan dan langkah disintesis
  timeline, // kejadian berurutan; lihat scripts/timeline.js
  storyEvents,
  roles,
};
