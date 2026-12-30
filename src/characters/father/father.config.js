// Ayah: kepala keluarga yang mewarisi rumah lama. Model asli, bukan turunan Ari.
import { anatomy } from './rig/FatherRig.js';
import { style, actions, expressions } from './animation/FatherAnimation.js';
import { addGear } from './model/FatherGear.js';

export const design = { hair: 0x3d2615, hairAlt: 0x52351f, top: 0x6e4628, inner: 0x87907c, pants: 0x3a362d, shoe: 0x5a3820, sole: 0x2a1b10, hairStyle: 'father', outfit: 'jacket', dressShoe: true };

export const father = { name: 'father', label: 'Ayah', design, anatomy, style, actions, expressions, addGear };
