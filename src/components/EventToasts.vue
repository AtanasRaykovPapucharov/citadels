<template>
  <div class="toasts">
    <transition-group name="toast">
      <div v-for="t in toasts" :key="t.id" class="toast glass" :class="t.kind">
        <div class="ic"><q-icon :name="t.icon" size="22px" /></div>
        <div class="txt">
          <div class="k">{{ t.kicker }}</div>
          <div class="n">{{ t.name }}</div>
        </div>
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useGameStore } from 'stores/game'
import { ITEMS, CODEX } from 'src/story/lore'
import { audio } from 'src/audio/AudioEngine'

const game = useGameStore()
const toasts = ref([])
const seen = new Set()
let lastStatSound = 0

watch(() => game.events.map(e => e.id).join(','), () => {
  for (const e of game.events) {
    if (seen.has(e.id)) continue
    seen.add(e.id)
    let t = null
    if (e.type === 'item' && ITEMS[e.key]) {
      t = { kind: e.delta > 0 ? 'gain' : 'lose', icon: ITEMS[e.key].icon, kicker: e.delta > 0 ? 'Придоби' : 'Изгуби', name: ITEMS[e.key].name }
      audio.play(e.delta > 0 ? 'item' : 'stat_down')
    } else if (e.type === 'codex' && CODEX[e.key]) {
      t = { kind: 'codex', icon: 'menu_book', kicker: 'Нов запис в кодекса', name: CODEX[e.key].title }
      audio.play('codex')
    } else if (e.type === 'stat') {
      const now = performance.now()
      if (now - lastStatSound > 300) { audio.play(e.delta > 0 ? 'stat_up' : 'stat_down'); lastStatSound = now }
    }
    if (t) {
      t.id = e.id
      toasts.value.push(t)
      setTimeout(() => { toasts.value = toasts.value.filter(x => x.id !== t.id) }, 3600)
    }
  }
})
</script>

<style lang="scss" scoped>
.toasts { position: fixed; z-index: 55; top: calc(78px + var(--safe-top)); left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; gap: 8px; pointer-events: none; width: min(340px, 88vw); }
.toast { display: flex; align-items: center; gap: 12px; padding: 10px 16px 10px 10px; border-radius: 14px; }
.ic { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--gold-hi); background: radial-gradient(circle, rgba(227, 181, 90, 0.3), rgba(227, 181, 90, 0.05)); box-shadow: 0 0 24px -4px rgba(227, 181, 90, 0.6); }
.codex .ic { color: #bff; background: radial-gradient(circle, rgba(95, 212, 208, 0.3), rgba(95, 212, 208, 0.05)); box-shadow: 0 0 24px -4px rgba(95, 212, 208, 0.6); }
.lose .ic { color: #ffb0a0; background: rgba(255, 120, 100, 0.12); box-shadow: none; }
.k { font: 700 10px var(--f-ui); letter-spacing: .22em; text-transform: uppercase; color: var(--muted); }
.n { font: 600 19px/1.1 var(--f-display); color: var(--ink); }
.toast-enter-active { transition: all .7s cubic-bezier(.2, .8, .2, 1); }
.toast-leave-active { transition: all .6s ease; }
.toast-enter-from { opacity: 0; transform: translateY(-16px) scale(.92); filter: blur(6px); }
.toast-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
