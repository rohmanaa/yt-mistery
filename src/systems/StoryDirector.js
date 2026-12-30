import { Raycaster, Vector3 } from 'three';
// Penerjemah data kejadian menjadi cue untuk Timeline Controller. Tidak mengenal episode tertentu.
import { setExpression } from '../characters/shared/CharacterBuilder.js';
export const OPS = ['skip', 'crouch', 'press', 'card', 'relight', 'shot', 'say', 'walk', 'set', 'look', 'pick', 'tryDoor', 'visible', 'sense', 'otherPresence', 'world', 'sound', 'face', 'mood', 'book', 'page', 'music', 'sfx', 'place', 'prop', 'trace', 'climb'];

/** Isian wajah per adegan: look.faceFill = [warna, intensitas]; bawaannya hangat dan halus. */
const withFill = (stage, shot) => ({ ...shot, fill: stage.world.look?.faceFill ?? [0xffe2c4, 0.45] });

/** Shot "follow" naskah membidik kepala tokoh, bukan titik setinggi dada. */
const headShot = ({ follow, offset: [x, y, z], fov }) => ({ head: follow, offset: [x, y - 0.15, z], fov });

/** Arah hadap wajah saat ini (yaw), mengikuti kepala, bukan hanya badan. */
export function faceYaw(actor) {
  const h = actor.ch.head;
  h.updateWorldMatrix(true, false);
  const d = h.localToWorld(new Vector3(0, 1.3, 1)).sub(h.localToWorld(new Vector3(0, 1.3, 0)));
  // setengah arah badan (tujuan) dan setengah arah kepala, supaya gerak menoleh tidak membawa kamera ke samping
  return Math.atan2(Math.sin(actor.heading) + Math.sin(Math.atan2(d.x, d.z)), Math.cos(actor.heading) + Math.cos(Math.atan2(d.x, d.z)));
}

/** Kamera di depan wajah: sudut kecil didahulukan, sudut lebar hanya bila wajah terhalang. */
function frontShot(stage, { front, distance }) {
  const actor = stage.actors[front];
  stage.world.group.updateMatrixWorld(true);
  const solid = [];
  const collect = (o, skip) => { if (!o.visible || o === skip) return; if (o.isMesh) solid.push(o); o.children.forEach((c) => collect(c, skip)); };
  collect(stage.world.group);
  // tangan dan benda milik tokoh sendiri juga bisa menutupi wajahnya, jadi hanya kepala yang dikecualikan
  for (const a of Object.values(stage.actors)) { a.ch.object.updateMatrixWorld(true); collect(a.ch.object, a === actor ? actor.ch.head : null); }
  const head = actor.ch.head.localToWorld(new Vector3(0, 1.3, 0));
  const ray = new Raycaster(), hits = (from, dir, far) => { ray.set(from, dir.normalize()); ray.far = far; return ray.intersectObjects(solid, false).length > 0; };
  const yaw = faceYaw(actor);
  let best = null;
  // lebih tinggi atau lebih dekat hanya dipakai kalau sudut normal terhalang
  for (const [rise, zoom] of [[0.15, 1], [0.6, 1], [0.15, 0.75], [0.6, 0.75]]) for (const turn of [0.3, -0.3, 0.55, -0.55, 0, 0.8, -0.8, 1.1, -1.1]) {
    const h = yaw + turn, offset = new Vector3(Math.sin(h) * distance * zoom, rise, Math.cos(h) * distance * zoom);
    let score = -Math.abs(turn) * 3 - Math.max(0, Math.abs(turn) - 0.85) * 12 - (rise - 0.15) * 2 - (1 - zoom) * 4;
    const eye = head.clone().add(offset);
    // tokoh lain tidak boleh berdiri di antara kamera dan wajah (kamera di dalam badannya tidak terbaca oleh raycast)
    for (const other of Object.values(stage.actors)) {
      if (other === actor || !other.ch.object.visible) continue;
      const p = other.ch.object.position, k = Math.max(0, Math.min(1, ((p.x - head.x) * offset.x + (p.z - head.z) * offset.z) / (offset.x * offset.x + offset.z * offset.z)));
      const gap = Math.hypot(p.x - head.x - offset.x * k, p.z - head.z - offset.z * k);
      if (k > 0.2) score -= Math.max(0, 1.3 - gap) * 14;
    }
    // wajah, bahu, dan dada harus terlihat: tidak tertutup dinding, meja, tangan, atau tokoh lain
    for (const [drop, penalty] of [[0.1, 14], [-0.15, 14], [-0.55, 5]]) {
      for (const shift of [-0.22, 0, 0.22]) {
        const point = head.clone().add(new Vector3(offset.z, 0, -offset.x).setLength(shift)); point.y += drop;
        const dir = point.clone().sub(eye), far = dir.length() - 0.3;
        if (hits(eye, dir, far)) score -= penalty / 3;
      }
    }
    for (const side of [-0.55, -0.3, 0, 0.3, 0.55]) for (const up of [-0.05, 0.14]) {
      const dir = offset.clone().negate().applyAxisAngle(new Vector3(0, 1, 0), side); dir.y = up * distance;
      if (hits(eye.clone().addScaledVector(dir.clone().normalize(), distance + 0.6), dir, 30)) score += 0.3;
    }
    if (!best || score > best.score) best = { score, offset: offset.toArray() };
  }
  return { head: front, offset: best.offset, fov: 40 };
}

