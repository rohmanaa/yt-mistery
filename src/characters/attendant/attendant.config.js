// Petugas Hotel: karakter pendukung Episode 01.
import { anatomy } from './rig/AttendantRig.js';
import { style, actions, expressions } from './animation/AttendantAnimation.js';

export const design = { hair: 0x151114, hairAlt: 0x201a1e, top: 0x6f1726, inner: 0x6f1726, pants: 0x241c20, shoe: 0x1a1010, sole: 0x1a1010, hairStyle: 'cap' };

export const attendant = { name: 'attendant', label: 'Petugas', design, anatomy, style, actions, expressions };
