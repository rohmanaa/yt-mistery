// Scene Manager: hanya berpindah dan memperbarui adegan. Tidak mengenal karakter, sistem, atau episode.
import { Scene } from './Scene.js';

export class SceneManager {
  /** scenes: { id: { label, build, ... } } */
  constructor(engine, scenes = {}) {
    this.engine = engine;
    this.scenes = scenes;
    this.scene = null;
  }
  get id() { return this.scene?.id; }
  get world() { return this.scene?.world; }
  load(id) {
    if (!this.scenes[id]) throw new Error(`adegan tidak dikenal: ${id}`);
    this.unload();
    this.scene = new Scene(id, this.scenes[id]).init(this.engine);
    this.scene.enter();
  }
  unload() {
    this.scene?.exit();
    this.scene?.dispose();
    this.scene = null;
  }
  setCeiling(visible) { [this.world.ceiling].flat().forEach((c) => c && (c.visible = visible)); }
  update(dt, t) { this.scene?.update(dt, t); }
}
