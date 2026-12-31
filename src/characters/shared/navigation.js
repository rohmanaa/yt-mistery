// Navigasi lantai datar: kisi penghalang, A*, pelurusan jalur, dan cek tabrakan untuk lokomosi.
import * as THREE from 'three';

export class NavGrid {
  /** bounds [x0, z0, x1, z1] dalam unit dunia; radius = jari-jari badan. */
  constructor(bounds, { cell = 0.15, radius = 0.45, margin = 0.15 } = {}) {
    Object.assign(this, { bounds, cell, radius, margin });
    this.w = Math.ceil((bounds[2] - bounds[0]) / cell); this.h = Math.ceil((bounds[3] - bounds[1]) / cell);
    this.solid = new Uint8Array(this.w * this.h);
    this.maps = null;
  }
  mark(x, z) {
    const i = Math.floor((x - this.bounds[0]) / this.cell), j = Math.floor((z - this.bounds[1]) / this.cell);
    if (i >= 0 && j >= 0 && i < this.w && j < this.h) { this.solid[j * this.w + i] = 1; this.maps = null; }
  }
  addBox(x0, z0, x1, z1) {
    for (let x = x0; x < x1 + this.cell; x += this.cell / 2) for (let z = z0; z < z1 + this.cell; z += this.cell / 2) this.mark(Math.min(x, x1), Math.min(z, z1));
    return this;
  }
  /** Baca penghalang dari geometri adegan (termasuk mesh gabungan): segitiga pada ketinggian badan. */
  addObject(root, { yMin = 0.12, yMax = 2 } = {}) {
    root.updateMatrixWorld(true);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), p = new THREE.Vector3();
    root.traverse((m) => {
      if (!m.isMesh || !m.visible) return;
      const pos = m.geometry.attributes.position, index = m.geometry.index, n = index ? index.count : pos.count;
      for (let i = 0; i < n; i += 3) {
        [a, b, c].forEach((v, k) => v.fromBufferAttribute(pos, index ? index.getX(i + k) : i + k).applyMatrix4(m.matrixWorld));
        if (Math.max(a.y, b.y, c.y) < yMin || Math.min(a.y, b.y, c.y) > yMax) continue;
        const steps = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), a.distanceTo(c), b.distanceTo(c)) / (this.cell * 0.6)));
        for (let s = 0; s <= steps; s++) for (let t = 0; s + t <= steps; t++) {
          p.set(0, 0, 0).addScaledVector(a, s / steps).addScaledVector(b, t / steps).addScaledVector(c, 1 - (s + t) / steps);
          if (p.y >= yMin && p.y <= yMax) this.mark(p.x, p.z);
        }
      }
    });
    return this;
  }
  dilate(r) {
    const out = new Uint8Array(this.solid.length), k = Math.ceil(r / this.cell);
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) {
      if (!this.solid[j * this.w + i]) continue;
      for (let y = -k; y <= k; y++) for (let x = -k; x <= k; x++) {
        const u = i + x, v = j + y;
        if (u >= 0 && v >= 0 && u < this.w && v < this.h && Math.hypot(x, y) * this.cell <= r + 1e-6) out[v * this.w + u] = 1;
      }
    }
    return out;
  }
  build() { return (this.maps ??= { body: this.dilate(this.radius), plan: this.dilate(this.radius + this.margin) }); }
  index(x, z) {
    const i = Math.floor((x - this.bounds[0]) / this.cell), j = Math.floor((z - this.bounds[1]) / this.cell);
    return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : j * this.w + i;
  }
  /** true bila badan di (x,z) akan menyentuh penghalang atau keluar area. */
  hits(x, z) { const n = this.index(x, z); return n < 0 || !!this.build().body[n]; }
  center(n) { return { x: this.bounds[0] + (n % this.w + 0.5) * this.cell, z: this.bounds[1] + (Math.floor(n / this.w) + 0.5) * this.cell }; }
  clear(a, b, map) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (this.cell / 2)));
    for (let s = 0; s <= steps; s++) { const n = this.index(a.x + (b.x - a.x) * s / steps, a.z + (b.z - a.z) * s / steps); if (n < 0 || map[n]) return false; }
    return true;
  }
  nearest(n, map) {
    if (n >= 0 && !map[n]) return n;
    const from = n >= 0 ? this.center(n) : null;
    if (!from) return -1;
    let best = -1, d = 1.5;
    for (let i = 0; i < map.length; i++) if (!map[i]) { const c = this.center(i), e = Math.hypot(c.x - from.x, c.z - from.z); if (e < d) { d = e; best = i; } }
    return best;
  }
  /** Titik-titik menuju tujuan (tanpa titik awal), atau null bila tidak terjangkau. */
  findPath(from, to) {
    const { plan, body } = this.build();
    const start = this.nearest(this.index(from.x, from.z), plan), goal = this.nearest(this.index(to.x, to.z), plan);
    if (start < 0 || goal < 0) return null;
    const end = !plan[this.index(to.x, to.z)] ? { x: to.x, z: to.z } : this.center(goal);
    if (this.clear(from, end, plan)) return [end];
    const cost = new Float32Array(plan.length).fill(Infinity), came = new Int32Array(plan.length).fill(-1), open = [[0, start]];
    const h = (n) => Math.hypot(n % this.w - goal % this.w, Math.floor(n / this.w) - Math.floor(goal / this.w));
    const push = (e) => { open.push(e); for (let i = open.length - 1; i > 0;) { const p = (i - 1) >> 1; if (open[p][0] <= open[i][0]) break; [open[p], open[i]] = [open[i], open[p]]; i = p; } };
    const pop = () => {
      const top = open[0], last = open.pop();
      if (open.length) { open[0] = last; for (let i = 0; ;) { let k = 2 * i + 1; if (k >= open.length) break; if (k + 1 < open.length && open[k + 1][0] < open[k][0]) k++; if (open[i][0] <= open[k][0]) break; [open[i], open[k]] = [open[k], open[i]]; i = k; } }
      return top;
    };
    cost[start] = 0;
    while (open.length) {
      const [, n] = pop();
      if (n === goal) break;
      const i = n % this.w, j = Math.floor(n / this.w);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const u = i + dx, v = j + dy, m = v * this.w + u;
        if ((!dx && !dy) || u < 0 || v < 0 || u >= this.w || v >= this.h || plan[m]) continue;
        if (dx && dy && (plan[j * this.w + u] || plan[v * this.w + i])) continue;
        const c = cost[n] + Math.hypot(dx, dy);
        if (c < cost[m]) { cost[m] = c; came[m] = n; push([c + h(m), m]); }
      }
    }
    if (came[goal] < 0 && goal !== start) return null;
    const cells = [end];
    for (let n = came[goal]; n >= 0 && n !== start; n = came[n]) cells.unshift(this.center(n));
    const path = [];
    for (let at = { x: from.x, z: from.z }, i = 0; i < cells.length;) {
      let k = cells.length - 1;
      while (k > i && !this.clear(at, cells[k], plan)) k--;
      path.push(at = cells[k]); i = k + 1;
    }
    return path.every((p, i) => this.clear(i ? path[i - 1] : from, p, body)) ? path : cells;
  }
}
