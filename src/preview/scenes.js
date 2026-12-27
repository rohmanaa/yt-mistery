// Gabungan lokasi pratinjau: panggung validasi + lokasi Episode 01.
import { buildStudio } from './studio.js';
import { buildLab } from './lab.js';
import { buildGallery } from './gallery.js';
import { buildSense } from './sense.js';
import { getEpisode } from '../episodes/EpisodeRegistry.js';

export const episode = getEpisode('episode-01-hotel');

export const SCENES = { studio: { label: 'Karakter', build: buildStudio }, lab: { label: 'Uji animasi', build: buildLab }, ...episode.scenes, sense: { label: 'Indra keenam', build: buildSense }, assets: { label: 'Properti', build: buildGallery } };
