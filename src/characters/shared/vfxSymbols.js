// Simbol VFX emosi, digambar sendiri dengan canvas 2D (bukan emoji Unicode) agar tampilnya sama di semua platform.
// Modul ini tidak menyentuh DOM saat dimuat; canvas hanya dibuat saat tekstur pertama diminta.
import * as THREE from 'three';

export const SYMBOL_PX = 128;

const PAINT = {
  exclaim(x, s) {
    x.fillStyle = '#ffd23f'; x.strokeStyle = '#1b1b1f'; x.lineWidth = s * 0.05;
    x.beginPath(); x.rect(s * 0.4, s * 0.1, s * 0.2, s * 0.52); x.fill(); x.stroke();
    x.beginPath(); x.arc(s * 0.5, s * 0.8, s * 0.1, 0, Math.PI * 2); x.fill(); x.stroke();
  },
  question(x, s) {
    x.fillStyle = '#ffd23f'; x.strokeStyle = '#1b1b1f'; x.lineWidth = s * 0.05;
    x.font = `bold ${Math.round(s * 0.78)}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.strokeText('?', s / 2, s / 2 + s * 0.03); x.fillText('?', s / 2, s / 2 + s * 0.03);
  },
  vein(x, s) { // urat marah kartun: empat lengkung di sudut
    x.strokeStyle = '#d7263d'; x.lineWidth = s * 0.1; x.lineCap = 'round';
    for (const [cx, cy] of [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]]) {
      x.beginPath(); x.arc(s * cx, s * cy, s * 0.12, 0.2, Math.PI * 1.6); x.stroke();
    }
  },
  flame(x, s) {
    const tongue = (cx, top, w, color) => {
      x.fillStyle = color; x.beginPath(); x.moveTo(cx - w, s * 0.95);
      x.quadraticCurveTo(cx - w * 1.2, s * 0.5, cx, top); x.quadraticCurveTo(cx + w * 1.2, s * 0.5, cx + w, s * 0.95);
      x.closePath(); x.fill();
    };
    tongue(s * 0.5, s * 0.08, s * 0.22, '#e8590c'); tongue(s * 0.32, s * 0.35, s * 0.13, '#ff922b');
    tongue(s * 0.68, s * 0.32, s * 0.13, '#ff922b'); tongue(s * 0.5, s * 0.45, s * 0.1, '#ffe066');
  },
  smoke(x, s) {
    x.fillStyle = 'rgba(190,195,205,0.55)';
    for (const [cx, cy, r] of [[0.45, 0.55, 0.25], [0.6, 0.45, 0.22], [0.5, 0.35, 0.2], [0.35, 0.4, 0.17]]) {
      x.beginPath(); x.arc(s * cx, s * cy, s * r, 0, Math.PI * 2); x.fill();
    }
  },
  heat(x, s) {
    x.fillStyle = '#ff8c42';
    for (const [cx, cy] of [[0.3, 0.4], [0.5, 0.25], [0.7, 0.45]]) { x.beginPath(); x.arc(s * cx, s * cy, s * 0.07, 0, Math.PI * 2); x.fill(); }
  },
  steam(x, s) {
    x.strokeStyle = 'rgba(235,240,245,0.85)'; x.lineWidth = s * 0.06; x.lineCap = 'round';
    for (const dx of [0.35, 0.5, 0.65]) {
      x.beginPath(); x.moveTo(s * dx, s * 0.9);
      x.bezierCurveTo(s * (dx - 0.1), s * 0.65, s * (dx + 0.1), s * 0.5, s * dx, s * 0.1); x.stroke();
    }
  },
  shock(x, s) { // garis dampak radial
    x.strokeStyle = '#ffffff'; x.lineWidth = s * 0.05; x.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      x.beginPath(); x.moveTo(s * (0.5 + Math.cos(a) * 0.28), s * (0.5 + Math.sin(a) * 0.28));
      x.lineTo(s * (0.5 + Math.cos(a) * 0.46), s * (0.5 + Math.sin(a) * 0.46)); x.stroke();
    }
  },
  ring(x, s) {
    x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = s * 0.05;
    x.beginPath(); x.arc(s / 2, s / 2, s * 0.4, 0, Math.PI * 2); x.stroke();
  },
  starburst(x, s) {
    x.fillStyle = '#ffe066'; x.beginPath();
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? s * 0.2 : s * 0.46, a = (i * Math.PI) / 8;
      x[i ? 'lineTo' : 'moveTo'](s * 0.5 + Math.cos(a) * r, s * 0.5 + Math.sin(a) * r);
    }
    x.closePath(); x.fill();
  },
  star(x, s) {
    x.fillStyle = '#ffe066'; x.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.18 : s * 0.46, a = -Math.PI / 2 + (i * Math.PI) / 5;
      x[i ? 'lineTo' : 'moveTo'](s * 0.5 + Math.cos(a) * r, s * 0.5 + Math.sin(a) * r);
    }
    x.closePath(); x.fill();
  },
  sparkle(x, s) {
    x.fillStyle = '#e8fbff'; x.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? s * 0.08 : s * 0.46, a = (i * Math.PI) / 4;
      x[i ? 'lineTo' : 'moveTo'](s * 0.5 + Math.cos(a) * r, s * 0.5 + Math.sin(a) * r);
    }
    x.closePath(); x.fill();
  },
  heart(x, s) {
    x.fillStyle = '#ff5c8a'; x.beginPath(); x.moveTo(s * 0.5, s * 0.85);
    x.bezierCurveTo(s * 0.05, s * 0.6, s * 0.12, s * 0.12, s * 0.5, s * 0.32);
    x.bezierCurveTo(s * 0.88, s * 0.12, s * 0.95, s * 0.6, s * 0.5, s * 0.85); x.fill();
  },
  blush(x, s) {
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,120,150,0.8)'); g.addColorStop(1, 'rgba(255,120,150,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
  },
  sweat(x, s) { // tetes keringat dingin
    x.fillStyle = '#8fd3ff'; x.strokeStyle = '#2f6fa8'; x.lineWidth = s * 0.04;
    x.beginPath(); x.moveTo(s * 0.5, s * 0.1);
    x.quadraticCurveTo(s * 0.85, s * 0.55, s * 0.5, s * 0.85);
    x.quadraticCurveTo(s * 0.15, s * 0.55, s * 0.5, s * 0.1); x.fill(); x.stroke();
  },
  tremble(x, s) { // garis getar di tepi kepala
    x.strokeStyle = '#dfe9ff'; x.lineWidth = s * 0.06; x.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      x.beginPath(); x.moveTo(s * (0.2 + i * 0.3), s * 0.2); x.lineTo(s * (0.1 + i * 0.3), s * 0.8); x.stroke();
    }
  },
  blue(x, s) { // partikel dingin
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(90,162,255,0.9)'); g.addColorStop(1, 'rgba(90,162,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
  },
  dark(x, s) { // gumpalan gelap samar
    x.fillStyle = 'rgba(20,20,30,0.7)';
    for (const [cx, cy, r] of [[0.5, 0.5, 0.3], [0.35, 0.6, 0.2], [0.65, 0.4, 0.22]]) {
      x.beginPath(); x.arc(s * cx, s * cy, s * r, 0, Math.PI * 2); x.fill();
    }
  },
  tear(x, s) { // air mata: tetesan biru pucat dengan kilau
    x.fillStyle = '#9fd8ff'; x.strokeStyle = '#2f6fa8'; x.lineWidth = s * 0.035;
    x.beginPath(); x.moveTo(s * 0.5, s * 0.12);
    x.quadraticCurveTo(s * 0.82, s * 0.55, s * 0.5, s * 0.84);
    x.quadraticCurveTo(s * 0.18, s * 0.55, s * 0.5, s * 0.12); x.fill(); x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.arc(s * 0.42, s * 0.5, s * 0.06, 0, Math.PI * 2); x.fill();
  },
  zed(x, s) { // huruf Z untuk kantuk
    x.fillStyle = '#9be7ff'; x.strokeStyle = '#1b2a3a'; x.lineWidth = s * 0.04;
    x.font = `bold ${Math.round(s * 0.7)}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.strokeText('Z', s / 2, s / 2); x.fillText('Z', s / 2, s / 2);
  },
  bubble(x, s) { // gelembung pikiran
    x.fillStyle = 'rgba(245,247,250,0.95)'; x.strokeStyle = '#3a3f4b'; x.lineWidth = s * 0.04;
    x.beginPath(); x.arc(s * 0.55, s * 0.42, s * 0.34, 0, Math.PI * 2); x.fill(); x.stroke();
    for (const [cx, cy, r] of [[0.2, 0.84, 0.07], [0.3, 0.72, 0.1]]) {
      x.beginPath(); x.arc(s * cx, s * cy, s * r, 0, Math.PI * 2); x.fill(); x.stroke();
    }
  },
};

