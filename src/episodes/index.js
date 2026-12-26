// Registry episode. Episode baru cukup ditambahkan di sini; core tidak perlu diubah.
import hotel from './episode-01-hotel/index.js';
import village from './episode-02-village/episode.config.js';
import train from './episode-03-train/episode.config.js';

export const EPISODES = [hotel, village, train];
export const getEpisode = (id) => EPISODES.find((e) => e.id === id);
