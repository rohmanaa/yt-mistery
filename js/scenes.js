// Scene Manager: adegan independen, renderer & asset library dipakai bersama.
import { createVoxelCharacter, setExpression } from './characters.js';
import { AnimationController } from './anim/AnimationController.js';
import { disposeScene } from './assets.js';
import { buildStudio } from './env/studio.js';
import { buildLab } from './env/lab.js';
import { buildExterior } from './env/exterior.js';
import { buildLobby } from './env/lobby.js';
import { buildCorridor } from './env/corridor.js';
import { buildLift, buildSecret404, buildEnding } from './env/story.js';
import { buildGallery } from './env/gallery.js';
import { buildRoom307, buildBasement, buildRooftop } from './env/rooms.js';

export const SCENES = {
  studio: ['Karakter', buildStudio], lab: ['Uji animasi', buildLab], exterior: ['Eksterior', buildExterior], lobby: ['Lobi', buildLobby], corridor: ['Lorong', buildCorridor],
  lift: ['Ruang lift', buildLift], secret404: ['Pintu 404', buildSecret404], ending: ['Pintu akhir', buildEnding], assets: ['Properti', buildGallery],
  room307: ['Kamar 307', buildRoom307], basement: ['Basement', buildBasement], rooftop: ['Rooftop', buildRooftop],
};

export class SceneManager {
  constructor(engine) {
    this.engine = engine;
    this.actors = {};
    for (const name of ['ari', 'lina', 'attendant']) {
      const ch = createVoxelCharacter(name);
      setExpression(ch, 'netral');
      this.actors[name] = new AnimationController(ch);
      engine.scene.add(ch.object);
    }
  }
  load(id) {
    if (this.world) { this.engine.scene.remove(this.world.group, this.lights); disposeScene(this.world.group); disposeScene(this.lights); }
    this.id = id;
    this.world = SCENES[id][1]({ quality: this.engine.quality });
    this.lights = this.engine.applyLook(this.world.look);
    this.engine.scene.add(this.world.group, this.lights);
    this.resetActors();
  }
  resetActors(turn = 0) {
    for (const [name, a] of Object.entries(this.actors)) {
      a.ch.object.visible = !!this.world.spawn[name];
      if (!a.ch.object.visible) { a.reset(); continue; }
      const [x, y, z, ry] = this.world.spawn[name];
      a.ch.object.position.set(x, y, z);
      a.ch.object.rotation.y = a.heading = ry + turn;
      a.reset();
    }
  }
  setCeiling(visible) { [this.world.ceiling].flat().forEach((c) => c && (c.visible = visible)); }
  update(dt, t) {
    this.world.update(dt, t);
    this.world.doors?.forEach((d) => d.update(dt));
    Object.values(this.actors).forEach((a) => a.update(dt));
  }
}
