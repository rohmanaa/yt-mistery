// Scene Manager: adegan independen. Daftar adegan dan pemain diberikan oleh aplikasi/episode.
import { createVoxelCharacter, setExpression } from '../characters/shared/CharacterBuilder.js';
import { AnimationController } from '../characters/shared/AnimationController.js';
import { Scene } from './Scene.js';
import { SixthSenseSystem } from '../systems/SixthSenseSystem.js';
import { EffectsManager } from '../systems/EffectsManager.js';

export class SceneManager {
  /** scenes: { id: { label, build, ... } } · cast: daftar definisi karakter */
  constructor(engine, scenes, cast) {
    this.engine = engine;
    this.scenes = scenes;
    this.scene = null;
    this.actors = {};
    this.sense = null;
    this.onSense = () => {};
    this.effects = new EffectsManager(engine);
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
    this.sense?.dispose();
    this.sense = null;
    this.effects.clear();
    this.scene?.exit();
    this.scene?.dispose();
    this.scene = new Scene(id, this.scenes[id]).init(this.engine);
    this.scene.enter();
    this.resetActors();
    this.sense = new SixthSenseSystem({
      anomalies: this.world.anomalies, sensor: this.actors.lina, ally: this.actors.ari,
      onEvent: (type, data) => this.onSense(type, data),
    });
  }
  resetActors(turn = 0) {
    this.sense?.reset();
    this.effects.clear();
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
    const lina = this.actors.lina, step = lina && !lina.paused ? Math.min(0.1, dt * lina.speedScale) : 0;
    this.sense.update(step); // sebelum animasi, agar perintahnya berlaku di frame yang sama
    Object.values(this.actors).forEach((a) => a.update(dt));
    this.effects.update(step, this.sense.focus, this.sense.strength);
  }
}
