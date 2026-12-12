<template>
  <button
    class="choice" :class="[state, { locked: choice.locked, check: !!choice.check, fate: !!choice.random, battle: !!choice.battle, puzzle: !!choice.puzzle }]"
    :disabled="choice.locked || busy" :style="{ '--i': order }"
    @click="$emit('pick', choice)" @pointerenter="hover"
  >
    <span class="num">{{ order + 1 }}</span>
    <q-icon :name="choice.locked ? 'lock' : (choice.icon || 'arrow_forward')" class="ic" />
    <span class="body">
      <span class="txt">{{ choice.label }}</span>
      <span v-if="choice.locked" class="meta lock">{{ choice.reqL }}</span>
      <span v-else-if="choice.battle" class="meta battle-m">
        <q-icon name="swords" size="14px" /> {{ $t('choice.battle') }} · {{ L(enemy.name) }}
        <span class="chance">♥ {{ enemy.hp }}</span>
      </span>
      <span v-else-if="choice.puzzle" class="meta puzzle-m">
        <q-icon :name="choice.puzzle.type === 'song' ? 'queue_music' : 'timer'" size="14px" />
        {{ choice.puzzle.type === 'song' ? $t('choice.song') : $t('choice.timing') }} · {{ L(choice.puzzle.label) }}
      </span>
      <span v-else-if="choice.check" class="meta" :style="{ '--c': stat.color }">
        <q-icon name="casino" size="14px" /> {{ L(choice.check.label) || L(stat.name) }} · {{ L(stat.name) }} {{ game[choice.check.stat] }}<template v-if="bonus"> +{{ bonus }}</template> · {{ $t('choice.threshold') }} {{ choice.check.dc }}
        <span class="chance">{{ chance }}%</span>
      </span>
      <span v-else-if="choice.random" class="meta fate-m"><q-icon name="all_inclusive" size="14px" /> {{ choice.hintL || $t('choice.fate') }}</span>
      <span v-else-if="choice.hintL" class="meta">{{ choice.hintL }}</span>
    </span>
    <span class="shine" />
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { useGameStore } from 'stores/game'
import { STATS } from 'src/story/lore'
import { ENEMIES } from 'src/story/enemies'
import { audio } from 'src/audio/AudioEngine'
import { useLoc } from 'src/composables/loc'

const props = defineProps({ choice: Object, order: Number, busy: Boolean, state: { type: String, default: '' } })
defineEmits(['pick'])
const game = useGameStore()
const { L } = useLoc()

const stat = computed(() => props.choice.check ? STATS[props.choice.check.stat] : null)
const enemy = computed(() => props.choice.battle ? ENEMIES[props.choice.battle.enemy] : null)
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
  position: relative; isolation: isolate; width: 100%; text-align: left; cursor: pointer; overflow: hidden;
  display: flex; align-items: flex-start; gap: 12px;
  padding: 14px 16px 14px 14px; margin: 0 0 10px; border-radius: 14px;
  color: var(--ink); font: 500 calc(15.5px * var(--text-scale)) / 1.45 var(--f-body);
  background: linear-gradient(120deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0.015));
  border: 1px solid rgba(255, 236, 200, 0.1);
  transition: transform .35s cubic-bezier(.2, .8, .2, 1), border-color .3s, background .3s, box-shadow .3s;
  animation: choice-in .7s cubic-bezier(.2, .8, .2, 1) both; animation-delay: calc(var(--i) * 110ms);
  .num { flex: none; width: 22px; height: 22px; margin-top: 1px; border-radius: 50%; border: 1px solid rgba(227, 181, 90, 0.4); color: var(--gold); font: 700 11px/20px var(--f-ui); text-align: center; }
  .ic { flex: none; font-size: 20px; color: var(--gold); margin-top: 1px; transition: transform .3s; }
  .body { display: flex; flex-direction: column; gap: 5px; }
  .meta { font: 600 11.5px/1.3 var(--f-ui); letter-spacing: .03em; color: var(--c, var(--muted)); display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
  .chance { margin-left: 4px; padding: 1px 7px; border-radius: 8px; background: rgba(255, 255, 255, 0.07); color: #fff; }
  .fate-m { color: var(--violet); }
  .battle-m { color: #ff9a8a; }
  .puzzle-m { color: var(--teal); }
  .lock { color: var(--muted); font-style: italic; }
  .shine { position: absolute; inset: 0; background: radial-gradient(400px 80px at 50% 0%, rgba(227, 181, 90, 0.12), transparent 70%); opacity: 0; transition: opacity .3s; pointer-events: none; }
  &:hover:not(:disabled) {
    transform: translateX(6px); border-color: rgba(227, 181, 90, 0.55);
    background: linear-gradient(120deg, rgba(227, 181, 90, 0.12), rgba(255, 255, 255, 0.02));
    box-shadow: 0 10px 40px -18px rgba(227, 181, 90, 0.7);
    .ic { transform: translateX(3px) scale(1.12); }
    .shine { opacity: 1; }
  }
  &:active:not(:disabled) { transform: scale(.985); }
  &.check { border-left: 2px solid rgba(227, 181, 90, 0.45); }
  &.fate { border-left: 2px solid rgba(185, 140, 255, 0.5); }
  &.battle { border-left: 2px solid rgba(255, 120, 100, 0.55); .ic { color: #ff9a8a; } }
  &.puzzle { border-left: 2px solid rgba(95, 212, 208, 0.55); .ic { color: var(--teal); } }
  &.locked { opacity: .5; cursor: not-allowed; filter: saturate(.3); .ic { color: var(--muted); } }
  /* потвърден избор: злато се налива отляво надясно */
  &::after { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(100deg, rgba(227, 181, 90, 0.38), rgba(255, 227, 163, 0.16) 70%, rgba(227, 181, 90, 0.05)); transform: scaleX(0); transform-origin: left; transition: transform .45s cubic-bezier(.6, 0, .2, 1); }
  &.picked { opacity: 1 !important; border-color: var(--gold-hi); transform: translateX(8px) scale(1.015); box-shadow: 0 0 0 1px rgba(255, 227, 163, 0.4), 0 14px 50px -14px rgba(227, 181, 90, 0.9); }
  &.picked::after { transform: scaleX(1); }
  &.picked .ic { animation: pick-ic .5s cubic-bezier(.2, .8, .2, 1); color: var(--gold-hi); }
  &.picked .num { background: var(--gold); color: #1a1208; border-color: var(--gold); }
  &.dim { opacity: .18 !important; transform: translateX(-6px) scale(.98); filter: blur(1px) saturate(.5); transition: all .4s ease; }
  &:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
}
@keyframes pick-ic { 40% { transform: scale(1.5) rotate(-12deg); } }
@keyframes choice-in { from { opacity: 0; transform: translateY(14px); filter: blur(4px); } to { opacity: 1; transform: none; filter: none; } }
</style>
