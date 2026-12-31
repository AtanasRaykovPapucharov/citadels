// Постоянни данни между игрите: финали, кодекс, настройки
import { defineStore, acceptHMRUpdate } from 'pinia'
import { ENDINGS } from 'src/story/lore'
import { ACHIEVEMENTS } from 'src/story/achievements'

const KEY = 'citadels.meta.v1'
export const CHECKPOINT_KEY = 'citadels.checkpoint.v1'
const STATS = () => ({ battles: 0, rolls: 0, puzzles: 0, deaths: 0, choices: 0 })

function load () {
  let d = {}
  try { d = JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { d = {} }
  // По подразбиране - български. Пазим езика само ако играчът сам го е избрал
  // (по-старите версии го налучкваха от браузъра).
  if (d.settings && !d.settings.localeChosen) delete d.settings.locale
  return d
}

const prefersReduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const isMobile = typeof window !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)

export const useMetaStore = defineStore('meta', {
  state: () => {
    const d = load()
    return {
      endings: d.endings || {}, // id -> { at, count }
      codex: d.codex || [],
      plays: d.plays || 0,
      achievements: d.achievements || {}, // id -> време на отключване
      eventsSeen: d.eventsSeen || [], // случайни събития, видени във всички игри
      stats: { ...STATS(), ...(d.stats || {}) },
      settings: {
        music: 0.6,
        sfx: 0.8,
        muted: false,
        quality: isMobile ? 'medium' : 'high',
        textSpeed: 'normal', // slow | normal | fast | instant
        reducedMotion: prefersReduced,
        relaxed: false,
        locale: 'bg',
        localeChosen: false,
        haptics: true,
        ...(d.settings || {})
      }
    }
  },
  getters: {
    endingsFound: (s) => Object.keys(s.endings).filter(k => ENDINGS[k]).length,
    endingsTotal: () => Object.keys(ENDINGS).length,
    achievementsFound: (s) => Object.keys(s.achievements).filter(k => ACHIEVEMENTS[k]).length,
    achievementsTotal: () => Object.keys(ACHIEVEMENTS).length
  },
  actions: {
    persist () {
      try {
        localStorage.setItem(KEY, JSON.stringify({ endings: this.endings, codex: this.codex, plays: this.plays, achievements: this.achievements, eventsSeen: this.eventsSeen, stats: this.stats, settings: this.settings }))
      } catch (e) { /* пълно хранилище - продължаваме */ }
    },
    unlockEnding (id) {
      const isNew = !this.endings[id]
      const prev = this.endings[id] || { count: 0 }
      this.endings[id] = { at: Date.now(), count: prev.count + 1 }
      this.persist()
      return isNew
    },
    // Проверява всички още неотключени постижения; връща новите
    checkAchievements (ctx) {
      const fresh = []
      for (const [id, a] of Object.entries(ACHIEVEMENTS)) {
        if (this.achievements[id]) continue
        let ok = false
        try { ok = a.test({ ...ctx, m: this }) } catch (e) { ok = false }
        if (ok) { this.achievements[id] = Date.now(); fresh.push(id) }
      }
      if (fresh.length) this.persist()
      return fresh
    },
    seeEvent (id) {
      if (this.eventsSeen.includes(id)) return
      this.eventsSeen.push(id)
      this.persist()
    },
    bump (key, n = 1) {
      this.stats[key] = (this.stats[key] || 0) + n
    },
    unlockCodex (id) {
      if (this.codex.includes(id)) return false
      this.codex.push(id)
      this.persist()
      return true
    },
    resetAll () {
      this.endings = {}
      this.codex = []
      this.plays = 0
      this.achievements = {}
      this.eventsSeen = []
      this.stats = STATS()
      this.persist()
      try {
        localStorage.removeItem('citadels.save.v2')
        localStorage.removeItem(CHECKPOINT_KEY)
      } catch (e) { /* */ }
    }
  }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useMetaStore, import.meta.hot))
