<template>
  <transition name="dice">
    <div v-if="data" class="dice-overlay" @click="close">
      <div class="box">
        <div class="label">{{ L(data.check.label) }}</div>
        <div class="stage"><canvas ref="cv" class="cv" /></div>
        <div class="math" :class="{ show: landed }">
          <span class="part roll">{{ data.check.roll }}</span>
          <span class="op">+</span>
          <span class="part" :style="{ color: stat.color }">{{ data.check.statVal }} <small>{{ L(stat.name) }}</small></span>
          <template v-if="data.check.bonus">
            <span class="op">+</span>
            <span class="part bonus">{{ data.check.bonus }} <small>{{ L(data.check.bonusLabel) || $t('dice.bonus') }}</small></span>
          </template>
          <span class="op">=</span>
          <span class="part total">{{ data.check.total }}</span>
          <span class="vs">{{ $t('dice.vs', { n: data.check.dc }) }}</span>
        </div>
        <div class="verdict f-display" :class="[{ show: landed }, data.check.success ? 'ok' : 'bad']">
          <template v-if="data.check.crit === 'max'">{{ $t('dice.critMax') }}</template>
          <template v-else-if="data.check.crit === 'min'">{{ $t('dice.critMin') }}</template>
          <template v-else>{{ data.check.success ? $t('dice.success') : $t('dice.fail') }}</template>
        </div>
        <div class="hint" :class="{ show: landed }">{{ $t('dice.tap') }}</div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue'
import { STATS } from 'src/story/lore'
import { audio } from 'src/audio/AudioEngine'
import { skyPulse } from 'src/composables/sky'
import { useLoc } from 'src/composables/loc'
const { L } = useLoc()

const props = defineProps({ data: Object })
const emit = defineEmits(['done'])
const cv = ref(null)
const landed = ref(false)
let dice = null
let autoTimer = null
const stat = computed(() => props.data ? STATS[props.data.check.stat] : STATS.dah)

watch(() => props.data, async d => {
  if (!d) return
  landed.value = false
  await nextTick()
  const { Dice3D } = await import('src/engine/Dice3D')
  if (!cv.value) return
  dice = new Dice3D(cv.value)
  audio.play('dice')
  await dice.roll(d.check.roll)
  landed.value = true
  audio.play(d.check.success ? 'success' : 'fail')
  skyPulse(d.check.success ? 0.8 : 1.4)
  autoTimer = setTimeout(close, 3200)
})

function close () {
  if (!landed.value) return
  clearTimeout(autoTimer)
  if (dice) { dice.dispose(); dice = null }
  emit('done')
}
onBeforeUnmount(() => { clearTimeout(autoTimer); if (dice) dice.dispose() })
</script>

<style lang="scss" scoped>
.dice-overlay { position: fixed; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; background: radial-gradient(60% 50% at 50% 45%, rgba(20, 14, 30, 0.6), rgba(2, 3, 6, 0.9)); cursor: pointer; }
.box { text-align: center; padding: 0 20px; }
.label { font: 700 12px var(--f-ui); letter-spacing: .4em; text-transform: uppercase; color: var(--gold); padding-left: .4em; }
.stage { width: min(300px, 70vw); height: min(300px, 70vw); margin: 0 auto; position: relative; }
.stage::after { content: ''; position: absolute; left: 20%; right: 20%; bottom: 12%; height: 18px; border-radius: 50%; background: radial-gradient(rgba(227, 181, 90, 0.35), transparent 70%); filter: blur(6px); }
.cv { width: 100%; height: 100%; display: block; }
.math { display: flex; gap: 8px; justify-content: center; align-items: baseline; flex-wrap: wrap; font: 700 22px var(--f-ui); color: #fff; opacity: 0; transform: translateY(10px); transition: all .6s ease; }
.math small { font-size: 11px; font-weight: 600; opacity: .7; }
.math .op { color: var(--muted); font-weight: 400; }
.math .roll { color: var(--gold-hi); }
.math .bonus { color: var(--teal); }
.math .total { font-size: 28px; }
.math .vs { font-size: 14px; color: var(--muted); font-weight: 600; margin-left: 4px; }
.verdict { font-size: clamp(40px, 8vw, 64px); font-weight: 600; margin-top: 6px; opacity: 0; transform: scale(.8); filter: blur(10px); transition: all .8s cubic-bezier(.2, .8, .2, 1) .15s; }
.verdict.ok { color: var(--gold-hi); text-shadow: 0 0 40px rgba(255, 210, 120, 0.7); }
.verdict.bad { color: #ff9a8a; text-shadow: 0 0 40px rgba(255, 90, 70, 0.6); }
.show { opacity: 1 !important; transform: none !important; filter: none !important; }
.hint { margin-top: 10px; font: 600 11px var(--f-ui); letter-spacing: .2em; text-transform: uppercase; color: var(--muted); opacity: 0; transition: opacity 1s 1s; }
.hint.show { opacity: .6 !important; }
.dice-enter-active, .dice-leave-active { transition: opacity .5s ease; }
.dice-enter-from, .dice-leave-to { opacity: 0; }
</style>
