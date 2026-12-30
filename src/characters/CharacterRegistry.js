// Daftar karakter. Urutan CAST = urutan pembuatan di panggung, jadi jangan diurutkan ulang sembarangan.
import { ari } from './ari/ari.config.js';
import { lina } from './lina/lina.config.js';
import { attendant } from './attendant/attendant.config.js';
import { father } from './father/father.config.js';
import { mother } from './mother/mother.config.js';

export { ari, lina, attendant, father, mother };
export const CAST = [ari, lina, attendant];
// Keluarga Episode 02. Sengaja terpisah dari CAST supaya panggung Episode 01 tidak berubah.
export const FAMILY = [ari, lina, father, mother];
