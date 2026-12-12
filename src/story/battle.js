// ═══════════════════════════════════════════════════════════════════
//  Логика на походовите битки.
//  Играчът вижда „намерението“ на врага и избира: Удар, Песен,
//  Отбрана, Предмет или Бягство. Здравето е реалният показател Дъх.
// ═══════════════════════════════════════════════════════════════════
import { ENEMIES } from './enemies'

const d12 = () => 1 + Math.floor(Math.random() * 12)

export function songBonus (game, enemyId) {
  let b = 0
  if (game.items.includes('bell')) b += 1
  if (game.items.includes('score')) b += 1
  if (game.items.includes('tuning')) b += enemyId === 'xera' ? 3 : 2
  b += Math.min(3, game.echoes || 0)
  if (game.flags.kids_awake && enemyId === 'xera') b += 1
  return b
}
export function strikeBonus (game) {
  return game.items.includes('harpoon') ? 1 : 0
}

export function createBattle (id, opts = {}) {
  const def = ENEMIES[id]
  const pat = def.pattern
  const start = Math.floor(Math.random() * Math.min(2, pat.length))
  const b = {
    id, def, opts,
    hp: def.hp, maxHp: def.hp,
    round: 1, patIdx: start, intent: pat[start],
    stunned: false, dodge: false, bonusNext: 0,
    used: [], featherReady: false, masked: false,
    over: null // 'win' | 'lose' | 'flee'
  }
  return b
}

function chance (bonusTotal, dc) {
  let ok = 0
  for (let r = 1; r <= 12; r++) { let s = r + bonusTotal >= dc; if (r === 12) s = true; if (r === 1) s = false; if (s) ok++ }
  return Math.round(ok / 12 * 100)
}

export function guardUp (b) { const m = b.def.moves[b.intent]; return m && m.kind === 'guard' }

export function chances (b, game) {
  const g = guardUp(b) ? 3 : 0
  return {
    strike: b.def.immune && b.def.immune.includes('strike') ? 0 : (b.featherReady ? 100 : chance(game.dah + strikeBonus(game) + b.bonusNext, b.def.strikeDc + g)),
    song: b.def.immune && b.def.immune.includes('song') ? 0 : chance(game.glas + songBonus(game, b.id) + b.bonusNext, b.def.songDc + g),
    flee: b.def.fleeDc ? chance(game.dah + b.bonusNext, b.def.fleeDc) : 0
  }
}

export function usableItems (b, game) {
  const out = []
  for (const it of ['bell', 'feather', 'mask', 'tuning']) {
    if (game.items.includes(it) && !b.used.includes(it)) out.push(it)
  }
  return out
}

