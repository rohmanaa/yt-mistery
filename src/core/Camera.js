// Camera Director: sembilan jenis shot, gerak halus tanpa guncangan.
import * as THREE from 'three';

export const SHOT_LABELS = { establishing: 'Establishing', wide: 'Wide', medium: 'Medium', closeup: 'Close-up', ots: 'Over-shoulder', tracking: 'Tracking', dolly: 'Dolly', static: 'Static', topdown: 'Top-down' };
const ease = (k) => k * k * (3 - 2 * k);

export class CameraDirector {
  constructor(engine) { this.engine = engine; this.look = new THREE.Vector3(); this.a = new THREE.Vector3(); this.b = new THREE.Vector3(); }
  cut(shot, actors, duration = 6) {
    this.shot = shot; this.actors = actors; this.t = 0; this.duration = duration; this.fresh = true;
    // satu lampu isian wajah dipakai ulang (tetap di adegan agar shader tidak dikompilasi ulang)
    this.fill ??= new THREE.PointLight(0xffffff, 0, 3.2, 1.6);
    this.engine.scene.add(this.fill);
    this.fill.intensity = shot.fill?.[1] ?? 0;
    if (shot.fill) this.fill.color.set(shot.fill[0]);
    const cam = this.engine.camera;
    cam.fov = shot.fov; cam.updateProjectionMatrix();
    this.engine.bokeh.enabled = !!shot.dof && this.engine.quality === 'high';
    this.engine.scene.fog = shot.noFog ? null : this.engine.fog;
  }
  update(dt) {
    const s = this.shot, cam = this.engine.camera;
    if (!s) return;
    this.t += dt;
    if (s.head) { // mengikuti kepala, jadi tokoh tidak turun dari frame saat membungkuk
      this.actors[s.head].ch.head.localToWorld(this.b.set(0, 1.3, 0));
      this.a.set(this.b.x + s.offset[0], this.b.y + s.offset[1], this.b.z + s.offset[2]);
      // di depan-samping wajah pada jarak tetap, jadi terangnya sama di shot dekat maupun jauh;
      // cukup jauh agar tangan tidak menyala putih, dan jangkauannya pendek sehingga latar tetap gelap
      const k = 1.5 / Math.hypot(s.offset[0], s.offset[2]), dx = s.offset[0] * k, dz = s.offset[2] * k;
      this.fill.position.set(this.b.x + dx * 0.92 - dz * 0.4, this.b.y + 0.45, this.b.z + dz * 0.92 + dx * 0.4);
      this.b.y -= 0.14;
      cam.position.lerp(this.a, this.fresh ? 1 : 1 - Math.exp(-5 * dt));
      this.look.lerp(this.b, this.fresh ? 1 : 1 - Math.exp(-7 * dt));
    } else if (s.follow) {
      const p = this.actors[s.follow].ch.object.position;
      this.a.set(p.x + s.offset[0], p.y + 1.3 + s.offset[1], p.z + s.offset[2]);
      cam.position.lerp(this.a, this.fresh ? 1 : 1 - Math.exp(-4 * dt));
      this.b.set(p.x, p.y + 1.25, p.z);
      this.look.lerp(this.b, this.fresh ? 1 : 1 - Math.exp(-6 * dt));
    } else {
      cam.position.set(...s.from);
      if (s.to) cam.position.lerp(this.a.set(...s.to), ease(Math.min(1, this.t / this.duration)));
      this.look.set(...s.look);
      const k = ease(Math.min(1, this.t / this.duration));
      if (s.lookTo) this.look.lerp(this.a.set(...s.lookTo), k); // pan
      if (s.fovTo) { cam.fov = s.fov + (s.fovTo - s.fov) * k; cam.updateProjectionMatrix(); }
    }
    this.fresh = false;
    cam.lookAt(this.look);
    if (!this.engine.bokeh.enabled) return;
    let focus = cam.position.distanceTo(this.look);
    if (s.focus) { // rack focus: titik pertama ke titik kedua, di bagian tengah shot
      const k = ease(Math.min(1, Math.max(0, (this.t / this.duration - 0.2) / 0.4)));
      focus = cam.position.distanceTo(this.a.set(...s.focus[0]).lerp(this.b.set(...s.focus[1]), k));
    }
    this.engine.bokeh.uniforms.focus.value = focus;
  }
}
