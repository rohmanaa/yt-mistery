// Episode 01 "The Hotel That Never Ends": lokasi Rivermist Hotel.
import { buildExterior } from './env/exterior.js';
import { buildLobby } from './env/lobby.js';
import { buildCorridor } from './env/corridor.js';
import { buildLift, buildSecret404, buildEnding } from './env/story.js';
import { buildRoom307, buildBasement, buildRooftop } from './env/rooms.js';

export const SCENES = {
  exterior: { label: 'Eksterior', build: buildExterior }, lobby: { label: 'Lobi', build: buildLobby }, corridor: { label: 'Lorong', build: buildCorridor },
  lift: { label: 'Ruang lift', build: buildLift }, secret404: { label: 'Pintu 404', build: buildSecret404 }, ending: { label: 'Pintu akhir', build: buildEnding },
  room307: { label: 'Kamar 307', build: buildRoom307 }, basement: { label: 'Basement', build: buildBasement }, rooftop: { label: 'Rooftop', build: buildRooftop },
};
