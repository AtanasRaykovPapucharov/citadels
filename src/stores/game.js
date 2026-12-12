// ═══════════════════════════════════════════════════════════════════
//  Игровата логика: възли, ефекти, проверки със зар, компас, запис.
// ═══════════════════════════════════════════════════════════════════
import { defineStore, acceptHMRUpdate } from 'pinia'
import { NODES, START, COMPASS_GENERIC, COMPASS_LIES } from 'src/story/story'
import { useMetaStore } from './meta'

const SAVE = 'citadels.save.v1'
const STAT_KEYS = ['dah', 'glas', 'syanka']
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// детерминиран хеш за стабилни случайни варианти на текста
function hash (str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) }
  return (h >>> 0) / 4294967295
}

function freshState () {
  return {
    nodeId: START,
    dah: 6,
    glas: 3,
    syanka: 0,
    orin: 0,
    items: [],
    flags: {},
    history: [], // { node, title, choice }
    visits: {},
    compassLeft: 3,
    seed: Math.floor(Math.random() * 1e9),
    turn: 0,
    rolls: 0,
    startedAt: Date.now(),
    events: [], // опашка за UI: { id, type, key, delta }
    ending: null
  }
}

let evId = 0

export const useGameStore = defineStore('game', {
  state: () => freshState(),

  getters: {
    node: (s) => NODES[s.nodeId],
    hasSave: () => { try { return !!localStorage.getItem(SAVE) } catch (e) { return false } },
    // абзаците, които се виждат при текущото състояние
    paragraphs (s) {
      const node = NODES[s.nodeId]
      if (!node) return []
      const visit = s.visits[s.nodeId] || 1
      const out = []
      node.text.forEach((p, i) => {
        if (typeof p === 'string') out.push(p)
        else if (Array.isArray(p)) { if (p[0](s)) out.push(p[1]) } else if (p && p.oneOf) {
          const r = hash(s.seed + ':' + s.nodeId + ':' + i + ':' + visit)
          out.push(p.oneOf[Math.floor(r * p.oneOf.length)])
        }
      })
      return out
    },
    // изборите с изчислено състояние (заключен/видим)
    choices (s) {
      const node = NODES[s.nodeId]
      if (!node || !node.choices) return []
      return node.choices
        .map((c, i) => ({ ...c, index: i }))
        .filter(c => !c.if || c.if(s))
        .map(c => ({ ...c, locked: c.req ? !c.req.test(s) : false }))
    }
  },

  actions: {
    _event (type, key, delta) {
      this.events.push({ id: ++evId, type, key, delta })
      if (this.events.length > 12) this.events.splice(0, this.events.length - 12)
    },

    applyFx (fx) {
      if (!fx) return
      for (const k of STAT_KEYS) {
        if (fx[k]) {
          const before = this[k]
          this[k] = clamp(this[k] + fx[k], 0, 10)
          const d = this[k] - before
          if (d !== 0) this._event('stat', k, d)
        }
      }
      if (fx.orin) this.orin = clamp(this.orin + fx.orin, -5, 5)
      if (fx.add) {
        for (const it of fx.add) {
          if (!this.items.includes(it)) { this.items.push(it); this._event('item', it, 1) }
        }
      }
      if (fx.remove) {
        for (const it of fx.remove) {
          const i = this.items.indexOf(it)
          if (i >= 0) { this.items.splice(i, 1); this._event('item', it, -1) }
        }
      }
      if (fx.set) Object.assign(this.flags, fx.set)
      if (fx.codex) {
        const meta = useMetaStore()
        for (const c of fx.codex) if (meta.unlockCodex(c)) this._event('codex', c, 1)
      }
    },

    newGame () {
      const meta = useMetaStore()
      meta.plays++
      meta.persist()
      Object.assign(this, freshState())
      this.enterNode(START)
    },

    enterNode (id, depth = 0) {
      let node = NODES[id]
      if (!node) { console.warn('Липсващ възел', id); id = 'end_lost'; node = NODES[id] }
      this.nodeId = id
      this.visits[id] = (this.visits[id] || 0) + 1
      this.turn++
      this.applyFx(node.fx)
      if (node.redirectFx) node.redirectFx.forEach(r => { if (r.if(this)) this.applyFx(r.fx) })
      // пренасочване (напр. Глас 0 → Мълчание)
      if (node.redirect && depth < 4) {
        const r = node.redirect.find(x => x.if(this))
        if (r) return this.enterNode(r.to, depth + 1)
      }
      // смърт
      if (this.dah <= 0 && !node.ending && depth < 4) return this.enterNode('end_lost', depth + 1)
      if (node.ending) {
        this.ending = node.ending
        const meta = useMetaStore()
        const isNew = meta.unlockEnding(node.ending)
        this._event('ending', node.ending, isNew ? 1 : 0)
        this.clearSave()
      } else {
        this.ending = null
        this.save()
      }
    },

    rng () {
      // Math.random стига — непредсказуемостта е част от замисъла
      return Math.random()
    },

    // Изчислява изхода от избор (без да го прилага) — UI може да покаже зара преди това
    resolve (choice) {
      if (choice.check) {
        const ck = choice.check
        const roll = 1 + Math.floor(this.rng() * 12)
        const statVal = this[ck.stat] || 0
        const bonus = ck.bonus ? ck.bonus(this) : 0
        const total = roll + statVal + bonus
        let success = total >= ck.dc
        if (roll === 12) success = true
        if (roll === 1) success = false
        return {
          to: success ? ck.pass : ck.fail,
          fx: success ? ck.passFx : ck.failFx,
          check: { roll, statVal, bonus, bonusLabel: ck.bonusLabel, total, dc: ck.dc, success, stat: ck.stat, label: ck.label, crit: roll === 12 ? 'max' : (roll === 1 ? 'min' : null) }
        }
      }
      if (choice.random) {
        const opts = choice.random.map(o => ({ ...o, weight: typeof o.w === 'function' ? o.w(this) : o.w }))
        const sum = opts.reduce((a, o) => a + o.weight, 0)
        let r = this.rng() * sum
        let pick = opts[opts.length - 1]
        for (const o of opts) { r -= o.weight; if (r <= 0) { pick = o; break } }
        return { to: pick.to, fx: pick.fx, fate: true }
      }
      return { to: choice.to }
    },

    commit (choice, outcome) {
      const node = NODES[this.nodeId]
      this.history.push({ node: this.nodeId, title: node.title, choice: choice.text, check: outcome.check ? { success: outcome.check.success, roll: outcome.check.roll, total: outcome.check.total, dc: outcome.check.dc } : null })
      if (outcome.check) this.rolls++
      this.applyFx(choice.fx)
      this.applyFx(outcome.fx)
      this.enterNode(outcome.to)
    },

    useCompass () {
      if (this.compassLeft <= 0 || !this.items.includes('compass')) return null
      this.compassLeft--
      this.applyFx({ syanka: 1 })
      const node = NODES[this.nodeId]
      let text
      let lie = false
      const r = this.rng()
      if (node.compass && r > 0.18) text = node.compass
      else if (r < 0.18) { text = COMPASS_LIES[Math.floor(this.rng() * COMPASS_LIES.length)]; lie = true } else text = COMPASS_GENERIC[Math.floor(this.rng() * COMPASS_GENERIC.length)]
      let whisper = null
      if (this.syanka >= 5) whisper = this.rng() < 0.5 ? '„Не се страхувай от бялото, Вела.“' : '„Аз съм тук. Винаги съм била тук.“'
      return { text, lie, whisper }
    },

    save () {
      try {
        const data = {
          nodeId: this.nodeId, dah: this.dah, glas: this.glas, syanka: this.syanka, orin: this.orin,
          items: this.items, flags: this.flags, history: this.history, visits: this.visits,
          compassLeft: this.compassLeft, seed: this.seed, turn: this.turn, rolls: this.rolls, startedAt: this.startedAt
        }
        localStorage.setItem(SAVE, JSON.stringify(data))
      } catch (e) { /* */ }
    },

    load () {
      try {
        const d = JSON.parse(localStorage.getItem(SAVE))
        if (!d || !NODES[d.nodeId]) return false
        Object.assign(this, freshState(), d, { events: [], ending: null })
        return true
      } catch (e) { return false }
    },

    clearSave () {
      try { localStorage.removeItem(SAVE) } catch (e) { /* */ }
    }
  }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useGameStore, import.meta.hot))
