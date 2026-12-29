// Panggung aplikasi: SceneManager + pemain + indra keenam + efek.
import * as THREE from 'three';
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
    // satu lampu pembuat bayangan untuk ruang dalam (adegan tanpa matahari), mengikuti para tokoh
    this.key = new THREE.SpotLight(0xffe0bd, 0, 9, 0.8, 0.9, 1.3);
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.bias = -0.0008; this.key.shadow.normalBias = 0.03;
    engine.scene.add(this.key, this.key.target);
  }
  updateKeyShadow() {
    const look = this.world.look, on = !!look && !look.sun && look.keyShadow !== 0 && this.engine.quality !== 'low';
    const cast = Object.values(this.actors).map((a) => a.ch.object).filter((o) => o.visible);
    this.key.intensity = on && cast.length ? look.keyShadow ?? 15 : 0;
    this.key.castShadow = this.key.intensity > 0;
    if (!this.key.intensity) return;
    const c = cast.reduce((sum, o) => sum.add(o.position), new THREE.Vector3()).divideScalar(cast.length);
    this.key.position.set(c.x + 1.4, c.y + 3.5, c.z + 1.2);
    this.key.target.position.set(c.x, c.y + 0.5, c.z);
    this.key.color.set(look.faceFill?.[0] ?? 0xffe0bd);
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
    for (const a of Object.values(this.actors)) if (a.climb) { // anak tangga di balik pintu putih
      const p = a.ch.object.position; p.y = Math.max(0, a.climb.z0 - p.z) * a.climb.slope;
    }
    this.updateKeyShadow();
    this.effects.update(step, this.sense.focus, this.sense.strength);
  }
}
