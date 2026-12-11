import { OBJECT_LIST } from '../config/objects'
import { InteractiveObject } from './objects/InteractiveObject'

/** La pièce et tous ses objets, d'après le registre src/config/objects.ts. */
export function Room() {
  return (
    <group name="room-root">
      {OBJECT_LIST.map((config) => (
        <InteractiveObject key={config.id} config={config} />
      ))}
    </group>
  )
}
