export type GameSnapshot = {
  hp: number
  maxHp: number
  level: number
  exp: number
  gold: number
  inventory: string[]
  message: string
  nearby: 'npc' | 'enemy' | null
}

export type SavedGame = {
  hp: number
  level: number
  exp: number
  gold: number
  inventory: string[]
  x: number
  y: number
}
