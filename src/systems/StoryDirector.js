// Penerjemah data kejadian menjadi cue untuk Timeline Controller. Tidak mengenal episode tertentu.
export const OPS = ['shot', 'say', 'walk', 'set', 'look', 'pick', 'tryDoor', 'visible', 'sense', 'otherPresence', 'world', 'sound'];

/** stage: panggung yang adegannya sudah dimuat · io: { cut(shot), say(who, text), sound(name) } */
export function runStep(step, stage, io) {
  const a = step.actor ? stage.actors[step.actor] : null;
  if (step.shot) io.cut(step.shot);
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
