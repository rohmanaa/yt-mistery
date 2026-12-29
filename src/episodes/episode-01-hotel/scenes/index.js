// Episode 01 "The Hotel That Never Ends": lokasi Rivermist Hotel.
import { buildExterior } from '../environment/exterior.js';
import { buildLobby } from '../environment/lobby.js';
import { buildCorridor } from '../environment/corridor.js';
import { buildLift, buildSecret404, buildEnding } from '../environment/story.js';
import { withBasementLift, withLift404 } from '../environment/liftCab.js';
import { buildRoom307, buildBasement, buildRooftop } from '../environment/rooms.js';

export const SCENES = {
  exterior: { label: 'Eksterior', build: buildExterior, followTo: [0, 21], rain: 0.12 },
  lobby: { label: 'Lobi', build: buildLobby, followTo: [-1, -5], rain: 0.025 },
  corridor: { label: 'Lorong', build: buildCorridor, followTo: [-0.5, -34], rain: 0.015 },
  lift: { label: 'Ruang lift', build: buildLift, followTo: [-0.6, -3] },
  secret404: { label: 'Pintu 404', build: () => withLift404(buildSecret404()), followTo: [-0.3, -17] },
  ending: { label: 'Pintu akhir', build: buildEnding },
  room307: { label: 'Kamar 307', build: buildRoom307, followTo: [0, -0.2], rain: 0.03 },
  basement: { label: 'Basement', build: (options) => withBasementLift(buildBasement(options)), followTo: [-1, -6] },
  rooftop: { label: 'Rooftop', build: buildRooftop, followTo: [-1, -7], rain: 0.14 },
};
