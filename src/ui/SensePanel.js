// Kontrol adegan uji indra keenam dan teks peringatan Lina di atas gambar.
import { $ } from './PlayerControls.js';
import { SENSE_PRESETS, SENSE_PATH } from '../preview/sense.js';

export function setupSensePanel(manager, timeline) {
  const caption = $('#caption'), row = $('#sense'), select = $('#anomaly');
  let hide = 0;
  manager.onSense = (type, data) => {
    if (type === 'warn') { caption.textContent = `Lina: “${data.line}”`; hide = performance.now() + 3500; }
    if (type === 'end' && data.reason !== 'done') caption.textContent = '';
  };
  const apply = () => {
    const a = manager.sense?.get('pintu-tua');
    if (a) manager.sense.configure(a.id, { active: select.value !== 'none', intensity: SENSE_PRESETS[select.value] });
  };
  const restart = () => { manager.resetActors(); apply(); caption.textContent = ''; };
  select.onchange = restart;
  row.querySelectorAll('button[data-go]').forEach((b) => {
    b.onclick = () => {
      const lina = manager.actors.lina, go = b.dataset.go;
      timeline.stop();
      if (go === 'walk') lina.walkTo(...SENSE_PATH.near);
      if (go === 'run') lina.walkTo(...SENSE_PATH.near, 'lari');
      if (go === 'leave') lina.walkTo(...SENSE_PATH.far);
      if (go === 'interrupt') lina.set('kaget');
      if (go === 'restart') restart();
    };
  });
  return {
    say(who, text) { caption.textContent = `${who}: “${text}”`; hide = performance.now() + 3200; },
    sceneLoaded() { row.hidden = !manager.sense.get('pintu-tua'); caption.textContent = ''; apply(); },
    update() {
      if (hide && performance.now() > hide) { hide = 0; caption.textContent = ''; }
      if (row.hidden) return;
      const s = manager.sense;
      $('#sense-state').textContent = `status: ${s.state} · kekuatan ${s.strength.toFixed(2)}`;
    },
  };
}
