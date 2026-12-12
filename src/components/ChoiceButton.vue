<template>
  <button
    class="choice" :class="{ locked: choice.locked, check: !!choice.check, fate: !!choice.random }"
    :disabled="choice.locked || busy" :style="{ '--i': order }"
    @click="$emit('pick', choice)" @pointerenter="hover"
  >
    <span class="num">{{ order + 1 }}</span>
    <q-icon :name="choice.locked ? 'lock' : (choice.icon || 'arrow_forward')" class="ic" />
    <span class="body">
      <span class="txt">{{ choice.text }}</span>
      <span v-if="choice.locked" class="meta lock">{{ choice.req.label }}</span>
      <span v-else-if="choice.check" class="meta" :style="{ '--c': stat.color }">
        <q-icon name="casino" size="14px" /> {{ choice.check.label || stat.name }} · {{ stat.name }} {{ game[choice.check.stat] }}<template v-if="bonus"> +{{ bonus }}</template> · праг {{ choice.check.dc }}
        <span class="chance">{{ chance }}%</span>
      </span>
      <span v-else-if="choice.random" class="meta fate-m"><q-icon name="all_inclusive" size="14px" /> {{ choice.hint || 'Съдбата решава' }}</span>
      <span v-else-if="choice.hint" class="meta">{{ choice.hint }}</span>
    </span>
    <span class="shine" />
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { useGameStore } from 'stores/game'
import { STATS } from 'src/story/lore'
import { audio } from 'src/audio/AudioEngine'

const props = defineProps({ choice: Object, order: Number, busy: Boolean })
defineEmits(['pick'])
const game = useGameStore()

const stat = computed(() => props.choice.check ? STATS[props.choice.check.stat] : null)
const bonus = computed(() => props.choice.check && props.choice.check.bonus ? props.choice.check.bonus(game) : 0)
const chance = computed(() => {
  const ck = props.choice.check
  if (!ck) return 0
  let ok = 0
  for (let r = 1; r <= 12; r++) {
    let s = r + game[ck.stat] + bonus.value >= ck.dc
    if (r === 12) s = true
    if (r === 1) s = false
    if (s) ok++
  }
  return Math.round(ok / 12 * 100)
})
function hover () { if (!props.choice.locked && window.matchMedia('(hover: hover)').matches) audio.play('tap') }
</script>

<style lang="scss" scoped>
.choice {
  position: relative; width: 100%; text-align: left; cursor: pointer; overflow: hidden;
  display: flex; align-items: flex-start; gap: 12px;
  padding: 14px 16px 14px 14px; margin: 0 0 10px; border-radius: 14px;
  color: var(--ink); font: 500 calc(15.5px * var(--text-scale)) / 1.45 var(--f-body);
  background: linear-gradient(120deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0.015));
  border: 1px solid rgba(255, 236, 200, 0.1);
  transition: transform .35s cubic-bezier(.2, .8, .2, 1), border-color .3s, background .3s, box-shadow .3s;
  animation: choice-in .7s cubic-bezier(.2, .8, .2, 1) both; animation-delay: calc(var(--i) * 110ms);
  .num {
    flex: none; width: 22px; height: 22px; margin-top: 1px; border-radius: 50%;
    border: 1px solid rgba(227, 181, 90, 0.4); color: var(--gold); font: 700 11px/20px var(--f-ui); text-align: center;
  }
  .ic { flex: none; font-size: 20px; color: var(--gold); margin-top: 1px; transition: transform .3s; }
  .body { display: flex; flex-direction: column; gap: 5px; }
  .meta { font: 600 11.5px/1.3 var(--f-ui); letter-spacing: .03em; color: var(--c, var(--muted)); display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
  .chance { margin-left: 4px; padding: 1px 7px; border-radius: 8px; background: rgba(255, 255, 255, 0.07); color: #fff; }
  .fate-m { color: var(--violet); }
  .lock { color: var(--muted); font-style: italic; }
  .shine { position: absolute; inset: 0; background: radial-gradient(400px 80px at var(--mx, 50%) 0%, rgba(227, 181, 90, 0.12), transparent 70%); opacity: 0; transition: opacity .3s; pointer-events: none; }
  &:hover:not(:disabled) {
    transform: translateX(6px);
    border-color: rgba(227, 181, 90, 0.55);
    background: linear-gradient(120deg, rgba(227, 181, 90, 0.12), rgba(255, 255, 255, 0.02));
    box-shadow: 0 10px 40px -18px rgba(227, 181, 90, 0.7);
    .ic { transform: translateX(3px) scale(1.12); }
    .shine { opacity: 1; }
  }
  &:active:not(:disabled) { transform: scale(.985); }
  &.check { border-left: 2px solid rgba(227, 181, 90, 0.45); }
  &.fate { border-left: 2px solid rgba(185, 140, 255, 0.5); }
  &.locked { opacity: .5; cursor: not-allowed; filter: saturate(.3); .ic { color: var(--muted); } }
  &:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
}
@keyframes choice-in { from { opacity: 0; transform: translateY(14px); filter: blur(4px); } to { opacity: 1; transform: none; filter: none; } }
</style>
