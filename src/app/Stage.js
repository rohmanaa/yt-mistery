// Panggung aplikasi: SceneManager + pemain + indra keenam + efek.
import { createCharacter } from '../characters/CharacterFactory.js';
import { SceneManager } from '../core/SceneManager.js';
import { SixthSenseSystem } from '../systems/SixthSenseSystem.js';
import { EffectsManager } from '../systems/EffectsManager.js';

export class Stage extends SceneManager {
  /** cast: daftar definisi karakter */
  constructor(engine, scenes, cast) {
    super(engine, scenes);
    this.actors = {};
    this.sense = null;
    this.onSense = () => {};
    this.effects = new EffectsManager(engine);
    for (const def of cast) {
      const actor = createCharacter(def);
      this.actors[def.name] = actor;
      engine.scene.add(actor.ch.object);
    }
  }
  load(id) {
    this.sense?.dispose();
    this.sense = null;
    this.effects.clear();
    super.load(id);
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
  update(dt, t) {
    super.update(dt, t);
    const lina = this.actors.lina, step = lina && !lina.paused ? Math.min(0.1, dt * lina.speedScale) : 0;
    this.sense.update(step); // sebelum animasi, agar perintahnya berlaku di frame yang sama
    Object.values(this.actors).forEach((a) => a.update(dt));
    this.effects.update(step, this.sense.focus, this.sense.strength);
  }
}
