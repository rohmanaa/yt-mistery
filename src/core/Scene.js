// Siklus hidup satu adegan. `def.build` membuat dunianya; renderer dan engine dipakai bersama.
import { disposeScene } from './AssetManager.js';

export class Scene {
  constructor(id, def) { this.id = id; this.def = def; this.world = null; this.lights = null; }
  init(engine) {
    this.engine = engine;
    this.world = this.def.build({ quality: engine.quality });
    this.lights = engine.applyLook(this.world.look);
    return this;
  }
  enter() { this.engine.scene.add(this.world.group, this.lights); }
  update(dt, t) {
    this.world.update(dt, t);
    this.world.doors?.forEach((d) => d.update(dt));
  }
  exit() { this.engine.scene.remove(this.world.group, this.lights); }
  dispose() {
    if (!this.world) return;
    disposeScene(this.world.group); disposeScene(this.lights);
    this.world = this.lights = null;
  }
}
