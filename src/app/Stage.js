// Panggung aplikasi: SceneManager + pemain + indra keenam + efek.
import { createCharacter } from '../characters/CharacterFactory.js';
import { disposeScene } from '../core/AssetManager.js';
import { createContactShadow } from '../core/contactShadow.js';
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
    this.cast = cast;
    for (const def of cast) this.spawnActor(def);
  }
  spawnActor(def) {
    const actor = createCharacter(def);
    actor.ch.object.add(createContactShadow(actor.ch.object.scale.x));
    this.actors[def.name] = actor;
    this.engine.scene.add(actor.ch.object);
  }
  /** Buang lalu buat ulang semua tokoh: tidak ada sisa state dari putaran sebelumnya. */
  recast() {
    for (const def of this.cast) {
      const old = this.actors[def.name];
      old.reset(); // lepaskan benda yang sedang dipegang ke adegan
      this.engine.scene.remove(old.ch.object);
      disposeScene(old.ch.object);
      this.spawnActor(def);
    }
  }
  /** fresh: pakai tokoh baru (pemutaran cerita). */
  load(id, { fresh = false } = {}) {
    this.sense?.dispose();
    this.sense = null;
    this.effects.clear();
    if (fresh) Object.values(this.actors).forEach((a) => a.drop());
    super.unload(); // benda milik adegan kembali ke pemiliknya sebelum tokoh dibuang
    if (fresh) this.recast();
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
    const ground = this.world.ground; // tangga dan teras: kaki mengikuti tinggi pijakan
    if (ground) for (const a of Object.values(this.actors)) { const p = a.ch.object.position; p.y = ground(p.x, p.z); }
    this.effects.update(step, this.sense.focus, this.sense.strength);
  }
}
