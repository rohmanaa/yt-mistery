// Ibu: hangat dan perhatian. Tampilan mengikuti gambar referensi (rambut ikal cokelat, syal krem).
import { anatomy } from './rig/MotherRig.js';
import { style, actions, expressions } from './animation/MotherAnimation.js';
import { addGear } from './model/MotherGear.js';

export const design = { hair: 0x52301c, hairAlt: 0x6a4127, top: 0xc3a87f, inner: 0x9c6b58, pants: 0x4b3c35, shoe: 0x6e4229, sole: 0x3a2517, scarf: 0xeee2c4, hairStyle: 'curly', outfit: 'cardigan', dressShoe: true };

export const mother = { name: 'mother', label: 'Ibu', design, anatomy, style, actions, expressions, addGear };
