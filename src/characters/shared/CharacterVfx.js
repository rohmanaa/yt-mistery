// Lapisan VFX emosi per karakter. Pasif: tidak punya loop sendiri, host memanggil update(dt) seperti AnimationController.
// Simbol adalah anak dari kepala (Head), sehingga mengikuti posisi dan rotasi kepala tanpa perhitungan tambahan.
// Tidak mengubah mesh, rig, atau material karakter.
import * as THREE from 'three';
import { KINDS, symbolTexture } from './vfxSymbols.js';
import { ANCHORS, MODES, resolveVfx } from './emotionVfx.js';

const ENTER = 0.2, EXIT = 0.22, BURST = 0.5, STAGGER = 0.08, POOL_MAX = 24, HORROR_SCALE = 0.8;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeOutBack = (t) => { const c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };

/**
 * Titik lampiran yang dihitung dari bounding box kepala karakter itu sendiri (ruang lokal kepala).
 * Dihitung sekali saat komponen dibuat, sebelum grup VFX ditambahkan. Rambut ikut terhitung, sehingga
 * karakter berambut panjang mendapat titik yang lebih lebar.
 */
export function anchorsFor(head) {
  head.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(head);
  if (box.isEmpty()) return { ...ANCHORS };
  const inv = new THREE.Matrix4().copy(head.matrixWorld).invert();
  const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = lo.clone().multiplyScalar(-1);
  for (let i = 0; i < 8; i++) {
    const c = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
    c.applyMatrix4(inv); lo.min(c); hi.max(c);
  }
  const T = hi.y, W = Math.max(Math.abs(lo.x), Math.abs(hi.x)), F = hi.z;
  return {
    above: [0, T + 0.4, 0],
    forehead: [0, 0.78 * T, F + 0.1],
    beside_l: [W + 0.35, 0.62 * T, 0],
    beside_r: [-(W + 0.35), 0.62 * T, 0],
    cheek_l: [0.6 * W, 0.3 * T, F + 0.05],
    cheek_r: [-0.6 * W, 0.3 * T, F + 0.05],
    tear_l: [0.8 * W, 0.45 * T, F + 0.1],
    tear_r: [-0.8 * W, 0.45 * T, F + 0.1],
  };
}

export class CharacterVfx {
  /**
   * @param ch  objek karakter dari createVoxelCharacter (memiliki .head)
   * @param opts.textures  (kind) => Texture; default memakai canvas (symbolTexture)
   * @param opts.mode  'expressive' | 'horror'
   * @param opts.character  'ari' | 'lina' | 'father' | 'mother' (penyesuaian intensitas kepribadian)
   */
  constructor(ch, { textures = (kind) => symbolTexture(kind), mode = 'expressive', character = null } = {}) {
    const head = ch?.head ?? ch?.rig?.Head;
    if (!head?.isObject3D) throw new Error('CharacterVfx: kepala karakter tidak ditemukan');
    if (!MODES.includes(mode)) throw new Error('mode tidak dikenal: ' + mode);
    this.head = head;
    this.anchors = anchorsFor(head);
    this.character = character;
    this.textures = textures;
    this.mode = mode;
    this.enabled = true;
    this.only = null;          // null = semua jenis simbol boleh tampil
    this.requests = [];
    this.group = new THREE.Group();
    this.group.name = 'vfx';
    head.add(this.group);
    this.live = new Map();     // jenis -> [instance]
    this.pool = [];            // sprite siap pakai
    this.materials = new Set();
    this.debug = null;
    this.bounds = null;
    this.disposed = false;
  }

  /** Tampilkan emosi. requests: [{ emotion, level }]; [] menghapus semua. Efek keluar dengan animasi. */
  show(requests = []) {
    this.requests = requests.map(({ emotion, level }) => ({ emotion, level }));
    this._sync();
    return this;
  }

  setMode(mode) {
    if (!MODES.includes(mode)) throw new Error('mode tidak dikenal: ' + mode);
    this.mode = mode;
    this._sync();
  }

  setEnabled(on) { this.enabled = !!on; this._sync(); }

  /** Batasi jenis simbol yang boleh tampil; null = semua. */
  setKinds(list = null) {
    if (list) for (const k of list) if (!KINDS[k]) throw new Error('simbol tidak dikenal: ' + k);
    this.only = list ? new Set(list) : null;
    this._sync();
  }

  /** Titik lampiran (kotak merah) untuk memeriksa posisi di kepala. */
  setDebug(on) {
    if (this.disposed || !!on === !!this.debug) return;
    if (on) {
      const g = new THREE.Group();
      g.name = 'vfxDebug';
      const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
      const mat = new THREE.MeshBasicMaterial({ color: 0xff3355, depthTest: false });
      for (const [name, a] of Object.entries(this.anchors)) {
        const m = new THREE.Mesh(geo, mat);
        m.name = name;
        m.position.set(...a);
        g.add(m);
      }
      this.group.add(g);
      this.debug = { g, geo, mat };
    } else {
      this.group.remove(this.debug.g);
      this.debug.geo.dispose();
      this.debug.mat.dispose();
      this.debug = null;
    }
  }

  /** Kotak batas (bounds) seluruh simbol VFX yang aktif, diperbarui tiap frame. */
  setBounds(on) {
    if (this.disposed || !!on === !!this.bounds) return;
    if (on) {
      const helper = new THREE.BoxHelper(this.group, 0x33ff99);
      helper.name = 'vfxBounds';
      helper.visible = false;
      this.head.add(helper);
      this.bounds = helper;
    } else {
      this.head.remove(this.bounds);
      this.bounds.geometry.dispose();
      this.bounds.material.dispose();
      this.bounds = null;
    }
  }

