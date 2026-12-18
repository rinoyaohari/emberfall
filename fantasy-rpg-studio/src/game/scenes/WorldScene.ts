import Phaser from 'phaser'
import type { GameSnapshot, SavedGame } from '../../types'

type SceneCallbacks = {
  onUpdate: (snapshot: GameSnapshot) => void
}

export class WorldScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle
  private npc!: Phaser.GameObjects.Container
  private slime!: Phaser.GameObjects.Container
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private keys!: Record<string, Phaser.Input.Keyboard.Key>
  private hp = 100
  private level = 1
  private exp = 0
  private gold = 12
  private inventory = ['Small Potion']
  private message = 'Welcome to Emberfall. Find the villager near the well.'
  private nearby: 'npc' | 'enemy' | null = null
  private callbacks: SceneCallbacks
  private lastActionAt = 0
  private messageText!: Phaser.GameObjects.Text

  constructor(callbacks: SceneCallbacks) {
    super('WorldScene')
    this.callbacks = callbacks
  }

  create() {
    this.drawWorld()
    this.player = this.add.rectangle(420, 310, 22, 28, 0x60a5fa)
      .setStrokeStyle(2, 0xe0f2fe)
      .setDepth(5)

    this.npc = this.makeCharacter(290, 245, 0xfbbf24, 'Mira')
    this.slime = this.makeCharacter(590, 365, 0x4ade80, 'Slime')

    this.messageText = this.add.text(18, 18, this.message, {
      fontFamily: 'monospace', fontSize: '13px', color: '#e5e7eb',
      backgroundColor: '#111827cc', padding: { x: 10, y: 8 },
      wordWrap: { width: 430 },
    }).setScrollFactor(0).setDepth(20)

    this.cursors = this.input.keyboard!.createCursorKeys()
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,E,SPACE') as Record<string, Phaser.Input.Keyboard.Key>
    this.publish()
  }

  private drawWorld() {
    const g = this.add.graphics()
    g.fillStyle(0x254b3b).fillRect(0, 0, 840, 560)
    // Grass tiles
    for (let y = 0; y < 560; y += 40) {
      for (let x = 0; x < 840; x += 40) {
        if ((x / 40 + y / 40) % 3 === 0) {
          g.fillStyle(0x2b5942, 0.65).fillRect(x + 4, y + 5, 3, 3)
          g.fillRect(x + 24, y + 21, 2, 2)
        }
      }
    }
    // Path and village clearing
    g.fillStyle(0x92764d).fillRoundedRect(0, 275, 840, 70, 12)
    g.fillStyle(0x9f8358).fillRoundedRect(250, 130, 350, 300, 28)
    // Well
    g.fillStyle(0x64748b).fillCircle(290, 245, 27)
    g.lineStyle(5, 0xcbd5e1).strokeCircle(290, 245, 22)
    g.fillStyle(0x38bdf8).fillCircle(290, 245, 13)
    // Trees
    const trees = [[90,100],[160,430],[730,120],[740,450],[90,480],[650,90],[680,490]]
    trees.forEach(([x,y]) => {
      g.fillStyle(0x713f12).fillRect(x - 5, y + 12, 10, 25)
      g.fillStyle(0x14532d).fillCircle(x, y, 23)
      g.fillStyle(0x166534).fillCircle(x - 7, y - 8, 15)
    })
    // Cottage
    g.fillStyle(0xb45309).fillRect(470, 155, 90, 75)
    g.fillStyle(0x7f1d1d).fillTriangle(455, 160, 515, 112, 575, 160)
    g.fillStyle(0x451a03).fillRect(505, 190, 20, 40)
    g.fillStyle(0xfde68a).fillRect(480, 177, 14, 14)
    g.lineStyle(3, 0x1f2937).strokeRect(470, 155, 90, 75)
    // Decorative rocks
    g.fillStyle(0x94a3b8).fillEllipse(175, 210, 24, 15)
    g.fillEllipse(680, 270, 28, 18)
  }

  private makeCharacter(x: number, y: number, color: number, label: string) {
    const body = this.add.rectangle(0, 0, 23, 26, color).setStrokeStyle(2, 0x0f172a)
    const head = this.add.circle(0, -18, 9, 0xf5d0a9).setStrokeStyle(1, 0x422006)
    const name = this.add.text(0, -39, label, {
      fontFamily: 'monospace', fontSize: '11px', color: '#ffffff',
      backgroundColor: '#0f172acc', padding: { x: 4, y: 2 },
    }).setOrigin(0.5)
    return this.add.container(x, y, [body, head, name]).setDepth(4)
  }

  update(_time: number, delta: number) {
    const speed = 175
    const dt = Math.min(delta / 1000, 0.05)
    let dx = 0
    let dy = 0
    if (this.cursors.left.isDown || this.keys.A.isDown) dx -= 1
    if (this.cursors.right.isDown || this.keys.D.isDown) dx += 1
    if (this.cursors.up.isDown || this.keys.W.isDown) dy -= 1
    if (this.cursors.down.isDown || this.keys.S.isDown) dy += 1
    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy)
      this.player.x = Phaser.Math.Clamp(this.player.x + (dx / length) * speed * dt, 25, 815)
      this.player.y = Phaser.Math.Clamp(this.player.y + (dy / length) * speed * dt, 45, 525)
    }

    const npcDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.npc.x, this.npc.y)
    const enemyDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.slime.x, this.slime.y)
    this.nearby = npcDistance < 65 ? 'npc' : enemyDistance < 75 ? 'enemy' : null

    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) this.interact()
    if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) this.attack()

    this.player.setDepth(this.player.y)
    this.npc.setDepth(this.npc.y)
    this.slime.setDepth(this.slime.y)
  }

  private interact() {
    if (this.nearby === 'npc') {
      this.message = 'Mira: The forest is restless. Defeat the green slime to protect our village!'
    } else if (this.nearby === 'enemy') {
      this.message = 'A curious slime wiggles toward you. Press SPACE to attack!'
    } else {
      this.message = 'There is nobody close enough to talk to.'
    }
    this.refreshMessage()
    this.publish()
  }

  private attack() {
    if (this.nearby !== 'enemy') {
      this.message = 'No enemy in range. Move closer to the slime.'
      this.refreshMessage()
      this.publish()
      return
    }
    const now = this.time.now
    if (now - this.lastActionAt < 450) return
    this.lastActionAt = now
    this.message = 'You strike the slime! It dissolves into a small pile of coins.'
    this.gold += 8
    this.exp += 25
    this.inventory = [...this.inventory, 'Slime Gel']
    this.slime.setVisible(false)
    this.nearby = null
    if (this.exp >= 100) {
      this.exp -= 100
      this.level += 1
      this.message += ' Level up! You reached level ' + this.level + '.'
    }
    this.refreshMessage()
    this.publish()
  }

  private refreshMessage() {
    this.messageText.setText(this.message)
  }

  private publish() {
    this.callbacks.onUpdate({
      hp: this.hp, maxHp: 100, level: this.level, exp: this.exp,
      gold: this.gold, inventory: [...this.inventory],
      message: this.message, nearby: this.nearby,
    })
  }

  getSaveData(): SavedGame {
    return {
      hp: this.hp, level: this.level, exp: this.exp, gold: this.gold,
      inventory: [...this.inventory], x: this.player.x, y: this.player.y,
    }
  }

  loadSaveData(data: SavedGame) {
    this.hp = data.hp
    this.level = data.level
    this.exp = data.exp
    this.gold = data.gold
    this.inventory = data.inventory
    this.player.setPosition(data.x, data.y)
    this.message = 'Cloud save loaded. Welcome back, adventurer!'
    this.refreshMessage()
    this.publish()
  }
}
