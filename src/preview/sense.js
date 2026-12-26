// Adegan uji indra keenam: lorong pendek dengan satu sumber anomali (pintu tua di ujung).
import { Builder } from '../core/AssetManager.js';
import { createVoxelDoor, createVoxelLamp, createVoxelFurniture as furn } from '../components/environment/builders.js';

export const SENSE_PRESETS = { none: 0, weak: 0.25, medium: 0.55, strong: 0.9 };
export const SENSE_PATH = { start: [0.7, 4.5], near: [0.5, -1.6], far: [0.7, 4.8], source: [0, -3.2] };

export function buildSense() {
  const b = new Builder();
  b.box('floorWood', 9, 0.4, 13, 0, -0.2, 1).box('wallpaper', 9, 5, 0.4, 0, 2.5, -4.2);
  for (const s of [-1, 1]) b.box('wallpaper', 0.4, 5, 13, s * 4.5, 2.5, 1).box('woodDark', 0.15, 1.4, 13, s * 4.25, 0.7, 1);
  b.box('carpet', 2.4, 0.04, 12, 0, 0.02, 1);
  createVoxelDoor(b, 0, 0, -3.95, { w: 1.8, h: 3.4 });
  furn(b, 'chair', -3, -2.6, { ry: 0.7 });
  createVoxelLamp(b, 'wall', -4.2, 3, 1, { intensity: 9 });
  createVoxelLamp(b, 'wall', 4.2, 3, 3.5, { intensity: 9 });
  const [sx, sz] = SENSE_PATH.source;
  return {
    group: b.build(), update: () => {},
    look: { bg: 0x07070c, fog: [0x120d10, 0.02], hemi: [0xcdd6f0, 0x1c1620, 1.1], sun: null, exposure: 1.1, bloom: 0.35 },
    spawn: { ari: [-0.7, 0, 3.6, Math.PI], lina: [SENSE_PATH.start[0], 0, SENSE_PATH.start[1], Math.PI], attendant: null },
    anomalies: [{ id: 'pintu-tua', position: [sx, 0, sz], intensity: SENSE_PRESETS.medium, radius: 4.5, cooldown: 6, indicator: true }],
    shots: {
      wide: { from: [3.8, 3.6, 8.4], look: [-0.2, 1, -0.6], fov: 46 },
      samping: { from: [4.1, 2.2, 0.8], look: [-1, 1.1, 0.4], fov: 56 },
      'wajah Lina': { follow: 'lina', offset: [-1.5, 0.35, -2.1], fov: 30 },
      sumber: { from: [1.3, 2.3, 5.2], look: [0, 1.4, -3.2], fov: 34 },
    },
  };
}