/** Shot "follow" naskah yang jatuh di samping/belakang tokoh diganti shot depan. */
function followShot(stage, shot) {
  const [x, , z] = shot.offset, yaw = faceYaw(stage.actors[shot.follow]);
  const facing = (x * Math.sin(yaw) + z * Math.cos(yaw)) / Math.hypot(x, z);
  return facing > 0.5 ? headShot(shot) : frontShot(stage, { front: shot.follow, distance: Math.hypot(x, z) });
}

/** Seberapa jauh tokoh lain masuk ke garis pandang wajah → kamera (0 = bersih). */
function blocking(stage, actor, head, [x, , z], width) {
  let worst = 0;
  for (const other of Object.values(stage.actors)) {
    if (other === actor || !other.ch.object.visible) continue;
    const p = other.ch.object.position, k = Math.max(0, Math.min(1, ((p.x - head.x) * x + (p.z - head.z) * z) / (x * x + z * z)));
    if (k > 0.2) worst = Math.max(worst, width - Math.hypot(p.x - head.x - x * k, p.z - head.z - z * k));
  }
  return worst;
}

/** Shot wajah yang ditentukan sutradara: sudut relatif terhadap arah hadap tokoh. Sudutnya hanya digeser bila tokoh lain menutupi wajah. */
function faceShot(stage, { face, turn, distance, fov, rise = 0.05, toward }) {
  // `toward` [x, z]: patok ke arah pandang akhir, untuk tokoh yang masih berputar saat cut
  const actor = stage.actors[face], p = actor.ch.object.position;
  const yaw = toward ? Math.atan2(toward[0] - p.x, toward[1] - p.z) : actor.heading;
  const at = (t, lift) => [Math.sin(yaw + t) * distance, rise + lift, Math.cos(yaw + t) * distance];
  actor.ch.object.updateMatrixWorld(true);
  const head = actor.ch.head.localToWorld(new Vector3(0, 1.3, 0));
  // geser ke sisi yang sama dengan pilihan sutradara dulu, supaya garis pandang antar-shot tidak melompat
  const side = Math.sign(turn) || 1;
  let best = null;
  for (const [extra, lift] of [[0, 0], [0.3, 0], [0.55, 0], [0.55, 0.35], [0.85, 0.35], [-0.3, 0], [-0.55, 0.35]]) {
    const offset = at(turn + side * extra, lift), cover = blocking(stage, actor, head, offset, 0.9);
    if (!best || cover < best.cover - 0.05) best = { offset, cover };
    if (cover === 0) break;
  }
  return { head: face, offset: best.offset, fov };
}

/** POV dari balik bahu: tokoh tetap terlihat di tepi frame, pandangan ke `toward` [x, y, z]. side > 0 = kamera di kanan tokoh. */
function shoulderShot(stage, { shoulder, toward, back = 1.5, side = -0.55, height = 2.3, fov = 42 }) {
  const p = stage.actors[shoulder].ch.object.position, dx = toward[0] - p.x, dz = toward[2] - p.z, n = Math.hypot(dx, dz);
  const from = [p.x - (dx / n) * back - (dz / n) * side, p.y + height, p.z - (dz / n) * back + (dx / n) * side];
  return { from, look: toward, fov };
}

/** Balik bahu atau berdua dalam satu frame; kalau posisinya tidak memungkinkan, pakai close-up asalnya. */
function pairShot(stage, shot) {
  stage.world.group.updateMatrixWorld(true);
  const solid = []; stage.world.group.traverseVisible((o) => { if (o.isMesh) solid.push(o); });
  const names = shot.two ?? [shot.ots, shot.by];
  const [a, b] = names.map((n) => stage.actors[n].ch.object.position.clone().setY(stage.actors[n].ch.object.position.y + 1.65));
  const gap = a.distanceTo(b);
  if (names.some((n) => !stage.actors[n].ch.object.visible) || gap < 0.7 || gap > 4.5) return null;
  const clear = (from, to) => { const d = to.clone().sub(from), far = d.length() - 0.4; return new Raycaster(from, d.normalize(), 0.1, far).intersectObjects(solid, false).length === 0; };
  const mid = a.clone().add(b).multiplyScalar(0.5), along = a.clone().sub(b).setY(0).normalize(), side = new Vector3(along.z, 0, -along.x);
  for (const s of [1, -1]) {
    const from = shot.two ? mid.clone().addScaledVector(side, s * (gap + 2.1)) : b.clone().addScaledVector(along, -1.75).addScaledVector(side, s * 1.2);
    from.y += 0.3;
    if (clear(from, a) && (!shot.two || clear(from, b))) return { from: from.toArray(), look: (shot.two ? mid : a).toArray(), fov: 42 };
  }
  return null;
}

