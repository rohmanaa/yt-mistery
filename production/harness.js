// Dijalankan di dalam index.html?render oleh produce.mjs. Memakai engine, pemutar, dan mixer aplikasi apa adanya.
(() => {
  const FPS = 30, DT = 1 / FPS;
  const s = window.studio;

  // ---------- tampilan produksi: teks besar, tanpa animasi CSS berbasis jam nyata ----------
  function setup(edit) {
    document.body.classList.add('clean');
    const style = document.createElement('style');
    const { size, bottom } = edit.subtitle;
    style.textContent = `
      *{animation:none!important;transition:none!important}
      html,body,#app{margin:0!important;padding:0!important;max-width:none!important;background:#000!important;overflow:hidden}
      body.clean #app{display:block;min-height:0}
      #stage{width:${edit.width}px!important;height:${edit.height}px!important;border:0!important;aspect-ratio:auto!important}
      #status,#fade{display:none!important}
      #caption{font:600 ${size}px/1.35 system-ui,"Segoe UI",sans-serif!important;bottom:${bottom}px!important;padding:0 8%!important;
        text-shadow:0 0 4px #000,0 2px 6px #000,0 0 18px #000!important}
      #page:not(.black):not(.white){transform:translateX(-50%) scale(2.6);transform-origin:top center}
      ${edit.burn ? '' : '#caption{opacity:0!important}'}
      .pv-title p{font:400 1.45vw/1.9 Georgia,serif;max-width:58vw;margin:0;color:#e4e1da}
      .pv{position:absolute;inset:0;z-index:5;pointer-events:none}
      .pv-title{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#f3eee2;font-family:Georgia,"Times New Roman",serif;text-shadow:0 4px 24px #000,0 0 8px #000}
      .pv-title small{font:600 1.35vw/1 system-ui,sans-serif;letter-spacing:.55em;color:#e0a860;margin-bottom:1.6vw}
      .pv-title h1{font:700 4vw/1.12 Georgia,serif;letter-spacing:.06em;margin:0;white-space:nowrap;text-transform:uppercase}
      .pv-title b{font:400 1.5vw/1 Georgia,serif;letter-spacing:.4em;margin-top:1.8vw;color:#b9c4dc}`;
    document.head.appendChild(style);
    const stage = document.querySelector('#stage');
    const layer = (cls) => { const d = document.createElement(cls === 'img' ? 'img' : 'div'); d.className = 'pv'; d.style.opacity = 0; stage.appendChild(d); return d; };
    window.pv.card = layer('pv-card'); window.pv.card.classList.add('pv-title');
    window.pv.still = layer('img');
    window.pv.cover = layer('pv-cover');
    s.engine.resize();
  }

  /** Angka acak berbiji: kedip, lirikan, dan derau sama di setiap putaran produksi. */
  function seed(n) {
    let a = (n * 2654435761) >>> 0;
    Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- urutan bingkai per segmen ----------
  const frames = (seg) => Math.round((seg.type === 'event' ? s.episode.timeline.find((e) => e.id === seg.id).duration : seg.seconds) * FPS);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ramp = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a || 1)));

  function card(seg, opacity) {
    const c = window.pv.card;
    if (c.dataset.id !== seg.id && seg.type === 'disclaimer') {
      c.dataset.id = seg.id;
      c.replaceChildren(Object.assign(document.createElement('p'), { textContent: seg.text }));
      Object.assign(c.style, { background: '#000', justifyContent: 'center', paddingTop: '0', textShadow: 'none' });
    }
    if (c.dataset.id !== seg.id) {
      c.dataset.id = seg.id;
      c.replaceChildren(...[['small', seg.kicker], ['h1', seg.title], ['b', seg.label]].map(([tag, text]) => Object.assign(document.createElement(tag), { textContent: text })));
      c.style.background = seg.type === 'endcard' ? '#000' : 'linear-gradient(#000a,#0000 55%)';
      // judul film di langit, di atas gedung; kartu penutup di tengah
      c.style.justifyContent = seg.type === 'endcard' ? 'center' : 'flex-start';
      c.style.paddingTop = seg.type === 'endcard' ? '0' : '3.2vw';
    }
    c.style.opacity = opacity;
  }

  let seg, index, total, steps, lastStep;
  async function begin(next, order) {
    seg = next; index = 0; total = frames(seg); lastStep = {};
    if (!steps) { const m = await import(new URL('src/systems/footsteps.js', location.href).href); steps = { take: m.takeContacts, surfaces: m.SURFACES }; }
    seed(order + 1);
    for (const a of Object.values(s.manager.actors ?? {})) a.loco.contacts?.splice(0); // sisa putaran sebelumnya dibuang
    window.pv.card.style.opacity = 0;
    s.player.stop();
    document.querySelector('#caption').textContent = '';
    // kartu teks tanpa adegan: latarnya hitam, bukan panggung studio bawaan
    s.engine.renderer.domElement.style.visibility = seg.type === 'disclaimer' || seg.type === 'endcard' ? 'hidden' : 'visible';
    if (seg.type === 'title') {
      s.load(seg.scene); await wait(600);
      for (const a of Object.values(s.manager.actors)) a.ch.object.visible = false;
      s.manager.world.shots.__title = seg.camera;
      s.cut('__title', seg.seconds);
      s.audio.scene(seg.scene); s.audio.music(...seg.music);
    } else if (seg.type === 'disclaimer') {
      s.audio.scene(null); s.audio.music(null);
    } else if (seg.type === 'endcard') {
      s.audio.scene(null); s.audio.music(...seg.music);
    } else {
      s.audio.scene(null);
      s.story(seg.id);
    }
    document.querySelector('#caption').style.visibility = seg.type === 'event' ? 'visible' : 'hidden';
    return total;
  }

  /** Majukan satu bingkai (tanpa menggambar) lalu atur lapisan transisi. Kembalikan false bila segmen habis. */
  function next(still) {
    if (index >= total) return false;
    const t = index * DT;
    if (seg.type === 'event') {
      if (index) s.player.tick(); s.advance(DT, false);
      // langkah kaki, sama dengan aplikasi live (Bootstrap.js): dipicu kontak telapak. Diam bila audio mati.
      for (const c of steps.take(s.manager.actors, t, lastStep)) s.audio.footstep(c, steps.surfaces[s.manager.id], s.engine.camera.position.distanceTo(c.at));
    }
    else if (seg.type === 'title') { s.advance(DT); card(seg, ramp(t, seg.titleAt, seg.titleAt + 1.4) * (1 - ramp(t, seg.seconds - 1.4, seg.seconds - 0.2))); }
    else {
      s.advance(DT);
      card(seg, ramp(t, seg.type === 'disclaimer' ? 0.3 : 0.8, seg.type === 'disclaimer' ? 1.3 : 2) * (1 - ramp(t, seg.seconds - 1.6, seg.seconds - 0.2)));
      if (seg.musicOutAt && t >= seg.musicOutAt) s.audio.music(null);
    }
    const tr = seg.in ?? { type: 'cut' }, left = 1 - ramp(t, 0, tr.seconds ?? 0.001);
    const cover = window.pv.cover, img = window.pv.still;
    cover.style.background = tr.type === 'white' ? '#eef4ff' : '#000';
    cover.style.opacity = tr.type === 'black' || tr.type === 'white' ? left : 0;
    img.style.opacity = tr.type === 'dissolve' && still ? left : 0;
    index++;
    return true;
  }
  async function setStill(url) { if (!url) return; window.pv.still.src = url; await window.pv.still.decode(); }
  function render() { s.engine.render(); }

  // ---------- audio: seluruh episode dicampur di OfflineAudioContext ----------
  let T = 0, offline = null, clips = [];
  const live = new Set(), captions = [];
  class ClipAudio {
    constructor(url) { this.src = url; this.loop = false; this.paused = true; this._v = 1; this._pos = 0; this.clip = null; }
    get volume() { return this._v; }
    set volume(v) { this._v = v; }
    get currentTime() { return this.paused ? this._pos : this._pos + (T - this.clip.start); }
    set currentTime(v) { this._pos = v; if (!this.paused) { this.close(); this.open(); } }
    open() { this.clip = { url: this.src, loop: this.loop, start: T, offset: this._pos, end: null, env: [[T, this._v]] }; clips.push(this.clip); }
    close() { this.clip.end = T; }
    play() { if (this.paused) { this.paused = false; this.open(); live.add(this); } return Promise.resolve(); }
    pause() { if (!this.paused) { this._pos = this.currentTime; this.close(); this.paused = true; live.delete(this); } }
  }
  /** Catat volume tiap file yang sedang berbunyi pada bingkai ini. */
  function sample() {
    for (const p of live) { const e = p.clip.env; if (e[e.length - 1][1] !== p.volume) e.push([T, p.volume]); }
    // teks dialog yang sedang tampil, untuk berkas subtitle
    const text = seg.type === 'event' ? document.querySelector('#caption').textContent : '';
    const last = captions.at(-1);
    if (last && last.end === null && last.text !== text) last.end = +T.toFixed(3);
    if (text && (!last || last.text !== text || (last.end !== null && last.end < T - DT))) captions.push({ start: +T.toFixed(3), end: null, text });
    T += DT;
  }

  async function audio(edit, config) {
    seed(99);
    const total = edit.segments.reduce((n, g) => n + frames(g), 0);
    offline = new OfflineAudioContext(2, Math.ceil(total * DT * config.sampleRate), config.sampleRate);
    // AudioManager memakai jam virtual T; semua node lain langsung milik konteks offline
    const ctx = new Proxy(offline, { get: (o, k) => (k === 'currentTime' ? T : k === 'resume' || k === 'suspend' ? () => {} : typeof o[k] === 'function' ? o[k].bind(o) : o[k]) });
    window.Audio = ClipAudio;
    window.AudioContext = function () { return ctx; };
    const a = s.audio;
    Object.assign(a.mixing, config.mixing);
    // di konteks offline, memutus node akan menghapus bunyi yang sudah dijadwalkan, jadi hanya file yang dihentikan
    a.cancel = () => { a.shots = []; for (const [key, p] of Object.entries(a.players)) if (key.startsWith('voice:') || key.startsWith('fx:')) p.pause(); };
    if (!a.on) a.toggle();
    const marks = [];
    for (const [i, g] of edit.segments.entries()) {
      marks.push({ id: g.id, start: +T.toFixed(3), frames: frames(g) });
      await begin(g, i);
      while (next(false)) sample();
    }
    for (const p of [...live]) p.close();
    for (const c of captions) c.end ??= +T.toFixed(3);
    // disclaimer ikut masuk subtitle, supaya versi Inggrisnya tersedia
    for (const [i, g] of edit.segments.entries()) if (g.type === 'disclaimer') captions.push({ start: marks[i].start + 0.3, end: marks[i].start + g.seconds - 0.3, text: g.text });
    captions.sort((x, y) => x.start - y.start);
    const buffers = new Map();
    for (const url of new Set(clips.map((c) => c.url))) buffers.set(url, await offline.decodeAudioData(await (await fetch(url)).arrayBuffer()));
    for (const c of clips) {
      const buffer = buffers.get(c.url), end = c.end ?? T;
      if (end - c.start <= 0 || (!c.loop && c.offset >= buffer.duration)) continue;
      const src = offline.createBufferSource(), gain = offline.createGain();
      src.buffer = buffer; src.loop = c.loop;
      gain.gain.setValueAtTime(c.env[0][1], c.start);
      for (const [at, v] of c.env.slice(1)) gain.gain.linearRampToValueAtTime(v, at);
      gain.gain.setValueAtTime(c.env[c.env.length - 1][1], Math.max(c.start, end - 0.02));
      gain.gain.linearRampToValueAtTime(0, end);
      src.connect(gain).connect(offline.destination);
      src.start(c.start, c.offset % buffer.duration); src.stop(end);
    }
    const out = await offline.startRendering();
    // WAV float 32-bit, dikirim ke Node per potongan
    const n = out.length, data = new Float32Array(n * 2), l = out.getChannelData(0), r = out.getChannelData(1);
    for (let i = 0; i < n; i++) { data[i * 2] = l[i]; data[i * 2 + 1] = r[i]; }
    window.pv.pcm = new Uint8Array(data.buffer);
    return { captions, bytes: window.pv.pcm.length, seconds: n / config.sampleRate, marks, clips: clips.map((c) => ({ file: c.url.split('/').slice(-2).join('/'), start: +c.start.toFixed(2), end: +(c.end ?? T).toFixed(2) })) };
  }
  const chunk = (from, size) => new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(new Blob([window.pv.pcm.subarray(from, from + size)]));
  });

  window.pv = { setup, begin, next, setStill, render, audio, chunk, frames };
})();
