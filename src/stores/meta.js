// Постоянни данни между игрите: финали, кодекс, настройки
import { defineStore, acceptHMRUpdate } from 'pinia'
import { ENDINGS } from 'src/story/lore'

const KEY = 'citadels.meta.v1'

function load () {
  let d = {}
  try { d = JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { d = {} }
  // По подразбиране — български. Пазим езика само ако играчът сам го е избрал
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
        ...(d.settings || {})
      }
    }
  },
  getters: {
    endingsFound: (s) => Object.keys(s.endings).filter(k => ENDINGS[k]).length,
    endingsTotal: () => Object.keys(ENDINGS).length
  },
  actions: {
    persist () {
      try {
        localStorage.setItem(KEY, JSON.stringify({ endings: this.endings, codex: this.codex, plays: this.plays, settings: this.settings }))
      } catch (e) { /* пълно хранилище — продължаваме */ }
    },
    unlockEnding (id) {
      const isNew = !this.endings[id]
      const prev = this.endings[id] || { count: 0 }
      this.endings[id] = { at: Date.now(), count: prev.count + 1 }
      this.persist()
      return isNew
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
      this.persist()
      try { localStorage.removeItem('citadels.save.v2') } catch (e) { /* */ }
    }
  }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useMetaStore, import.meta.hot))
