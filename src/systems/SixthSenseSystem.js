// Deteksi anomali dan koordinasi reaksi. Hanya bereaksi pada anomali yang dikonfigurasi adegan atau
// diaktifkan lewat kejadian cerita; tidak ada pemicu acak. Tanpa DOM, jadi bisa diuji di Node.
//
// Anomali: { id, position: [x,y,z], intensity: 0..1, radius, cooldown (detik), active, ability, line, indicator, stepBack }
// Status per anomali: ready -> sensing -> cooldown -> ready. Pemicuan ulang butuh dua hal: cooldown habis
// DAN Lina sudah keluar dari jangkauan sejak deteksi terakhir.
import * as THREE from 'three';
import { startSenseRun } from '../characters/shared/senseRun.js';
import { transitionExpression } from '../characters/shared/FacialExpression.js';
import { otherPresenceLine } from '../characters/shared/otherPresenceState.js';

const OTHER = 'otherPresence'; // satu-satunya jenis anomali yang membuat iris merah
const EXIT = 1.15;          // histeresis: keluar jangkauan = radius x 1,15
const ARI_STANDOFF = 1.5;   // Ari berhenti sejauh ini dari sumber; ia menyelidiki, bukan mengungkap
const { clamp, damp } = THREE.MathUtils;

export function levelOf(sense, intensity) {
  return intensity >= sense.levels.strong ? 'strong' : intensity >= sense.levels.medium ? 'medium' : 'weak';
}

export class SixthSenseSystem {
  /** sensor: controller Lina · ally: controller Ari (opsional) · onEvent(type, data) */
  constructor({ anomalies = [], sensor, ally = null, onEvent = () => {} }) {
    this.sensor = sensor; this.ally = ally; this.onEvent = onEvent;
    this.profile = sensor?.ch.def.sense ?? null; // karakter tanpa kemampuan tidak pernah mendeteksi
    this.anomalies = anomalies.map((a) => ({
      intensity: 0.5, radius: 3, cooldown: 8, active: true, ability: 'anomalySense', ...a,
      point: new THREE.Vector3(...a.position),
    }));
    this.reset();
  }
  reset() {
    this.releaseAlly();
    if (this.sensor?.senseRun) this.sensor.senseRun.release = true;
    this.current = null; this.follow = null; this.strength = 0; this.focus = null; this.state = 'idle';
    for (const a of this.anomalies) Object.assign(a, { status: 'ready', wait: 0, rearmed: true });
  }
  get(id) { return this.anomalies.find((a) => a.id === id); }
  /** Dipakai kejadian cerita: aktifkan/matikan atau ubah intensitas. */
  configure(id, patch) {
    const a = this.get(id);
    if (!a) throw new Error('anomali tidak dikenal: ' + id);
    Object.assign(a, patch);
    if (patch.position) a.point.set(...patch.position);
    return a;
  }
  distance(a) { const p = this.sensor.ch.object.position; return Math.hypot(a.point.x - p.x, a.point.z - p.z); }
  eligible() {
    const s = this.sensor;
    return s.ch.object.visible && !s.task && ['Idle', 'Walking', 'Running', 'Stopping', 'Turning', 'LookingAround'].includes(s.state);
  }

  update(dt) {
    if (!this.profile || dt <= 0) return;
    for (const a of this.anomalies) {
      const out = this.distance(a) > a.radius * EXIT;
      if (out) a.rearmed = true;
      if (a.status === 'cooldown' && (a.wait -= dt) <= 0) { a.wait = 0; a.status = 'ready'; }
    }
    if (this.current) this.track(dt);
    // anomali yang lebih kuat boleh mengambil alih reaksi yang sedang berjalan
    const found = this.anomalies
      .filter((a) => a.active && a.status === 'ready' && a.rearmed && this.distance(a) <= a.radius)
      .sort((x, y) => y.intensity - x.intensity)[0];
    if (found && (this.current ? !this.current.other && found.intensity > this.current.anomaly.intensity : this.eligible())) {
      if (this.current) this.finish('preempted');
      this.begin(found);
    }
    this.updateAlly(dt);
    this.updateStrength(dt);
  }