  /** Hentikan semua efek seketika (tanpa animasi keluar). */
  reset() {
    for (const insts of this.live.values()) for (const inst of insts) this._release(inst);
    this.live.clear();
    this.requests = [];
  }

  /** Lepas semua objek dan material yang dibuat komponen ini. Setelah itu update() tidak melakukan apa-apa. */
  dispose() {
    if (this.disposed) return;
    this.reset();
    this.setDebug(false);
    this.setBounds(false);
    for (const m of this.materials) m.dispose();
    this.materials.clear();
    this.pool.length = 0;
    this.head.remove(this.group);
    this.group.clear();
    this.disposed = true;
  }

  /** Jumlah simbol yang sedang hidup (termasuk yang sedang keluar). */
  get activeCount() {
    let n = 0;
    for (const insts of this.live.values()) n += insts.length;
    return n;
  }

  update(dt) {
    if (this.disposed) return;
    const hs = this.head.scale;
    const horrorK = this.mode === 'horror' ? HORROR_SCALE : 1;
    for (const [kind, insts] of this.live) {
      const keep = insts.filter((inst) => !this._step(inst, dt, horrorK, hs));
      if (keep.length) this.live.set(kind, keep); else this.live.delete(kind);
    }
    if (this.bounds) { this.bounds.visible = this.activeCount > 0; if (this.bounds.visible) this.bounds.update(); }
  }

  // --- internal ---

  _desired() {
    if (!this.enabled || this.disposed) return new Map();
    return resolveVfx(this.requests, { mode: this.mode, only: this.only, character: this.character });
  }

  _sync() {
    if (this.disposed) return;
    const want = this._desired();
    for (const [kind, insts] of this.live) {
      if (want.has(kind)) continue;
      for (const inst of insts) if (inst.state !== 'out') { inst.state = 'out'; inst.t = 0; }
    }
    for (const [kind, strength] of want) {
      const insts = this.live.get(kind);
      if (!insts) { this.live.set(kind, this._spawn(kind, strength)); continue; }
      for (const inst of insts) {
        inst.strength = strength;
        if (inst.state === 'out') { inst.state = 'in'; inst.t = 0; }
      }
    }
  }

  _spawn(kind, strength) {
    return KINDS[kind].anchors.map((anchor, idx) => ({
      kind, anchor, strength, state: 'in', t: 0, delay: idx * STAGGER,
      seed: (idx + 1) * 2.1,
      sprite: this._acquire(kind),
    }));
  }

  _acquire(kind) {
    const sprite = this.pool.pop() ?? this._newSprite();
    sprite.material.map = this.textures(kind);
    sprite.material.needsUpdate = true;
    sprite.material.opacity = 1;
    sprite.material.rotation = 0;
    sprite.visible = false;
    this.group.add(sprite);
    return sprite;
  }

  _newSprite() {
    const material = new THREE.SpriteMaterial({ transparent: true, depthWrite: false });
    this.materials.add(material);
    return new THREE.Sprite(material);
  }

  _release(inst) {
    const s = inst.sprite;
    s.visible = false;
    this.group.remove(s);
    if (this.pool.length < POOL_MAX) this.pool.push(s);
    else { this.materials.delete(s.material); s.material.dispose(); }
  }

  /** Majukan satu instance. Mengembalikan true bila instance sudah selesai dan dilepas. */
  _step(inst, dt, horrorK, hs) {
    const s = inst.sprite;
    if (inst.delay > 0) { inst.delay -= dt; s.visible = false; return false; }
    const def = KINDS[inst.kind];
    inst.t += dt;
    let grow = 1, alpha = 1;
    if (inst.state === 'in') grow = easeOutBack(clamp(inst.t / ENTER, 0, 1));
    else {
      const p = clamp(inst.t / EXIT, 0, 1);
      grow = 1 - p; alpha = 1 - p;
      if (p >= 1) { this._release(inst); return true; }
    }
    const [ax, ay, az] = this.anchors[inst.anchor];
    let x = ax, y = ay, rot = 0;
    const ph = inst.t * 3 + inst.seed;
    switch (def.motion) {
      case 'bob': y += Math.sin(ph) * 0.08; break;
      case 'rise': { const c = (inst.t * 0.45 + inst.seed) % 1; y += c * 0.9; alpha *= 1 - c * c; break; }
      case 'drip': { const c = (inst.t * 0.5 + inst.seed) % 1; y -= c * 0.7; alpha *= 1 - c; break; }
      case 'spin': rot = inst.t * 2 + inst.seed; y += Math.sin(ph) * 0.05; break;
      case 'shake': x += Math.sin(ph * 4) * 0.05; break;
      case 'flicker': alpha *= 0.75 + 0.25 * Math.sin(ph * 4); break;
      case 'burst': grow *= 0.5 + 0.5 * easeOutBack(clamp(inst.t / BURST, 0, 1)); break;
      default: break; // 'pop': hanya animasi masuk
    }
    const size = def.size * (0.7 + 0.3 * inst.strength) * horrorK * grow;
    const sx = hs.x || 1, sy = hs.y || 1; // lawan skala kepala agar sprite tidak gepeng
    s.scale.set((size / sx), (size / sy), 1);
    s.position.set(x, y, az);
    s.material.rotation = rot;
    s.material.opacity = clamp(alpha, 0, 1);
    s.visible = alpha > 0.01;
    return false;
  }
}
