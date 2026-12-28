// Thumbnail dari model asli proyek. Pose dan komposisi: production/config/thumbnail.json.
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, serve, openBrowser, openPage } from './lib.mjs';

const cfg = JSON.parse(await readFile(path.join(ROOT, 'production/config/thumbnail.json')));
const server = await serve(), browser = await openBrowser(), log = [];
try {
  const page = await openPage(browser, `${server.url}/index.html?render`, cfg, log);
  await page.waitForFunction('window.studio?.manager.world');
  await page.evaluate(async (c) => {
    const THREE = await import('three');
    const { setExpression } = await import('/src/characters/shared/CharacterBuilder.js');
    const { createSilhouette } = await import('/src/episodes/episode-01-hotel/entities/silhouette.js');
    let a = 307;
    Math.random = () => { a = (a * 48271) % 2147483647; return a / 2147483647; };
    document.body.classList.add('clean');
    const style = document.createElement('style');
    style.textContent = `
      *{animation:none!important;transition:none!important}
      html,body,#app{margin:0!important;padding:0!important;max-width:none!important;overflow:hidden;background:#000!important}
      body.clean #app{display:block;min-height:0}
      #stage{width:${c.width}px!important;height:${c.height}px!important;border:0!important;aspect-ratio:auto!important}
      #status,#fade,#caption,#page{display:none!important}
      .th{position:absolute;inset:0;z-index:5;font-family:Georgia,"Times New Roman",serif;color:#f6f1e4}
      .th-shade{background:linear-gradient(270deg,#030713e6 0%,#030713a0 30%,#0000 52%)}
      .th-text{position:absolute;right:42px;top:50%;transform:translateY(-50%);text-align:right;text-shadow:0 4px 0 #000,0 0 18px #000}
      .th-text h1{margin:0;font-size:80px;line-height:1.04;letter-spacing:.01em}
      .th-text h1 span{display:block;white-space:nowrap}
      .th-text h1 span:last-child{color:#ffb14a;font-size:128px}
      .th-text b{display:inline-block;margin-top:22px;font:800 26px/1 system-ui,sans-serif;letter-spacing:.3em;border:3px solid #ffb14a;padding:10px 6px 10px 14px}
      .th-channel{position:absolute;left:28px;top:22px;font:700 19px/1 system-ui,sans-serif;letter-spacing:.34em;color:#ffd9a0;text-shadow:0 2px 6px #000,0 0 12px #000}`;
    document.head.appendChild(style);

    const s = window.studio, stage = s.manager;
    s.load(c.scene);
    await new Promise((r) => setTimeout(r, 700)); // pindah adegan selesai setelah fade aplikasi
    s.engine.resize();
    stage.world.shots.__thumb = c.camera;
    s.cut('__thumb');
    for (const [name, p] of Object.entries(c.actors)) {
      const actor = stage.actors[name], o = actor.ch.object, [x, z] = p.at;
      o.position.set(x, 0.05, z);
      // turn: putaran dari arah menghadap kamera (positif = ke kanan layar)
      o.rotation.y = actor.heading = Math.atan2(c.camera.from[0] - x, c.camera.from[2] - z) + p.turn;
      if (p.torch) actor.aimTorch(new THREE.Vector3(...p.torch));
      if (p.lookAt) actor.look(new THREE.Vector3(...p.lookAt));
    }
    if (stage.actors.attendant) stage.actors.attendant.ch.object.visible = false;
    for (const [x, y, z] of c.silhouettes) {
      const figure = createSilhouette({ scale: 0.95, backlight: { color: 0xffbe63, w: 1.9, h: 2.8 } });
      figure.position.set(x, y - 1.4, z + 0.25);
      figure.visible = true;
      stage.world.group.add(figure);
    }
    for (const l of c.lights) {
      const light = new THREE.PointLight(l.color, l.intensity, 14, 1.4);
      light.position.set(...l.position);
      stage.world.group.add(light);
    }
    const hold = () => {
      for (const [name, p] of Object.entries(c.actors)) {
        const actor = stage.actors[name];
        setExpression(actor.ch, p.mood);
        if (p.lean) actor.body.lean = p.lean;
        if (!p.hold) continue;
        const target = stage.actors[p.hold.actor].ch.rig[p.hold.joint];
        target.updateWorldMatrix(true, false);
        actor.releasing = false;
        actor.hand.point.copy(target.getWorldPosition(new THREE.Vector3()));
        actor.hand.point.y -= 0.25;
        actor.hand.w = 1;
      }
    };
    for (let i = 0; i < 75; i++) { hold(); s.advance(1 / 30); }

    const el = (tag, cls, parent, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; parent.appendChild(e); return e; };
    const root = el('div', 'th th-shade', document.querySelector('#stage'));
    const box = el('div', 'th-text', root), h1 = el('h1', '', box);
    c.text.title.forEach((line) => el('span', '', h1, line));
    el('b', '', box, c.text.episode);
    el('div', 'th-channel', root, c.text.channel);
    s.engine.render();
  }, cfg);
  await page.waitForTimeout(600);
  const out = path.join(ROOT, cfg.output);
  await mkdir(path.dirname(out), { recursive: true });
  await page.locator('#stage').screenshot({ path: out });
  console.log(`Thumbnail: ${out}`);
  if (log.length) console.log(log.join('\n'));
} finally {
  await browser.close();
  server.close();
}
