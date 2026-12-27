// Definisi Lina: identitas, tampilan, dan gabungan modul karakternya.
import { anatomy } from './rig/LinaRig.js';
import { style, actions, expressions } from './animation/LinaAnimation.js';
import { addGear } from './model/LinaGear.js';
import { eyes } from './behavior/EyeStates.js';
import { sense } from './behavior/SixthSenseBehavior.js';

export const profile = {
  id: 'lina',
  name: 'Lina',
  epithet: 'The Sensitive',
  role: 'Protagonis utama / Supernatural Mystery Detector',
  identity: 'Penjelajah muda yang peka, dengan indra keenam terbatas untuk menangkap fenomena di luar persepsi biasa.',
  personality: ['cerdas', 'hati-hati', 'sensitif', 'intuitif', 'berempati', 'kadang cemas', 'berani meski takut'],
};

export const design = { hair: 0x17131a, hairAlt: 0x241d27, top: 0x941f2e, inner: 0xe4e6ea, sleeve: 0xe4e6ea, pants: 0x52687f, shoe: 0x8e2b33, sole: 0xe8e8e8, hairStyle: 'long' };

export const lina = { name: 'lina', label: 'Lina', design, anatomy, style, actions, expressions, addGear, sense, eyes };