  begin(anomaly) {
    const s = this.sensor, level = levelOf(this.profile, anomaly.intensity);
    const reaction = { ...this.profile.reactions[level] };
    if (anomaly.line) reaction.line = anomaly.line;
    if (anomaly.stepBack === false) reaction.stepBack = 0;
    anomaly.status = 'sensing'; anomaly.rearmed = false;
    this.releaseAlly();
    this.focus = anomaly;
    if (anomaly.ability === OTHER && s.eyes) {
      this.startOtherPresence(anomaly, level);
      return this.onEvent('detect', { id: anomaly.id, level, ability: anomaly.ability });
    }
    if (s.state === 'Running' && s.loco.moving) { // sedang lari: tumpangkan reaksi, jangan ganti state
      startSenseRun(s, level, reaction.expression, anomaly.point);
      this.current = { anomaly, level, reaction, token: s.commands, warned: false, overlay: true };
    } else this.stopAndSense(anomaly, level, reaction);
    this.onEvent('detect', { id: anomaly.id, level, ability: anomaly.ability });
  }

  /** Kejadian cerita langsung, tanpa anomali adegan. Mengambil alih reaksi yang sedang berjalan. */
  triggerOtherPresence({ position, line } = {}) {
    const s = this.sensor;
    if (!this.profile || !s.eyes || this.current?.other) return false;
    if (this.current) this.finish('preempted');
    const p = position ?? s.ch.object.position.toArray();
    this.begin({ id: 'story:otherPresence', ability: OTHER, intensity: 1, radius: Infinity, cooldown: 0, active: true, line, status: 'ready', wait: 0, point: new THREE.Vector3(...p) });
    return true;
  }
  startOtherPresence(anomaly, level) {
    const s = this.sensor;
    s.otherPresence({ target: anomaly.point });
    this.current = { anomaly, level, other: true, reaction: { line: anomaly.line ?? otherPresenceLine }, token: s.commands, warned: false };
    const ally = this.ally?.ch.object.visible;
    this.follow = ally ? { other: true, t: 0, step: 0, token: this.ally.commands, endAt: null } : null;
  }

  stopAndSense(anomaly, level, reaction) {
    const s = this.sensor;
    s.commands++;
    s.cancel();
    s.loco.stop(); // melambat bertahap sesuai percepatan gait
    s.action = 'indra keenam';
    const allyPoint = this.ally?.ch.object.visible ? this.ally.ch.object.position : null;
    s.play('Sensing', { reaction, target: anomaly.point, ally: allyPoint, keepGaze: anomaly.keepGaze }, { force: true });
    this.current = { anomaly, level, reaction, token: s.commands, warned: false };
    this.follow = allyPoint ? { anomaly, reaction, t: 0, step: 0, token: this.ally.commands, endAt: null } : null;
  }

  track(dt) {
    const c = this.current, s = this.sensor, a = c.anomaly;
    if (c.other) {
      if (s.commands !== c.token || s.state !== 'OtherPresence') return this.finish('interrupted');
      if (!a.active) return s.returnToNormal(); // pengaruh dimatikan: pulih bertahap, bukan putus
      if (!c.warned && s.t >= s.args.returnAt + 1.4) { c.warned = true; this.onEvent('warn', { id: a.id, level: c.level, line: c.reaction.line }); }
      if (s.t >= s.args.length - 0.1) return this.finish('done');
      return;
    }
    if (s.commands !== c.token || s.state !== (c.overlay ? 'Running' : 'Sensing')) return this.finish('interrupted');
    if (!a.active || this.distance(a) > a.radius * EXIT) return this.finish('left');
    const t = c.overlay ? s.senseRun.t : s.t;
    if (c.overlay && s.senseRun.stopAt && t >= s.senseRun.stopAt) { // kuat: berhenti lalu reaksi penuh
      s.senseRun.release = true;
      return this.stopAndSense(a, c.level, c.reaction);
    }
    if (!c.warned && t >= c.reaction.warnAt) { c.warned = true; this.onEvent('warn', { id: a.id, level: c.level, line: c.reaction.line }); }
    if (t >= c.reaction.total) return this.finish('done');
  }

  finish(reason) {
    const c = this.current, s = this.sensor;
    if (!c) return;
    this.current = null;
    c.anomaly.status = 'cooldown'; c.anomaly.wait = c.anomaly.cooldown;
    if (s.senseRun) s.senseRun.release = true;
    if (reason !== 'interrupted' && (s.state === 'Sensing' || s.state === 'OtherPresence')) {
      s.action = 'idle';
      s.play(reason === 'done' && c.reaction.fatigue ? 'Recovering' : 'Idle', {}, { force: true });
    }
    if (this.follow) {
      if (reason === 'done') this.follow.endAt = this.follow.t + 3; // Ari masih memeriksa sebentar
      else this.releaseAlly();
    }
    this.onEvent('end', { id: c.anomaly.id, reason });
  }

