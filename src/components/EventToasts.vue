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
import { useI18n } from 'vue-i18n'
import { useGameStore } from 'stores/game'
import { ITEMS, CODEX, QUESTS } from 'src/story/lore'
import { ACHIEVEMENTS } from 'src/story/achievements'
import { audio } from 'src/audio/AudioEngine'
import { useLoc } from 'src/composables/loc'

const game = useGameStore()
const { t } = useI18n()
const { L } = useLoc()
const toasts = ref([])
const seen = new Set()
let lastStatSound = 0

watch(() => game.events.map(e => e.id).join(','), () => {
  for (const e of game.events) {
    if (seen.has(e.id)) continue
    seen.add(e.id)
    let ts = null
    if (e.type === 'item' && ITEMS[e.key]) {
      ts = { kind: e.delta > 0 ? 'gain' : 'lose', icon: ITEMS[e.key].icon, kicker: e.delta > 0 ? t('toast.gained') : t('toast.lost'), name: L(ITEMS[e.key].name) }
      audio.play(e.delta > 0 ? 'item' : 'stat_down')
    } else if (e.type === 'codex' && CODEX[e.key]) {
      ts = { kind: 'codex', icon: 'menu_book', kicker: t('toast.codex'), name: L(CODEX[e.key].title) }
      audio.play('codex')
    } else if (e.type === 'quest' && QUESTS[e.key]) {
      const k = e.delta === 'done' ? 'questDone' : e.delta === 'failed' ? 'questFailed' : 'questNew'
      ts = { kind: 'quest ' + e.delta, icon: e.delta === 'done' ? 'task_alt' : e.delta === 'failed' ? 'cancel' : QUESTS[e.key].icon, kicker: t('toast.' + k), name: L(QUESTS[e.key].title) }
      audio.play(e.delta === 'done' ? 'triumph' : e.delta === 'failed' ? 'stat_down' : 'codex')
    } else if (e.type === 'echo') {
      ts = { kind: 'echo', icon: 'diamond', kicker: t('toast.echo'), name: Math.min(e.delta, 3) + ' / 3' }
      audio.play('wonder')
    } else if (e.type === 'achv' && ACHIEVEMENTS[e.key]) {
      ts = { kind: 'achv', icon: ACHIEVEMENTS[e.key].icon, kicker: t('toast.achv'), name: L(ACHIEVEMENTS[e.key].title) }
      audio.play('triumph')
    } else if (e.type === 'stat') {
      const now = performance.now()
      if (now - lastStatSound > 300) { audio.play(e.delta > 0 ? 'stat_up' : 'stat_down'); lastStatSound = now }
    }
    if (ts) {
      ts.id = e.id
      toasts.value.push(ts)
      if (toasts.value.length > 4) toasts.value.shift()
      setTimeout(() => { toasts.value = toasts.value.filter(x => x.id !== ts.id) }, 3800)
    }
  }
})
</script>

<style lang="scss" scoped>
.toasts { position: fixed; z-index: 75; top: calc(78px + var(--safe-top)); left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; gap: 8px; pointer-events: none; width: min(340px, 88vw); }
.toast { display: flex; align-items: center; gap: 12px; padding: 10px 16px 10px 10px; border-radius: 14px; }
.ic { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--gold-hi); background: radial-gradient(circle, rgba(227, 181, 90, 0.3), rgba(227, 181, 90, 0.05)); box-shadow: 0 0 24px -4px rgba(227, 181, 90, 0.6); }
.codex .ic { color: #bff; background: radial-gradient(circle, rgba(95, 212, 208, 0.3), rgba(95, 212, 208, 0.05)); box-shadow: 0 0 24px -4px rgba(95, 212, 208, 0.6); }
.echo .ic { color: #ffd1f0; background: radial-gradient(circle, rgba(255, 180, 230, 0.3), rgba(255, 180, 230, 0.05)); box-shadow: 0 0 24px -4px rgba(255, 180, 230, 0.7); }
.quest .ic { color: #fff; background: radial-gradient(circle, rgba(227, 181, 90, 0.45), rgba(227, 181, 90, 0.08)); }
.quest.done .ic { color: #9dffcb; background: radial-gradient(circle, rgba(127, 224, 166, 0.35), rgba(127, 224, 166, 0.05)); box-shadow: 0 0 24px -4px rgba(127, 224, 166, 0.7); }
.quest.failed .ic, .lose .ic { color: #ffb0a0; background: rgba(255, 120, 100, 0.12); box-shadow: none; }
.k { font: 700 10px var(--f-ui); letter-spacing: .22em; text-transform: uppercase; color: var(--muted); }
.n { font: 600 19px/1.1 var(--f-display); color: var(--ink); }
.toast-enter-active { transition: all .7s cubic-bezier(.2, .8, .2, 1); }
.toast-leave-active { transition: all .6s ease; }
.toast-enter-from { opacity: 0; transform: translateY(-16px) scale(.92); }
// постижение: златна рамка и отблясък, който минава веднъж
.achv { position: relative; overflow: hidden; border: 1px solid rgba(255, 214, 140, 0.55); }
.achv .ic { color: #1a1206; background: radial-gradient(circle at 35% 30%, #fff2c8, #e3b55a 60%, #9a6a1c); box-shadow: 0 0 28px -2px rgba(255, 210, 120, 0.85); }
.achv::after { content: ''; position: absolute; inset: 0; background: linear-gradient(105deg, transparent 30%, rgba(255, 236, 190, 0.35) 50%, transparent 70%); transform: translateX(-100%); animation: achv-shine 1.6s .35s ease-out forwards; }
@keyframes achv-shine { to { transform: translateX(100%); } }
.toast-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
