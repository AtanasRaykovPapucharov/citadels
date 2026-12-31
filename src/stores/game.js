// ═══════════════════════════════════════════════════════════════════
//  Игровата логика: възли, ефекти, проверки, битки, пъзели,
//  задачи, ехота, случайни събития, компас, запис.
// ═══════════════════════════════════════════════════════════════════
import { defineStore, acceptHMRUpdate } from 'pinia'
import { NODES, START, COMPASS_GENERIC, COMPASS_LIES, EVENT_ZONES, sceneZone } from 'src/story/story'
import { QUESTS } from 'src/story/lore'
import { L } from 'src/story/t'
import { useMetaStore, CHECKPOINT_KEY } from './meta'

const SAVE = 'citadels.save.v2'
const STAT_KEYS = ['dah', 'glas', 'syanka']
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const EVENT_CHANCE = 0.24
// Полетата, които се пазят в записа (и в контролната точка)
const SAVE_FIELDS = ['nodeId', 'dah', 'glas', 'syanka', 'orin', 'echoes', 'items', 'flags', 'quests', 'history', 'visits', 'compassLeft', 'seed', 'turn', 'rolls', 'battlesWon', 'puzzles', 'minDah', 'past', 'after', 'seenEvents', 'lastEventTurn', 'startedAt']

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
    echoes: 0,
    items: [],
    flags: {},
    quests: {}, // id -> 'active' | 'done' | 'failed'
    history: [],
    visits: {},
    compassLeft: 3,
    seed: Math.floor(Math.random() * 1e9),
    turn: 0,
    rolls: 0,
    battlesWon: 0,
    puzzles: 0,
    minDah: 6, // най-ниският Дъх в тази игра (за постиженията)
    past: [], // финалите от предишни игри - светът ги помни
    after: null, // къде продължава историята след събитие
    seenEvents: [],
    lastEventTurn: 0,
    startedAt: Date.now(),
    events: [],
    ending: null
  }
}

let evId = 0