/** stage: panggung yang adegannya sudah dimuat · io: { cut(shot), say(who, text), sound(name), page(data, seconds) } */
export function runStep(step, stage, io, hold, line) {
  const a = step.actor ? stage.actors[step.actor] : null;
  const shot = step.shot;
  // hold = lama shot ini bertahan, supaya gerak from -> to selesai tepat saat cut berikutnya
  if (shot) io.cut(shot.two || shot.ots ? withFill(stage, pairShot(stage, shot) ?? (shot.fallback.face ? faceShot(stage, shot.fallback) : frontShot(stage, shot.fallback))) : shot.shoulder ? withFill(stage, shoulderShot(stage, shot)) : shot.face ? withFill(stage, faceShot(stage, shot)) : shot.front ? withFill(stage, frontShot(stage, shot)) : shot.follow ? withFill(stage, followShot(stage, shot)) : shot, hold);
  if (step.face) {
    const [from, to] = step.face.map((n) => stage.actors[n]), p = from.ch.object.position, q = to.ch.object.position;
    from.look(q.clone().setY(q.y + 1.6)); from.heading = Math.atan2(q.x - p.x, q.z - p.z);
  }
  if (step.book) stage.actors[step.book[0]].holdBook(step.book[1]);
  if (step.mood) setExpression(stage.actors[step.mood[0]].ch, step.mood[1]);
  if (step.say) io.say(...step.say, line);
  if (step.page) io.page?.(step.page, step.for);
  // penempatan hanya untuk tokoh yang masih di luar pandangan (di balik pintu tertutup)
  if (step.place) a.ch.object.position.set(step.place[0], step.floor ?? 0, step.place[1]);
  if (step.relight) stage.scene?.relight?.(step.relight);
  // place: [x, z, arahHadap?] — arah diberikan bila event meneruskan posisi event sebelumnya
  if (step.place?.length > 2) a.heading = a.loco.heading = a.ch.object.rotation.y = step.place[2];
  if (step.walk) a.walkTo(...step.walk);
  if (step.crouch) [a.body.crouch, a.body.lean] = step.crouch; // bungkuk/jongkok; set() berikutnya mengembalikannya
  if (step.set) a.set(step.set);
  if (step.look) {
    const [x, y, z] = step.look, p = a.ch.object.position;
    a.look(a.ch.object.position.clone().set(x, y, z));
    a.heading = Math.atan2(x - p.x, z - p.z);
  }
  if (step.pick) a.pickUp(stage.world.item);
  if (step.press) a.press(step.press);
  if (step.trace) a.trace(step.trace);
  if (step.prop) stage.actors[step.prop[0]].setProp(step.prop[1], step.prop[2]);
  if (step.climb !== undefined) a.climb = step.climb;
  if (step.card !== undefined) step.card ? a.holdCard() : a.dropCard();
  if (step.tryDoor) a.tryDoor(stage.world.doors[0]);
  if (step.visible) stage.actors[step.visible[0]].ch.object.visible = step.visible[1];
  if (step.sense) stage.sense.configure(step.sense, step.patch);
  if (step.otherPresence) stage.sense.triggerOtherPresence(step.otherPresence);
  if (step.world) stage.world.story[step.world]();
  if (step.sound) io.sound(step.sound);
  if (step.music) io.music?.(...step.music);
  // jump cut: aksi tokoh dan benda dimajukan tanpa ditayangkan; hasilnya sama dengan menunggu
  if (step.skip) {
    for (let i = Math.round(step.skip * 30); i > 0; i--) stage.update(1 / 30, step.at);
    for (const actor of Object.values(stage.actors)) actor.loco.contacts?.splice(0); // tanpa rentetan bunyi langkah
  }
  if (step.sfx) io.sfx?.(...step.sfx);
}

/** Lama tiap shot: sampai cut berikutnya, atau sampai event selesai. */
export function shotLength(event, step) {
  const next = event.steps.filter((s) => s.shot && s.at > step.at).map((s) => s.at);
  return Math.min(event.duration, ...next) - step.at;
}

/** Id file voice baris indra keenam (tidak ada di timeline): sense_kamar-307_lina. */
export const senseVoiceId = (anomalyId) => `sense_${anomalyId === 'story:otherPresence' ? 'other' : anomalyId}_lina`;

/** Id file voice tiap baris dialog, berurutan menurut waktu: ev02_01_ari. */
export function voiceLines(event) {
  const said = event.steps.filter((s) => s.say).sort((a, b) => a.at - b.at);
  return new Map(said.map((s, i) => [s, `${event.id.toLowerCase().replace('-', '')}_${String(i + 1).padStart(2, '0')}_${s.say[0]}`]));
}

export function playEvent(event, { stage, timeline, io, onEnd }) {
  const lines = voiceLines(event);
  timeline.play(event.steps.map((s) => ({ at: s.at, run: () => runStep(s, stage, io, s.shot ? shotLength(event, s) : undefined, lines.get(s)) })), event.duration, onEnd);
}
