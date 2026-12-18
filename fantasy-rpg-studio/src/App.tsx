import { useRef, useState } from 'react'
import Phaser from 'phaser'
import GameCanvas, { getWorldScene } from './game/GameCanvas'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import type { GameSnapshot } from './types'

const initial: GameSnapshot = {
  hp: 100, maxHp: 100, level: 1, exp: 0, gold: 12,
  inventory: ['Small Potion'], message: 'Loading Emberfall...', nearby: null,
}

export default function App() {
  const [snapshot, setSnapshot] = useState<GameSnapshot>(initial)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [accountMessage, setAccountMessage] = useState('')
  const gameRef = useRef<Phaser.Game | null>(null)

  async function signInOrSignUp(mode: 'signin' | 'signup') {
    if (!supabase) {
      setAccountMessage('Supabase is not configured yet. Add your project URL and publishable key to .env.local.')
      return
    }
    if (!email || !password) {
      setAccountMessage('Enter an email and password first.')
      return
    }
    const result = mode === 'signup'
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    setAccountMessage(result.error?.message ?? (mode === 'signup'
      ? 'Account created. Check your email if confirmation is enabled.'
      : 'Signed in successfully.'))
  }

  async function saveGame() {
    if (!supabase) {
      setAccountMessage('Cloud save needs Supabase configuration. The game still works locally.')
      return
    }
    const { data: auth } = await supabase.auth.getUser()
    if (!auth.user) {
      setAccountMessage('Sign in before saving to the cloud.')
      return
    }
    const scene = getWorldScene(gameRef.current)
    if (!scene) return
    const saveData = scene.getSaveData()
    const { error } = await supabase.from('player_saves').upsert({
      user_id: auth.user.id,
      save_slot: 1,
      save_data: saveData,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,save_slot' })
    setAccountMessage(error?.message ?? 'Game saved to your cloud account.')
  }

  async function loadGame() {
    if (!supabase) {
      setAccountMessage('Cloud load needs Supabase configuration.')
      return
    }
    const { data: auth } = await supabase.auth.getUser()
    if (!auth.user) {
      setAccountMessage('Sign in before loading a cloud save.')
      return
    }
    const { data, error } = await supabase.from('player_saves')
      .select('save_data')
      .eq('user_id', auth.user.id)
      .eq('save_slot', 1)
      .maybeSingle()
    if (error) {
      setAccountMessage(error.message)
      return
    }
    if (!data) {
      setAccountMessage('No cloud save found yet.')
      return
    }
    getWorldScene(gameRef.current)?.loadSaveData(data.save_data)
    setAccountMessage('Cloud save loaded.')
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <div className="eyebrow">A BROWSER RPG PROTOTYPE</div>
          <h1>EMBERFALL <span>✦</span></h1>
        </div>
        <div className="topbar-right">
          <span className="online-dot" /> Browser build · v0.1
        </div>
      </header>

      <section className="game-layout">
        <div className="game-column">
          <div className="game-frame">
            <GameCanvas onUpdate={setSnapshot} gameRef={gameRef} />
          </div>
          <div className="controls-hint">
            <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / arrows <small>Move</small></span>
            <span><kbd>E</kbd> <small>Interact</small></span>
            <span><kbd>SPACE</kbd> <small>Attack</small></span>
          </div>
        </div>

        <aside className="sidebar">
          <section className="panel">
            <div className="panel-heading">CHARACTER STATUS</div>
            <div className="character-name">Wanderer <span>LV. {snapshot.level}</span></div>
            <div className="stat-label"><span>HP</span><b>{snapshot.hp}/{snapshot.maxHp}</b></div>
            <div className="bar"><div className="bar-fill hp" style={{ width: `${snapshot.hp / snapshot.maxHp * 100}%` }} /></div>
            <div className="stat-label"><span>EXP</span><b>{snapshot.exp}/100</b></div>
            <div className="bar"><div className="bar-fill exp" style={{ width: `${snapshot.exp}%` }} /></div>
            <div className="gold-line">◈ <b>{snapshot.gold}</b> gold</div>
          </section>

          <section className="panel">
            <div className="panel-heading">INVENTORY</div>
            <div className="inventory-grid">
              {snapshot.inventory.map((item, index) => (
                <div className="inventory-item" key={`${item}-${index}`} title={item}>
                  <span>{item === 'Small Potion' ? '🧪' : '🟢'}</span>
                  <small>{item}</small>
                </div>
              ))}
              {Array.from({ length: Math.max(0, 6 - snapshot.inventory.length) }).map((_, i) => (
                <div className="inventory-empty" key={`empty-${i}`} />
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">ADVENTURE LOG</div>
            <p className="log-message">{snapshot.message}</p>
            <div className="objective"><span>✦</span> Objective: Speak with Mira and defeat the slime.</div>
          </section>

          <section className="panel account-panel">
            <div className="panel-heading">CLOUD ACCOUNT</div>
            <p className="muted">{isSupabaseConfigured ? 'Supabase connected — sign in to use cloud saves.' : 'Optional: connect Supabase to enable accounts and cloud saves.'}</p>
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" type="email" />
            <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" />
            <div className="button-row">
              <button onClick={() => signInOrSignUp('signin')}>Sign in</button>
              <button className="secondary" onClick={() => signInOrSignUp('signup')}>Sign up</button>
            </div>
            <div className="button-row">
              <button className="save-button" onClick={saveGame}>Save game</button>
              <button className="secondary" onClick={loadGame}>Load save</button>
            </div>
            {accountMessage && <p className="account-message">{accountMessage}</p>}
          </section>
        </aside>
      </section>
      <footer>EMBERFALL · Prototype world · Built with Phaser, React, TypeScript and Vite</footer>
    </main>
  )
}
