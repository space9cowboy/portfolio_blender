import { Select } from '@react-three/postprocessing'
import { useCursor } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { isInteractive, type ObjectConfig } from '../../config/objects'
import { useAppStore } from '../../store/useAppStore'
import { ModelNode } from '../models/ModelNode'
import { PlaceholderMesh } from './PlaceholderMesh'
import { RoomPlaceholder } from './RoomPlaceholder'

/**
 * Objet générique de la pièce : GLB (ou placeholder) + survol (curseur, contour) + clic.
 * Ne contient aucun contenu : tout vient de objects.ts (et du store).
 */
export function InteractiveObject({ config }: { config: ObjectConfig }) {
  const interactive = isInteractive(config)
  const hovered = useAppStore((state) => state.hoveredId === config.id)
  const selected = useAppStore((state) => state.selectedId === config.id)
  const setHovered = useAppStore((state) => state.setHovered)
  const select = useAppStore((state) => state.select)

  useCursor(interactive && hovered)

  const fallback =
    config.placeholder.shape === 'room' ? (
      <RoomPlaceholder name={config.node} />
    ) : (
      <PlaceholderMesh name={config.node} placeholder={config.placeholder} />
    )
  const model = <ModelNode url={config.model} node={config.node} fallback={fallback} />

  if (!interactive) return model

  const onPointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    setHovered(config.id)
  }
  const onPointerOut = () => {
    if (useAppStore.getState().hoveredId === config.id) setHovered(null)
  }
  const onClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    select(config.id)
  }

  return (
    <Select enabled={hovered && !selected}>
      <group onPointerOver={onPointerOver} onPointerOut={onPointerOut} onClick={onClick}>
        {model}
      </group>
    </Select>
  )
}