  /** Ari: menyadari Lina berhenti -> menoleh -> mengikuti arah pandangnya -> memeriksa bersama. */
  updateAlly(dt) {
    const f = this.follow, ari = this.ally;
    if (!f) return;
    if (ari.commands !== f.token) { this.follow = null; return; } // perintah lain mengambil alih
    f.t += dt;
    if (f.other) return this.updateWitness(f);
    const target = f.anomaly.point, lina = this.sensor.ch.object.position, p = ari.ch.object.position;
    const facing = (point) => { ari.look(point); if (!ari.loco.busy) ari.heading = Math.atan2(point.x - p.x, point.z - p.z); };
    const command = (fn) => { fn(); f.token = ari.commands; };
    if (f.step === 0 && f.t >= 0.7) {
      if (ari.task || !['Idle', 'Walking', 'Running', 'Stopping', 'LookingAround'].includes(ari.state)) return;
      f.step = 1;
      command(() => { ari.set('idle'); });
      facing(lina);
      this.onEvent('ally', { step: 'notice' });
    } else if (f.step === 1 && f.t >= 2.1) {
      f.step = 2; facing(target); transitionExpression(ari.ch, 'serius', 0.5);
      this.onEvent('ally', { step: 'follow-gaze' });
    } else if (f.step === 2 && f.t >= f.reaction.warnAt + 1) {
      f.step = 3;
      const away = new THREE.Vector3(p.x - target.x, 0, p.z - target.z), d = away.length();
      if (d > ARI_STANDOFF + 0.2) {
        away.setLength(ARI_STANDOFF);
        command(() => ari.walkTo(target.x + away.x, target.z + away.z, 'jalan pelan'));
      }
      ari.look(target);
      transitionExpression(ari.ch, 'penasaran', 0.5);
      this.onEvent('ally', { step: 'investigate' });
    } else if (f.step === 3 && !ari.loco.busy) {
      f.step = 4;
      if (ari.ch.props.torch) command(() => ari.aimTorch(target));
      ari.look(target);
    }
    if (f.endAt !== null && f.t >= f.endAt) this.releaseAlly();
  }
  /** Ari melihat perubahan itu, tetapi belum mengerti: menoleh, menatap, bingung. Tidak mendekati sumber. */
  updateWitness(f) {
    const ari = this.ally, lina = this.sensor.ch.object.position, p = ari.ch.object.position;
    if (f.step === 0 && f.t >= 2.2 && !ari.task && ['Idle', 'Walking', 'Running', 'Stopping', 'LookingAround'].includes(ari.state)) {
      f.step = 1; ari.set('idle'); f.token = ari.commands;
      ari.look(lina); ari.heading = Math.atan2(lina.x - p.x, lina.z - p.z);
      transitionExpression(ari.ch, 'bingung', 0.6);
      this.onEvent('ally', { step: 'witness' });
    } else if (f.step === 1 && f.t >= 6.5) {
      f.step = 2; transitionExpression(ari.ch, 'khawatir', 0.6);
    }
    if (f.endAt !== null && f.t >= f.endAt) this.releaseAlly();
  }
  releaseAlly() {
    const f = this.follow, ari = this.ally;
    this.follow = null;
    if (f && ari && f.step > 0 && ari.commands === f.token) ari.set('idle');
    if (f && ari && f.step > 0) transitionExpression(ari.ch, 'netral', 0.6);
  }

  /** Kekuatan persepsi 0..1 untuk efek dan audio: intensitas x kedekatan, dilandaikan. */
  updateStrength(dt) {
    let want = 0;
    const a = this.current?.anomaly ?? this.focus;
    if (a && a.active && !a.rearmed) {
      const near = clamp(1 - this.distance(a) / (a.radius * EXIT), 0, 1);
      want = a.intensity * (0.55 + 0.45 * near) * (this.current ? 1 : 0.35); // sisa rasa setelah reaksi
    }
    this.strength = damp(this.strength, want, want > this.strength ? 2.2 : 1.4, dt);
    if (this.strength < 0.004 && want === 0) { this.strength = 0; this.focus = this.current?.anomaly ?? null; }
    this.state = this.current ? ((this.current.overlay ? this.sensor.senseRun?.t ?? 0 : this.sensor.t) >= this.current.reaction.warnAt ? 'warning' : 'detecting')
      : this.anomalies.some((x) => x.status === 'cooldown') ? 'cooldown' : 'idle';
  }
  dispose() { this.reset(); }
}
