// Satu pintu pembuatan karakter: model + rig + ekspresi awal + pengendali animasi.
import { createVoxelCharacter, setExpression } from './shared/CharacterBuilder.js';
import { AnimationController } from './shared/AnimationController.js';

export function createCharacter(def) {
  const ch = createVoxelCharacter(def);
  setExpression(ch, 'netral');
  return new AnimationController(ch);
}
