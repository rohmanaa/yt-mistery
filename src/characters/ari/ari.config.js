// Definisi Ari: identitas, tampilan, dan gabungan modul karakternya.
import { anatomy } from './rig/AriRig.js';
import { style, actions, expressions } from './animation/AriAnimation.js';
import { addGear } from './model/AriGear.js';

export const profile = {
  id: 'ari',
  name: 'Ari',
  epithet: 'The Explorer',
  role: 'Protagonis utama / Mystery Explorer',
  identity: 'Penjelajah muda biasa yang berani, memecahkan misteri dengan logika, pengamatan, dan penyelidikan.',
  personality: ['penasaran', 'berani', 'logis', 'teliti mengamati', 'suka berpetualang', 'kadang impulsif', 'melindungi Lina'],
  strengths: ['menyelidiki bukti fisik', 'memecahkan teka-teki lingkungan', 'memahami mekanisme dan struktur tersembunyi', 'menarik deduksi logis', 'bertindak saat ada bahaya'],
  weaknesses: ['kadang mengabaikan peringatan', 'bisa terlalu percaya diri', 'sering mendahulukan penyelidikan daripada keselamatan', 'tidak selalu mengenali ancaman supranatural'],
};

export const design = { hair: 0x4a2815, hairAlt: 0x5e3519, top: 0x1d4aa8, inner: 0xe4e6ea, pants: 0x232c3c, shoe: 0x1d4aa8, sole: 0xe8e8e8, hairStyle: 'short' };

export const ari = { name: 'ari', label: 'Ari', design, anatomy, style, actions, expressions, addGear };
