// Episode 01 "The Hotel That Never Ends": lokasi Rivermist Hotel.
import { buildExterior } from './env/exterior.js';
import { buildLobby } from './env/lobby.js';
import { buildCorridor } from './env/corridor.js';
import { buildLift, buildSecret404, buildEnding } from './env/story.js';
import { buildRoom307, buildBasement, buildRooftop } from './env/rooms.js';

export const SCENES = {
  exterior: ['Eksterior', buildExterior], lobby: ['Lobi', buildLobby], corridor: ['Lorong', buildCorridor],
  lift: ['Ruang lift', buildLift], secret404: ['Pintu 404', buildSecret404], ending: ['Pintu akhir', buildEnding],
  room307: ['Kamar 307', buildRoom307], basement: ['Basement', buildBasement], rooftop: ['Rooftop', buildRooftop],
};
