// Penerjemah data kejadian menjadi cue untuk Timeline Controller. Tidak mengenal episode tertentu.
import { setExpression } from '../characters/shared/CharacterBuilder.js';
export const OPS = ['shot', 'say', 'walk', 'set', 'look', 'pick', 'tryDoor', 'visible', 'sense', 'otherPresence', 'world', 'sound', 'face', 'mood'];

/** Kamera di depan wajah tokoh, agak serong, mengikuti arah hadapnya saat potongan. */
function frontShot(stage, { front, distance }) {
  const h = stage.actors[front].heading + 0.4;
  const p = stage.actors[front].ch.object.position, look = [p.x, p.y + 1.6, p.z]; // bidik kepala
  return { from: [p.x + Math.sin(h) * distance, p.y + 1.85, p.z + Math.cos(h) * distance], look, fov: 40 };
}

/** stage: panggung yang adegannya sudah dimuat · io: { cut(shot), say(who, text), sound(name) } */
export function runStep(step, stage, io) {
  const a = step.actor ? stage.actors[step.actor] : null;
  if (step.shot) io.cut(step.shot.front ? frontShot(stage, step.shot) : step.shot);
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
