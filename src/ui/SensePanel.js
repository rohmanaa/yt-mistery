import { speak } from '../characters/shared/speech.js';
// Kontrol adegan uji indra keenam dan teks peringatan Lina di atas gambar.
import { $ } from './PlayerControls.js';
import { SENSE_PRESETS, SENSE_PATH } from '../preview/sense.js';

export function setupSensePanel(manager, timeline, { onLine } = {}) {
  const caption = $('#caption'), row = $('#sense'), select = $('#anomaly');
  let left = 0; // sisa waktu tampil, dalam waktu cerita: ikut Jeda, Kecepatan, dan frame rate
  const show = (text) => { caption.textContent = text; left = Math.max(3.2, 2.2 + text.length * 0.075); }; // cukup lama sampai suara dialog selesai
  // halaman petunjuk di atas gambar, berdurasi waktu cerita seperti teks
  const sheet = document.createElement('div');
  sheet.id = 'page'; sheet.hidden = true; caption.parentElement.appendChild(sheet);
  let pageLeft = 0;
  const page = ({ title, today, rows, black, white }, seconds) => {
    sheet.className = black ? 'black' : white ? 'white' : '';
    if (black || white) { sheet.replaceChildren(); sheet.hidden = false; pageLeft = seconds; return; }
    const line = (text, tag = 'div') => Object.assign(document.createElement(tag), { textContent: text });
    sheet.replaceChildren(line(title, 'b'), line(today, 'small'), ...rows.map(([d, n]) => line(`${d}   ${n}`)));
    sheet.hidden = false; pageLeft = seconds;
  };
  manager.onSense = (type, data) => {
    if (type === 'warn') {
      show(`Lina: “${data.line}”`);
      const lina = manager.actors.lina;
      if (lina) speak(lina.ch, data.line);
      onLine?.(data);
    }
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
    page,
    say(who, text) {
      show(`${who}: “${text}”`);
      // hanya pembicara yang menggerakkan mulut
      for (const [name, a] of Object.entries(manager.actors)) { a.ch.speech = null; if (name === (who === 'Petugas' ? 'attendant' : who.toLowerCase())) speak(a.ch, text); }
    },
    sceneLoaded() { left = 0; pageLeft = 0; sheet.hidden = true; row.hidden = !manager.sense.get('pintu-tua'); caption.textContent = ''; apply(); },
    update(dt) {
      if (!sheet.hidden && (pageLeft -= dt) <= 0) sheet.hidden = true;
      if (left > 0 && (left -= dt) <= 0) caption.textContent = '';
      if (row.hidden) return;
      const s = manager.sense;
      $('#sense-state').textContent = `status: ${s.state} · kekuatan ${s.strength.toFixed(2)}`;
    },
  };
}
