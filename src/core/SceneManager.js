// Scene Manager: adegan independen. Daftar adegan dan pemain diberikan oleh aplikasi/episode.
import { createVoxelCharacter, setExpression } from '../characters/shared/CharacterBuilder.js';
import { AnimationController } from '../characters/shared/AnimationController.js';
import { Scene } from './Scene.js';

export class SceneManager {
  /** scenes: { id: { label, build, ... } } · cast: daftar definisi karakter */
  constructor(engine, scenes, cast) {
    this.engine = engine;
    this.scenes = scenes;
    this.scene = null;
    this.actors = {};
    for (const def of cast) {
      const ch = createVoxelCharacter(def);
      setExpression(ch, 'netral');
      this.actors[def.name] = new AnimationController(ch);
      engine.scene.add(ch.object);
    }
  }
  get id() { return this.scene?.id; }
  get world() { return this.scene?.world; }
  load(id) {
    this.scene?.exit();
    this.scene?.dispose();
    this.scene = new Scene(id, this.scenes[id]).init(this.engine);
    this.scene.enter();
    this.resetActors();
  }
  resetActors(turn = 0) {
    for (const [name, a] of Object.entries(this.actors)) {
      const spawn = this.world.spawn[name];
      a.ch.object.visible = !!spawn;
      if (!spawn) { a.reset(); continue; }
      const [x, y, z, ry] = spawn;
      a.ch.object.position.set(x, y, z);
      a.ch.object.rotation.y = a.heading = ry + turn;
      a.reset();
    }
  }
  setCeiling(visible) { [this.world.ceiling].flat().forEach((c) => c && (c.visible = visible)); }
  update(dt, t) {
    this.scene.update(dt, t);
    Object.values(this.actors).forEach((a) => a.update(dt));
  }
}