/**
 * Daftar jenis simbol. anchors: nama titik lampiran di kepala (lihat emotionVfx.ANCHORS);
 * motion: gerak dasar; prio: makin besar makin diutamakan saat konflik; horror: boleh tampil di mode horor.
 */
export const KINDS = {
  exclaim:   { paint: 'exclaim',   anchors: ['above'],                       size: 1.1, motion: 'pop',     prio: 5, horror: false },
  question:  { paint: 'question',  anchors: ['above'],                       size: 1.0, motion: 'spin',    prio: 4, horror: false },
  vein:      { paint: 'vein',      anchors: ['beside_l'],                    size: 0.9, motion: 'shake',   prio: 6, horror: false },
  flame:     { paint: 'flame',     anchors: ['above'],                       size: 1.2, motion: 'flicker', prio: 6, horror: false },
  smoke:     { paint: 'smoke',     anchors: ['above'],                       size: 1.3, motion: 'rise',    prio: 3, horror: true },
  heat:      { paint: 'heat',      anchors: ['forehead'],                    size: 0.8, motion: 'bob',     prio: 2, horror: false },
  steam:     { paint: 'steam',     anchors: ['above'],                       size: 1.2, motion: 'rise',    prio: 3, horror: false },
  shock:     { paint: 'shock',     anchors: ['beside_l', 'beside_r'],        size: 1.2, motion: 'burst',   prio: 5, horror: false },
  ring:      { paint: 'ring',      anchors: ['above'],                       size: 1.2, motion: 'burst',   prio: 3, horror: false },
  starburst: { paint: 'starburst', anchors: ['above'],                       size: 1.1, motion: 'burst',   prio: 4, horror: false },
  star:      { paint: 'star',      anchors: ['beside_r', 'above'],           size: 0.9, motion: 'bob',     prio: 3, horror: false },
  sparkle:   { paint: 'sparkle',   anchors: ['beside_l', 'above'],           size: 0.7, motion: 'flicker', prio: 2, horror: false },
  heart:     { paint: 'heart',     anchors: ['above'],                       size: 0.9, motion: 'rise',    prio: 3, horror: false },
  blush:     { paint: 'blush',     anchors: ['cheek_l', 'cheek_r'],          size: 1.1, motion: 'pop',     prio: 2, horror: false },
  sweat:     { paint: 'sweat',     anchors: ['beside_r'],                    size: 0.8, motion: 'drip',    prio: 5, horror: true },
  tremble:   { paint: 'tremble',   anchors: ['beside_l', 'beside_r'],        size: 0.9, motion: 'shake',   prio: 4, horror: true },
  blue:      { paint: 'blue',      anchors: ['beside_l', 'beside_r', 'forehead'], size: 0.6, motion: 'drip', prio: 1, horror: true },
  dark:      { paint: 'dark',      anchors: ['above', 'beside_l'],           size: 1.4, motion: 'rise',    prio: 2, horror: true },
  tear:      { paint: 'tear',    anchors: ['tear_l', 'tear_r'],           size: 0.7, motion: 'drip',    prio: 4, horror: true },
  zed:       { paint: 'zed',     anchors: ['above', 'beside_r'],          size: 0.9, motion: 'rise',    prio: 2, horror: false },
  bubble:    { paint: 'bubble',  anchors: ['beside_r'],                   size: 1.2, motion: 'bob',     prio: 3, horror: false },
};

const cache = new Map();

/** Tekstur canvas untuk satu jenis simbol. `make` dapat diganti (test) agar tidak memerlukan canvas. */
export function symbolTexture(kind, make = makeCanvasTexture) {
  if (!KINDS[kind]) throw new Error('simbol tidak dikenal: ' + kind);
  if (!cache.has(kind)) cache.set(kind, make(kind));
  return cache.get(kind);
}

function makeCanvasTexture(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SYMBOL_PX;
  PAINT[KINDS[kind].paint](canvas.getContext('2d'), SYMBOL_PX);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Lepas semua tekstur simbol yang di-cache (dipanggil saat halaman ditutup/diuji). */
export function disposeSymbolTextures() {
  for (const t of cache.values()) t.dispose?.();
  cache.clear();
}
