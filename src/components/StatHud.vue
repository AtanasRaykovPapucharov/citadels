<template>
  <header class="hud">
    <div class="left">
      <div class="stats">
        <button
          v-for="(st, key) in STATS" :key="key" class="orb" :class="[{ pulse: pulses[key], low: key === 'dah' && game[key] <= 2 }]"
          :style="{ '--c': st.color }" :aria-label="`${L(st.name)}: ${game[key]} / 10`" @click="toggleInfo(key)"
        >
          <svg viewBox="0 0 44 44" class="ring">
            <circle cx="22" cy="22" r="19" class="track" />
            <circle cx="22" cy="22" r="19" class="val" :style="{ strokeDashoffset: 119.4 * (1 - game[key] / 10) }" />
          </svg>
          <q-icon :name="st.icon" class="ic" />
          <span class="num">{{ game[key] }}</span>
          <transition-group name="delta" tag="div" class="deltas">
            <span v-for="d in deltas[key]" :key="d.id" class="delta" :class="d.v > 0 ? 'up' : 'down'">{{ d.v > 0 ? '+' + d.v : d.v }}</span>
          </transition-group>
        </button>
        <transition name="rise">
          <div v-if="info" class="info glass" @click="info = null">
            <b :style="{ color: STATS[info].color }">{{ L(STATS[info].name) }}</b> — {{ L(STATS[info].desc) }}
          </div>
        </transition>
      </div>
      <button v-if="objective" class="obj" :class="{ flash: objFlash }" @click="$emit('quests')">
        <q-icon :name="objective.icon" size="14px" />
        <span class="ot">{{ objective.title }}</span>
        <span v-if="game.echoes" class="echo" :title="$t('hud.echoes')"><q-icon name="diamond" size="12px" />{{ Math.min(game.echoes, 3) }}/3</span>
      </button>
    </div>

    <div class="tools">
      <button class="icon-btn" :class="{ disabled: !canCompass }" :aria-label="$t('hud.compass')" :title="$t('hud.compass')" @click="$emit('compass')">
        <q-icon name="explore" size="22px" />
        <span v-if="game.items.includes('compass')" class="badge">{{ game.compassLeft }}</span>
      </button>
      <button class="icon-btn" :aria-label="$t('hud.bag')" :title="$t('hud.bag')" @click="$emit('inventory')">
        <q-icon name="backpack" size="21px" />
        <span v-if="game.items.length" class="badge">{{ game.items.length }}</span>
      </button>
      <button class="icon-btn" :aria-label="$t('hud.journal')" :title="$t('hud.journal')" @click="$emit('journal')">
        <q-icon name="auto_stories" size="21px" />
      </button>
      <button class="icon-btn" :aria-label="textHidden ? $t('hud.showText') : $t('hud.hideText')" :title="textHidden ? $t('hud.showText') : $t('hud.hideText')" @click="$emit('toggle-text')">
        <q-icon :name="textHidden ? 'menu_book' : 'visibility'" size="21px" />
      </button>
      <button class="icon-btn" :aria-label="$t('hud.menu')" :title="$t('hud.menu')" @click="$emit('menu')">
        <q-icon name="tune" size="21px" />
      </button>
    </div>
  </header>
</template>

<script setup>
import { reactive, ref, computed, watch } from 'vue'
import { useGameStore } from 'stores/game'
import { STATS, QUESTS } from 'src/story/lore'
import { useLoc } from 'src/composables/loc'

defineProps({ textHidden: Boolean })
defineEmits(['compass', 'inventory', 'journal', 'quests', 'menu', 'toggle-text'])

const game = useGameStore()
const { L } = useLoc()
const pulses = reactive({ dah: false, glas: false, syanka: false })
const deltas = reactive({ dah: [], glas: [], syanka: [] })
const info = ref(null)
const objFlash = ref(false)
let did = 0
const canCompass = computed(() => game.items.includes('compass') && game.compassLeft > 0)

// показваме главната задача или последната активна странична
const objective = computed(() => {
  const act = Object.entries(game.quests).filter(([, st]) => st === 'active')
  if (!act.length) return null
  const side = act.filter(([id]) => !QUESTS[id].main)
  const [id] = side.length ? side[side.length - 1] : act[0]
  return { icon: QUESTS[id].icon, title: L(QUESTS[id].title) }
})
watch(() => JSON.stringify(game.quests), () => { objFlash.value = true; setTimeout(() => { objFlash.value = false }, 1200) })

function toggleInfo (k) { info.value = info.value === k ? null : k; if (info.value) setTimeout(() => { if (info.value === k) info.value = null }, 4500) }

