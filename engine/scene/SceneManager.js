// Scene Manager: adegan independen; daftar adegan diberikan oleh aplikasi/episode.
import { createVoxelCharacter, setExpression } from '../../src/characters/shared/CharacterBuilder.js';
import { AnimationController } from '../../src/characters/shared/AnimationController.js';
import { CAST } from '../../src/characters/index.js';
import { disposeScene } from '../core/assets.js';
export class SceneManager {
  constructor(engine, scenes) {
    this.engine = engine;
    this.scenes = scenes;
    this.actors = {};
    for (const def of CAST) {
      const name = def.name, ch = createVoxelCharacter(def);
      setExpression(ch, 'netral');
      this.actors[name] = new AnimationController(ch);
      engine.scene.add(ch.object);
    }
  }
  load(id) {
    if (this.world) { this.engine.scene.remove(this.world.group, this.lights); disposeScene(this.world.group); disposeScene(this.lights); }
    this.id = id;
    this.world = this.scenes[id][1]({ quality: this.engine.quality });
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