// Изпълнява действие. Връща списък от събития за анимация/лог.
export function act (b, game, action, item) {
  const ev = []
  const g = guardUp(b) ? 3 : 0
  let roll = null
  b.dodge = false
  const bonus = b.bonusNext
  b.bonusNext = 0

  if (action === 'strike') {
    if (b.featherReady) {
      b.featherReady = false
      const dmg = (b.def.strikeDmg || 2) + 2 + strikeBonus(game)
      b.hp = Math.max(0, b.hp - dmg)
      ev.push({ type: 'hit', who: 'enemy', dmg, crit: true, key: 'feather_hit' })
    } else {
      roll = d12()
      const total = roll + game.dah + strikeBonus(game) + bonus
      const hit = roll === 12 || (roll !== 1 && total >= b.def.strikeDc + g)
      ev.push({ type: 'roll', roll, total, dc: b.def.strikeDc + g, hit, kind: 'strike' })
      if (hit) {
        const dmg = ((b.def.strikeDmg || 2) + strikeBonus(game)) * (roll === 12 ? 2 : 1)
        b.hp = Math.max(0, b.hp - dmg)
        ev.push({ type: 'hit', who: 'enemy', dmg, crit: roll === 12 })
      } else ev.push({ type: 'miss', who: 'player' })
    }
  } else if (action === 'song') {
    roll = d12()
    const total = roll + game.glas + songBonus(game, b.id) + bonus
    const hit = roll === 12 || (roll !== 1 && total >= b.def.songDc + g)
    ev.push({ type: 'roll', roll, total, dc: b.def.songDc + g, hit, kind: 'song' })
    if (hit) {
      const dmg = (b.def.songDmg || 2) * (roll === 12 ? 2 : 1)
      b.hp = Math.max(0, b.hp - dmg)
      ev.push({ type: 'hit', who: 'enemy', dmg, crit: roll === 12, song: true })
      if (b.def.songStun && b.hp > 0) { b.stunned = true; ev.push({ type: 'stun' }) }
    } else ev.push({ type: 'miss', who: 'player', song: true })
  } else if (action === 'dodge') {
    b.dodge = true
    b.bonusNext = 2
    ev.push({ type: 'dodge' })
  } else if (action === 'item') {
    b.used.push(item)
    if (item === 'bell') { b.stunned = true; ev.push({ type: 'item', item, key: 'bell' }, { type: 'stun' }) }
    if (item === 'feather') { b.featherReady = true; ev.push({ type: 'item', item, key: 'feather' }) }
    if (item === 'mask') { b.masked = true; ev.push({ type: 'item', item, key: 'mask' }) }
    if (item === 'tuning') { b.bonusNext = 4; ev.push({ type: 'item', item, key: 'tuning' }) }
  } else if (action === 'flee') {
    roll = d12()
    const total = roll + game.dah + bonus
    const ok = roll === 12 || (roll !== 1 && total >= b.def.fleeDc)
    ev.push({ type: 'roll', roll, total, dc: b.def.fleeDc, hit: ok, kind: 'flee' })
    if (ok) { b.over = 'flee'; ev.push({ type: 'fled' }); return ev }
    ev.push({ type: 'flee_fail' })
  }

  if (b.hp <= 0) { b.over = 'win'; ev.push({ type: 'win' }); return ev }

  // ход на врага
  const mv = b.def.moves[b.intent]
  if (b.stunned) {
    b.stunned = false
    ev.push({ type: 'enemy_stunned' })
  } else if (mv) {
    if (mv.kind === 'attack' || mv.kind === 'heavy') {
      let dmg = mv.dmg
      if (b.dodge) dmg = mv.kind === 'heavy' ? 0 : Math.floor(dmg / 2)
      if (mv.kind === 'heavy' && b.masked && dmg > 0) { b.masked = false; dmg = Math.max(0, dmg - 2); ev.push({ type: 'masked' }) }
      const stat = mv.stat || 'dah'
      if (dmg > 0) { game.applyFx({ [stat]: -dmg }); ev.push({ type: 'hit', who: 'player', dmg, stat, move: b.intent, heavy: mv.kind === 'heavy' }) } else ev.push({ type: 'evade', move: b.intent })
    } else if (mv.kind === 'drain') {
      if (b.masked) { b.masked = false; ev.push({ type: 'masked' }) } else if (b.dodge) { ev.push({ type: 'evade', move: b.intent }) } else { game.applyFx({ [mv.stat]: -mv.n }); ev.push({ type: 'hit', who: 'player', dmg: mv.n, stat: mv.stat, move: b.intent }) }
    } else if (mv.kind === 'shadow') {
      if (b.masked) { b.masked = false; ev.push({ type: 'masked' }) } else { game.applyFx({ syanka: mv.n }); ev.push({ type: 'shadow', n: mv.n, move: b.intent }) }
    } else if (mv.kind === 'heal') {
      const before = b.hp
      b.hp = Math.min(b.maxHp, b.hp + mv.n)
      ev.push({ type: 'heal', n: b.hp - before, move: b.intent })
    } else if (mv.kind === 'guard') {
      ev.push({ type: 'guarded', move: b.intent })
    }
  }

  // загуба?
  if (game.dah <= 0 || (b.def.glasLoses && game.glas <= 0)) { b.over = 'lose'; ev.push({ type: 'lose' }); return ev }

  // следващо намерение (понякога непредвидимо)
  const pat = b.def.pattern
  if (Math.random() < 0.2) b.patIdx = Math.floor(Math.random() * pat.length)
  else b.patIdx = (b.patIdx + 1) % pat.length
  b.intent = pat[b.patIdx]
  b.round++
  return ev
}
