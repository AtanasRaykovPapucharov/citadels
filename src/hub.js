// =====================================================================
// Game Book Hub – прогрес и резултати в профила на читателя (хъб → Профил → Прогрес).
// Слуша хранилищата на книгата и праща към хъба: „докъде си стигнал“ (gbh.status),
// откритите краища (gbh.ending), стигнатите глави и задачите, завършването (gbh.complete).
// Кодът на книгата не зависи от това: без хъба (директно отваряне) нищо не се праща.
// Вика се от src/boot/gbh.js, след като книгата е тръгнала.
// =====================================================================
import { watch } from 'vue'
import { useGameStore } from './stores/game'
import { useMetaStore } from './stores/meta'
import { NODES } from './story/story'

// ---- общо за всички книги: безопасно извикване (книгата никога не спира заради хъба) ----
export const safe = (fn) => {
  try {
    const r = fn()
    if (r && typeof r.catch === 'function') r.catch(() => {})
  } catch {
    /* книгата продължава */
  }
}

/** краят се праща към хъба само веднъж (SDK-то помни откритите краища на устройството) */
export const endingOnce = (gbh, id) => {
  if (!id) return
  const seen = gbh.localEndings?.() ?? []
  if (seen.includes(String(id))) return
  safe(() => gbh.ending(String(id)))
}

/** „Докъде си стигнал“ – само ако се е променило (иначе нищо не се праща) */
let lastStatus = ''
export const statusIfChanged = (gbh, s) => {
  const key = JSON.stringify(s)
  if (key === lastStatus) return
  lastStatus = key
  safe(() => gbh.status(s))
}

// частите на книгата: действие → { num, title } (от първия възел с „chapter“ във всяко действие)
const ACTS = {}
for (const n of Object.values(NODES)) {
  if (n?.chapter && n.act !== undefined && !ACTS[n.act]) ACTS[n.act] = n.chapter
}
const tx = (v, lang) => (v && typeof v === 'object' ? v[lang] ?? v.bg ?? '' : String(v ?? ''))

export function connectHub ({ store, gbh }) {
  const game = useGameStore(store)
  const meta = useMetaStore(store)

  const sendStatus = () => {
    // случайните събития нямат своя част (всички са act: 2) - броим частта, към която продължава историята
    const cur = NODES[game.nodeId]
    const node = cur?.event && game.after ? NODES[game.after] : cur
    if (!node || node.act === undefined) return
    const ch = ACTS[node.act]
    const pct = Math.min(100, Math.round((node.act / 4) * 100))
    if (!ch) return statusIfChanged(gbh, { percent: pct })
    statusIfChanged(gbh, {
      label: `${tx(ch.num, 'bg')}: ${tx(ch.title, 'bg')}`,
      label_en: `${tx(ch.num, 'en')}: ${tx(ch.title, 'en')}`,
      percent: pct
    })
  }
  sendStatus()
  watch(() => game.nodeId, sendStatus)

  // краищата – и откритите преди връзката с хъба
  watch(
    () => Object.keys(meta.endings || {}).join(','),
    () => Object.keys(meta.endings || {}).forEach((id) => endingOnce(gbh, id)),
    { immediate: true }
  )
  meta.$onAction(({ name, after }) => {
    if (name === 'unlockEnding') after(() => safe(() => gbh.complete()))
  })
}
