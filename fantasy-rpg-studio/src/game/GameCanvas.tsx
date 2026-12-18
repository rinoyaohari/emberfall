import { useEffect, useRef, type MutableRefObject } from 'react'
import Phaser from 'phaser'
import { WorldScene } from './scenes/WorldScene'
import type { GameSnapshot } from '../types'

type Props = {
  onUpdate: (snapshot: GameSnapshot) => void
  gameRef: MutableRefObject<Phaser.Game | null>
}

export default function GameCanvas({ onUpdate, gameRef }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const updateRef = useRef(onUpdate)
  updateRef.current = onUpdate

  useEffect(() => {
    if (!hostRef.current) return
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: hostRef.current,
      width: 840,
      height: 560,
      backgroundColor: '#254b3b',
      pixelArt: true,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [new WorldScene({ onUpdate: (snapshot) => updateRef.current(snapshot) })],
    })
    gameRef.current = game
    return () => {
      game.destroy(true)
      gameRef.current = null
    }
  }, [gameRef])

  return <div className="game-host" ref={hostRef} aria-label="Emberfall RPG game canvas" />
}

export function getWorldScene(game: Phaser.Game | null): WorldScene | null {
  if (!game) return null
  return (game.scene.getScene('WorldScene') as WorldScene) ?? null
}