for (const k of Object.keys(STATS)) {
  watch(() => game[k], (v, o) => {
    if (o === undefined || v === o) return
    pulses[k] = true
    const d = { id: ++did, v: v - o }
    deltas[k].push(d)
    setTimeout(() => { pulses[k] = false }, 900)
    setTimeout(() => { const i = deltas[k].indexOf(d); if (i >= 0) deltas[k].splice(i, 1) }, 1600)
  })
}
</script>

<style lang="scss" scoped>
.hud { position: absolute; left: 0; right: 0; top: 0; z-index: 20; display: flex; justify-content: space-between; align-items: flex-start; padding: calc(12px + var(--safe-top)) 14px 0; pointer-events: none; > * { pointer-events: auto; } }
.left { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
.stats { display: flex; gap: 10px; position: relative; }
.orb {
  position: relative; width: 50px; height: 50px; border-radius: 50%; border: 0; padding: 0; cursor: pointer;
  background: radial-gradient(circle at 50% 35%, rgba(255, 255, 255, 0.08), rgba(5, 7, 14, 0.7));
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
  color: var(--c); display: flex; align-items: center; justify-content: center; box-shadow: 0 0 24px -10px var(--c); transition: transform .3s ease;
  &:hover { transform: translateY(-2px); }
  .ring { position: absolute; inset: 0; transform: rotate(-90deg); }
  .track { fill: none; stroke: rgba(255, 255, 255, 0.08); stroke-width: 2.5; }
  .val { fill: none; stroke: var(--c); stroke-width: 2.5; stroke-linecap: round; stroke-dasharray: 119.4; transition: stroke-dashoffset 1s cubic-bezier(.2, .8, .2, 1); filter: drop-shadow(0 0 4px var(--c)); }
  .ic { font-size: 17px; opacity: .85; margin-top: -10px; }
  .num { position: absolute; bottom: 7px; font: 700 13px var(--f-ui); color: #fff; text-shadow: 0 0 8px var(--c); }
  &.pulse { animation: orb-pulse .9s ease; }
  &.low { animation: orb-low 1.1s ease-in-out infinite; }
}
.deltas { position: absolute; left: 50%; top: -4px; transform: translateX(-50%); pointer-events: none; }
.delta { position: absolute; left: 50%; transform: translateX(-50%); font: 800 15px var(--f-ui); white-space: nowrap; text-shadow: 0 0 10px currentColor; }
.delta.up { color: #9dffcb; } .delta.down { color: #ff8a7a; }
.delta-enter-active { animation: delta-fly 1.6s ease forwards; }
.delta-leave-active { display: none; }
@keyframes delta-fly { 0% { opacity: 0; transform: translate(-50%, 10px) scale(.6); } 20% { opacity: 1; transform: translate(-50%, -6px) scale(1.2); } 100% { opacity: 0; transform: translate(-50%, -34px) scale(1); } }
.orb::after { content: ''; position: absolute; inset: -2px; border-radius: 50%; border: 2px solid var(--c); opacity: 0; pointer-events: none; }
.orb.pulse::after { animation: orb-ring .9s ease-out; }
@keyframes orb-ring { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.9); } }
@keyframes orb-pulse { 0% { transform: scale(1); } 30% { transform: scale(1.22); box-shadow: 0 0 40px 0 var(--c); } 100% { transform: scale(1); } }
@keyframes orb-low { 50% { box-shadow: 0 0 30px 2px #ff4a4a; } }
.info { position: absolute; top: 60px; left: 0; width: min(290px, 78vw); padding: 12px 14px; border-radius: 12px; font: 400 13px/1.45 var(--f-ui); color: var(--ink); cursor: pointer; z-index: 3; }
.obj {
  display: inline-flex; align-items: center; gap: 7px; max-width: min(340px, 56vw); padding: 6px 12px; border-radius: 14px; cursor: pointer;
  background: rgba(8, 10, 18, 0.6); border: 1px solid rgba(227, 181, 90, 0.25); color: var(--gold-hi);
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); font: 600 12px var(--f-ui); transition: all .3s;
  .ot { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .echo { display: inline-flex; align-items: center; gap: 2px; padding-left: 7px; margin-left: 2px; border-left: 1px solid rgba(255, 255, 255, 0.15); color: #ffd1f0; }
  &:hover { border-color: var(--gold); }
  &.flash { animation: objf 1.2s ease; }
}
@keyframes objf { 30% { box-shadow: 0 0 26px rgba(227, 181, 90, 0.8); transform: scale(1.05); } }
.tools { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; max-width: 60vw; }
.icon-btn.disabled { opacity: .4; }
@media (max-width: 599px) {
  .hud { padding: calc(8px + var(--safe-top)) 10px 0; }
  .stats { gap: 6px; }
  .orb { width: 44px; height: 44px; }
  .tools { gap: 5px; }
  .tools .icon-btn { width: 36px; height: 36px; }
  .obj { font-size: 11px; padding: 5px 10px; }
}
</style>
