// Gabungan lokasi pratinjau: panggung validasi + lokasi Episode 01.
import { buildStudio } from './stages/studio.js';
import { buildLab } from './stages/lab.js';
import { buildGallery } from './stages/gallery.js';
import { SCENES as EP01 } from '../episodes/ep01/index.js';

export const SCENES = { studio: ['Karakter', buildStudio], lab: ['Uji animasi', buildLab], ...EP01, assets: ['Properti', buildGallery] };
