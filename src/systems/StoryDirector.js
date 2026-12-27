import { Raycaster, Vector3 } from 'three';
// Penerjemah data kejadian menjadi cue untuk Timeline Controller. Tidak mengenal episode tertentu.
import { setExpression } from '../characters/shared/CharacterBuilder.js';
export const OPS = ['shot', 'say', 'walk', 'set', 'look', 'pick', 'tryDoor', 'visible', 'sense', 'otherPresence', 'world', 'sound', 'face', 'mood'];

/** Isian wajah per adegan: look.faceFill = [warna, intensitas]; bawaannya hangat dan halus. */
const withFill = (stage, shot) => ({ ...shot, fill: stage.world.look?.faceFill ?? [0xffe2c4, 0.3] });

/** Shot "follow" naskah membidik kepala tokoh, bukan titik setinggi dada. */
const headShot = ({ follow, offset: [x, y, z], fov }) => ({ head: follow, offset: [x, y - 0.15, z], fov });

/** Kamera di depan wajah. Sudut dipilih agar pandangan tidak terhalang dan latarnya berisi set, bukan ruang hitam. */
function frontShot(stage, { front, distance }) {
  const actor = stage.actors[front];
  stage.world.group.updateMatrixWorld(true);
  const solid = [];
  const collect = (o) => { if (!o.visible) return; if (o.isMesh) solid.push(o); o.children.forEach(collect); };
  collect(stage.world.group);
  for (const a of Object.values(stage.actors)) { a.ch.object.updateMatrixWorld(true); if (a !== actor) collect(a.ch.object); }
  const head = actor.ch.head.localToWorld(new Vector3(0, 1.3, 0));
  const ray = new Raycaster(), hits = (from, dir, far) => { ray.set(from, dir.normalize()); ray.far = far; return ray.intersectObjects(solid, false).length > 0; };
  let best = null;
  // lebih tinggi atau lebih dekat hanya dipakai kalau sudut normal terhalang
  for (const [rise, zoom] of [[0.2, 1], [0.75, 1], [0.2, 0.7], [0.75, 0.7]]) for (const turn of [0.4, -0.4, 0.75, -0.75, 0, 1.15, -1.15, 1.5, -1.5]) {
    const h = actor.heading + turn, offset = new Vector3(Math.sin(h) * distance * zoom, rise, Math.cos(h) * distance * zoom);
    let score = -Math.abs(turn) * 1.5 - (rise - 0.2) * 2 - (1 - zoom) * 4;
    const eyePos = head.clone().add(offset);
    // wajah, bahu, dan dada harus terlihat: tidak tertutup dinding, meja, atau tokoh lain
    for (const [drop, penalty] of [[0, 20], [-0.35, 10], [-0.6, 6]]) {
      for (const shift of [-0.22, 0, 0.22]) { // tengah dan kedua bahu
        const point = head.clone().add(new Vector3(offset.z, 0, -offset.x).setLength(shift)); point.y += drop;
        const dir = point.clone().sub(eyePos), far = dir.length() - 0.3;
        if (hits(eyePos, dir, far)) score -= penalty / 2;
      }
    }
    const eye = eyePos;
    for (const side of [-0.55, -0.3, 0, 0.3, 0.55]) for (const up of [-0.05, 0.14]) {
      const dir = offset.clone().negate().applyAxisAngle(new Vector3(0, 1, 0), side); dir.y = up * distance;
      if (hits(eye.clone().addScaledVector(dir.clone().normalize(), distance + 0.6), dir, 30)) score += 0.8;
    }
    if (!best || score > best.score) best = { score, offset: offset.toArray() };
  }
  return { head: front, offset: best.offset, fov: 40 };
}

/** stage: panggung yang adegannya sudah dimuat · io: { cut(shot), say(who, text), sound(name) } */
export function runStep(step, stage, io) {
  const a = step.actor ? stage.actors[step.actor] : null;
  const shot = step.shot;
  if (shot) io.cut(shot.front ? withFill(stage, frontShot(stage, shot)) : shot.follow ? withFill(stage, headShot(shot)) : shot);
  if (step.face) {
    const [from, to] = step.face.map((n) => stage.actors[n]), p = from.ch.object.position, q = to.ch.object.position;
    from.look(q.clone().setY(q.y + 1.6)); from.heading = Math.atan2(q.x - p.x, q.z - p.z);
  }
  if (step.mood) setExpression(stage.actors[step.mood[0]].ch, step.mood[1]);
  if (step.say) io.say(...step.say);
  if (step.walk) a.walkTo(...step.walk);
  if (step.set) a.set(step.set);
  if (step.look) {
    const [x, y, z] = step.look, p = a.ch.object.position;
    a.look(a.ch.object.position.clone().set(x, y, z));
    a.heading = Math.atan2(x - p.x, z - p.z);
  }
  if (step.pick) a.pickUp(stage.world.item);
  if (step.tryDoor) a.tryDoor(stage.world.doors[0]);
  if (step.visible) stage.actors[step.visible[0]].ch.object.visible = step.visible[1];
  if (step.sense) stage.sense.configure(step.sense, step.patch);
  if (step.otherPresence) stage.sense.triggerOtherPresence(step.otherPresence);
  if (step.world) stage.world.story[step.world]();
  if (step.sound) io.sound(step.sound);
}

export function playEvent(event, { stage, timeline, io, onEnd }) {
  timeline.play(event.steps.map((s) => ({ at: s.at, run: () => runStep(s, stage, io) })), event.duration, onEnd);
}