export const useGameStore = defineStore('game', {
  state: () => freshState(),

  getters: {
    node: (s) => NODES[s.nodeId],
    locale: () => useMetaStore().settings.locale || 'bg',
    paragraphs (s) {
      const node = NODES[s.nodeId]
      if (!node) return []
      const loc = this.locale
      const visit = s.visits[s.nodeId] || 1
      const out = []
      node.text.forEach((p, i) => {
        if (Array.isArray(p)) { if (p[0](s)) out.push(L(p[1], loc)) } else if (p && p.oneOf) {
          const r = hash(s.seed + ':' + s.nodeId + ':' + i + ':' + visit)
          out.push(L(p.oneOf[Math.floor(r * p.oneOf.length)], loc))
        } else out.push(L(p, loc))
      })
      return out
    },
    choices (s) {
      const node = NODES[s.nodeId]
      if (!node || !node.choices) return []
      const loc = this.locale
      return node.choices
        .map((c, i) => ({ ...c, index: i }))
        .filter(c => !c.if || c.if(s))
        .map(c => ({
          ...c,
          label: L(c.text, loc),
          hintL: c.hint ? L(c.hint, loc) : '',
          reqL: c.req ? L(c.req.label, loc) : '',
          locked: c.req ? !c.req.test(s) : false
        }))
    },
    questList (s) {
      return Object.entries(s.quests).map(([id, st]) => ({ id, st, q: QUESTS[id] })).filter(x => x.q)
    }
  },

  actions: {
    _event (type, key, delta) {
      this.events.push({ id: ++evId, type, key, delta })
      if (this.events.length > 14) this.events.splice(0, this.events.length - 14)
    },

    // Проверка на постиженията; новите излизат като известия
    _ach (trig, data) {
      const meta = useMetaStore()
      for (const id of meta.checkAchievements({ g: this, trig, data })) this._event('achv', id, 1)
    },

    setQuest (id, st) {
      if (!QUESTS[id]) return
      const cur = this.quests[id]
      if (cur === st || cur === 'done' || cur === 'failed') return
      if (st !== 'active' && !cur) { this.quests[id] = 'active' }
      this.quests[id] = st
      this._event('quest', id, st)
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
      if (this.dah < this.minDah) this.minDah = this.dah
      if (fx.orin) this.orin = clamp(this.orin + fx.orin, -5, 5)
      if (fx.add) for (const it of fx.add) if (!this.items.includes(it)) { this.items.push(it); this._event('item', it, 1) }
      if (fx.remove) for (const it of fx.remove) { const i = this.items.indexOf(it); if (i >= 0) { this.items.splice(i, 1); this._event('item', it, -1) } }
      if (fx.set) Object.assign(this.flags, fx.set)
      if (fx.echo) {
        this.echoes += fx.echo
        this._event('echo', 'echo', this.echoes)
        this.setQuest('q_echoes', 'active')
        if (this.echoes >= 3) this.setQuest('q_echoes', 'done')
      }
      if (fx.compass) this.compassLeft = clamp(this.compassLeft + fx.compass, 0, 5)
      if (fx.quest) for (const [q, st] of Object.entries(fx.quest)) this.setQuest(q, st)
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
      this.past = Object.keys(meta.endings)
      try { localStorage.removeItem(CHECKPOINT_KEY) } catch (e) { /* */ }
      this.enterNode(START)
    },

    enterNode (id, depth = 0) {
      if (id === '@after') id = this.after || 'end_lost'
      let node = NODES[id]
      if (!node) { console.warn('Липсващ възел', id); id = 'end_lost'; node = NODES[id] }
      if (!node.event) this.after = null
      this.nodeId = id
      this.visits[id] = (this.visits[id] || 0) + 1
      this.turn++
      this.applyFx(node.fx)
      if (node.redirectFx) node.redirectFx.forEach(r => { if (r.if(this)) this.applyFx(r.fx) })
      if (node.redirect && depth < 4) {
        const r = node.redirect.find(x => x.if(this))
        if (r) return this.enterNode(r.to, depth + 1)
      }
      // загубена битка, която по сюжет не е смърт: оцеляваш на косъм
      if (this.dah <= 0 && !node.ending && this._spare) { this.dah = 1 }
      this._spare = false
      if (this.dah <= 0 && !node.ending && depth < 4) return this.enterNode('end_lost', depth + 1)
      if (node.event) useMetaStore().seeEvent(id)
      if (node.ending) {
        this.ending = node.ending
        // главната задача се решава на финала
        this.setQuest('q_theo', this.flags.theo_free ? 'done' : 'failed')
        const meta = useMetaStore()
        const isNew = meta.unlockEnding(node.ending)
        this._event('ending', node.ending, isNew ? 1 : 0)
        if (node.ending === 'lost') { meta.bump('deaths'); meta.persist() }
        this.clearSave()
        this._ach('ending', node.ending)
      } else {
        this.ending = null
        if (node.chapter) this.saveCheckpoint()
        this.save()
      }
    },

    rng () { return Math.random() },

    // Изчислява изхода (без да го прилага)
    resolve (choice) {
      if (choice.battle) return { battle: choice.battle }
      if (choice.puzzle) return { puzzle: choice.puzzle }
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

    // Изход от битка / пъзел / таймер → нормален изход
    outcomeFrom (spec, result) {
      // spec: { win|pass, lose|fail, flee, winFx|passFx, loseFx|failFx, fleeFx }
      const ptype = spec.type // само пъзелите имат тип
      if (result === 'win' || result === 'pass') return { to: spec.win || spec.pass, fx: spec.winFx || spec.passFx, result, ptype }
      if (result === 'flee') return { to: spec.flee, fx: spec.fleeFx, result }
      const to = spec.lose || spec.fail
      // загуба в битка, която не води до смърт, не бива да убива
      return { to, fx: spec.loseFx || spec.failFx, result, ptype, spare: result === 'lose' && to !== 'end_lost' }
    },

    commit (choice, outcome) {
      const node = NODES[this.nodeId]
      const loc = this.locale
      this.history.push({
        node: this.nodeId,
        title: L(node.title, loc),
        choice: choice ? L(choice.text, loc) : '⌛',
        check: outcome.check ? { success: outcome.check.success, roll: outcome.check.roll, total: outcome.check.total, dc: outcome.check.dc } : null,
        result: outcome.result || null
      })
      const meta = useMetaStore()
      meta.bump('choices')
      if (outcome.check) { this.rolls++; meta.bump('rolls') }
      if (outcome.result === 'win') { this.battlesWon++; meta.bump('battles') }
      if (outcome.ptype && outcome.result === 'pass') { this.puzzles++; meta.bump('puzzles') }
      meta.persist()
      if (choice) this.applyFx(choice.fx)
      this.applyFx(outcome.fx)
      if (outcome.spare && this.dah <= 0) this.dah = 1
      let to = outcome.to
      if (to === '@after') to = this.after || 'end_lost'
      if (outcome.spare && to !== 'end_lost') { this._spare = true; if (this.dah <= 0) this.dah = 1 }
      if (outcome.check) this._ach('roll', outcome.check.roll)
      if (outcome.result === 'win') this._ach('battle', 'win')
      if (outcome.ptype) this._ach('puzzle', { type: outcome.ptype, result: outcome.result })
      this.enterNode(this._maybeEvent(to))
      if (!this.ending) this._ach('step')
    },

    // Непредсказуемост: понякога пътят се прекъсва от събитие
    _maybeEvent (to) {
      const tgt = NODES[to]
      const cur = NODES[this.nodeId]
      if (!tgt || tgt.ending || tgt.chapter || tgt.noEvent || tgt.event || cur.event) return to
      if (this.turn < 4 || this.turn - this.lastEventTurn < 4) return to
      const zone = tgt.zone || sceneZone(tgt.scene)
      const pool = (EVENT_ZONES[zone] || []).filter(e => !this.seenEvents.includes(e) && (!NODES[e].eventIf || NODES[e].eventIf(this)))
      if (!pool.length || this.rng() > EVENT_CHANCE) return to
      const e = pool[Math.floor(this.rng() * pool.length)]
      this.after = to
      this.seenEvents.push(e)
      this.lastEventTurn = this.turn
      return e
    },

    useCompass () {
      if (this.compassLeft <= 0 || !this.items.includes('compass')) return null
      const loc = this.locale
      this.compassLeft--
      this.applyFx({ syanka: 1 })
      const node = NODES[this.nodeId]
      let text
      let lie = false
      const r = this.rng()
      if (node.compass && r > 0.18) text = L(node.compass, loc)
      else if (r < 0.18) { text = L(COMPASS_LIES[Math.floor(this.rng() * COMPASS_LIES.length)], loc); lie = true } else text = L(COMPASS_GENERIC[Math.floor(this.rng() * COMPASS_GENERIC.length)], loc)
      if (lie) this._ach('compass_lie')
      let whisper = null
      if (this.syanka >= 5) {
        const w = this.rng() < 0.5
          ? { bg: '„Не се страхувай от бялото, Вела.“', en: '“Don’t be afraid of the white, Vela.”' }
          : { bg: '„Аз съм тук. Винаги съм била тук.“', en: '“I’m here. I have always been here.”' }
        whisper = L(w, loc)
      }
      return { text, lie, whisper }
    },

    _snapshot () {
      const data = {}
      SAVE_FIELDS.forEach(k => { data[k] = this[k] })
      return JSON.stringify(data)
    },

    save () {
      try { localStorage.setItem(SAVE, this._snapshot()) } catch (e) { /* */ }
    },

    load () {
      try {
        const d = JSON.parse(localStorage.getItem(SAVE))
        if (!d || !NODES[d.nodeId]) return false
        Object.assign(this, freshState(), d, { events: [], ending: null })
        return true
      } catch (e) { return false }
    },

    // Контролна точка: началото на всяка глава. След смърт можеш да продължиш оттам.
    saveCheckpoint () {
      try { localStorage.setItem(CHECKPOINT_KEY, this._snapshot()) } catch (e) { /* */ }
    },

    checkpointInfo () {
      try {
        const d = JSON.parse(localStorage.getItem(CHECKPOINT_KEY))
        const node = d && NODES[d.nodeId]
        if (!node || !node.chapter) return null
        return { nodeId: d.nodeId, chapter: node.chapter }
      } catch (e) { return null }
    },

    restoreCheckpoint () {
      try {
        const d = JSON.parse(localStorage.getItem(CHECKPOINT_KEY))
        if (!d || !NODES[d.nodeId]) return false
        Object.assign(this, freshState(), d, { events: [], ending: null })
        this.save()
        this._ach('checkpoint')
        return true
      } catch (e) { return false }
    },

    clearSave () { try { localStorage.removeItem(SAVE) } catch (e) { /* */ } }
  }
})

export const SAVE_KEY = SAVE

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useGameStore, import.meta.hot))
