<template>
  <transition name="pz">
    <div v-if="spec" class="pz">
      <div class="box">
        <div class="kick">{{ spec.type === 'song' ? $t('choice.song') : $t('choice.timing') }}</div>
        <h3 class="f-display">{{ L(spec.label) }}</h3>

        <!-- песенен пъзел -->
        <template v-if="spec.type === 'song'">
          <div class="status" :class="phase">{{ statusText }}</div>
          <div class="runes">
            <svg viewBox="0 0 240 240" class="ring"><circle cx="120" cy="120" r="92" /><circle cx="120" cy="120" r="60" class="in" /></svg>
            <button
              v-for="(r, i) in RUNES" :key="i" class="rune" :class="{ lit: lit === i, wrong: wrong === i }"
              :style="runePos(i)" :disabled="phase !== 'input'" @pointerdown.prevent="press(i)"
            ><span>{{ r }}</span></button>
            <div class="progress">
              <span v-for="(n, k) in seq" :key="k" :class="{ on: k < input.length || (phase === 'listen' && k <= showIdx) }" />
            </div>
          </div>
        </template>

        <!-- точен момент -->
        <template v-else>
          <div class="status">{{ timingStatus }}</div>
          <div class="track" @pointerdown.prevent="stopNeedle">
            <div class="zone" :style="{ left: (zoneC - zoneW / 2) * 100 + '%', width: zoneW * 100 + '%' }" />
            <div class="needle" :class="{ hit: tres === 'hit', miss: tres === 'miss' }" :style="{ left: pos * 100 + '%' }" />
          </div>
          <div class="att">{{ $t('puzzle.attempts', { a: Math.min(attempt, maxAttempts), b: maxAttempts }) }}</div>
          <button v-if="phase === 'run'" class="btn-epic tapbtn" @pointerdown.prevent="stopNeedle">{{ $t('puzzle.tap') }}</button>
        </template>

        <div v-if="phase === 'done'" class="result">
          <div class="res f-display" :class="result">{{ resultText }}</div>
          <button class="btn-epic" @click="finish">{{ $t('puzzle.cont') }}</button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from 'stores/game'
import { useLoc } from 'src/composables/loc'
import { audio } from 'src/audio/AudioEngine'
import { skyPulse } from 'src/composables/sky'

const props = defineProps({ spec: Object })
const emit = defineEmits(['done'])
const { t } = useI18n()
const { L } = useLoc()
const game = useGameStore()

const RUNES = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ']
const phase = ref('idle')
const result = ref(null)
// песен
const seq = ref([])
const input = ref([])
const lit = ref(-1)
const wrong = ref(-1)
const showIdx = ref(-1)
const retries = ref(1)
// тайминг
const pos = ref(0)
const zoneC = ref(0.5)
const zoneW = ref(0.18)
const attempt = ref(1)
const maxAttempts = 2
const tres = ref(null)
let raf = null
let timers = []

const wait = (ms) => new Promise(r => { const id = setTimeout(r, ms); timers.push(id) })
function clearAll () { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf) }

watch(() => props.spec, s => {
  clearAll()
  if (!s) return
  result.value = null
  if (s.type === 'song') startSong(s)
  else startTiming(s)
}, { immediate: true })

function runePos (i) {
  const a = -Math.PI / 2 + i * (Math.PI * 2 / 5)
  return { left: `calc(50% + ${Math.cos(a) * 38}% - 32px)`, top: `calc(50% + ${Math.sin(a) * 38}% - 32px)` }
}

async function startSong (s) {
  seq.value = Array.from({ length: s.length || 5 }, () => Math.floor(Math.random() * 5))
  retries.value = 1
  await playSeq()
}
async function playSeq () {
  phase.value = 'listen'; input.value = []; showIdx.value = -1
  await wait(700)
  const gap = Math.max(380, 640 - seq.value.length * 25)
  for (let k = 0; k < seq.value.length; k++) {
    showIdx.value = k
    lit.value = seq.value[k]; audio.play('rune', { i: seq.value[k] })
    await wait(gap * 0.7); lit.value = -1; await wait(gap * 0.3)
  }
  showIdx.value = -1
  phase.value = 'input'
}
async function press (i) {
  if (phase.value !== 'input') return
  lit.value = i; audio.play('rune', { i }); setTimeout(() => { if (lit.value === i) lit.value = -1 }, 220)
  const k = input.value.length
  if (seq.value[k] !== i) {
    wrong.value = i; setTimeout(() => { wrong.value = -1 }, 500)
    audio.play('fail')
    if (retries.value > 0) { retries.value--; phase.value = 'retry'; await wait(1100); await playSeq() } else end(false)
    return
  }
  input.value.push(i)
  if (input.value.length === seq.value.length) end(true)
}

function startTiming (s) {
  const bonus = s.bonus ? s.bonus(game) : 0
  zoneW.value = Math.min(0.4, (s.zone || 0.18) + bonus)
  attempt.value = 1
  runNeedle(s)
}
function runNeedle (s) {
  zoneC.value = 0.25 + Math.random() * 0.5
  tres.value = null
  phase.value = 'run'
  const speed = (s.speed || 1) * (0.75 + attempt.value * 0.2)
  const t0 = performance.now()
  const step = (now) => {
    const u = ((now - t0) / 1000) * speed * 0.9
    pos.value = 0.5 - 0.5 * Math.cos(u * Math.PI)
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
async function stopNeedle () {
  if (phase.value !== 'run') return
  cancelAnimationFrame(raf)
  const hit = Math.abs(pos.value - zoneC.value) <= zoneW.value / 2
  tres.value = hit ? 'hit' : 'miss'
  phase.value = 'judge'
  audio.play(hit ? 'success' : 'miss')
  await wait(650)
  if (hit) end(true)
  else if (attempt.value < maxAttempts) { attempt.value++; runNeedle(props.spec) } else end(false)
}

function end (ok) {
  phase.value = 'done'
  result.value = ok ? 'pass' : 'fail'
  audio.play(ok ? 'triumph' : 'defeat')
  skyPulse(ok ? 1.5 : 0.8)
}
function finish () { if (!result.value) return; const r = result.value; result.value = null; clearAll(); emit('done', r) }

function onKey (e) {
  if (!props.spec) return
  if (props.spec.type === 'timing' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); stopNeedle() }
  if (props.spec.type === 'song' && /^[1-5]$/.test(e.key)) press(+e.key - 1)
}
window.addEventListener('keydown', onKey)
onBeforeUnmount(() => { clearAll(); window.removeEventListener('keydown', onKey) })

const statusText = computed(() => phase.value === 'listen' ? t('puzzle.listen') : phase.value === 'retry' ? t('puzzle.again') : phase.value === 'input' ? t('puzzle.yourTurn') : '')
const timingStatus = computed(() => tres.value === 'hit' ? t('puzzle.hit') : tres.value === 'miss' ? t('puzzle.missed') : t('puzzle.timingTap'))
const resultText = computed(() => result.value === 'pass' ? (props.spec.type === 'song' ? t('puzzle.pass') : t('puzzle.hit')) : (props.spec.type === 'song' ? t('puzzle.fail') : t('puzzle.missed')))
</script>

<style lang="scss" scoped>
.pz { position: fixed; inset: 0; z-index: 72; display: flex; align-items: center; justify-content: center; padding: 16px; background: radial-gradient(70% 60% at 50% 45%, rgba(10, 30, 40, 0.6), rgba(2, 3, 6, 0.92)); }
.box { width: min(460px, 100%); text-align: center; }
.kick { font: 700 11px var(--f-ui); letter-spacing: .3em; text-transform: uppercase; color: var(--teal); }
h3 { margin: 4px 0 6px; font-size: 34px; font-weight: 600; color: var(--gold-hi); }
.status { min-height: 22px; font: 600 13px var(--f-ui); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
.status.input { color: var(--gold-hi); } .status.retry { color: #ff9a8a; }
.runes { position: relative; width: min(320px, 82vw); aspect-ratio: 1; margin: 10px auto 0; }
.ring { position: absolute; inset: 0; width: 100%; height: 100%; }
.ring circle { fill: none; stroke: rgba(227, 181, 90, 0.25); stroke-width: 1; }
.ring .in { stroke-dasharray: 2 6; }
.rune { position: absolute; width: 64px; height: 64px; border-radius: 50%; cursor: pointer; border: 1px solid rgba(227, 181, 90, 0.4); background: radial-gradient(circle at 50% 35%, rgba(255, 255, 255, 0.08), rgba(5, 7, 14, 0.8)); color: var(--gold); font: 400 30px serif; display: flex; align-items: center; justify-content: center; transition: all .18s; touch-action: manipulation; }
.rune:disabled { cursor: default; }
.rune.lit { background: radial-gradient(circle, #ffe3a3, #e3b55a 60%, rgba(227, 181, 90, 0.2)); color: #1a1208; box-shadow: 0 0 40px 6px rgba(255, 210, 120, 0.7); transform: scale(1.12); }
.rune.wrong { background: radial-gradient(circle, #ff8a7a, #a02a1a); color: #fff; box-shadow: 0 0 30px rgba(255, 80, 60, 0.7); }
.progress { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: flex; gap: 5px; }
.progress span { width: 8px; height: 8px; border-radius: 50%; background: rgba(255, 255, 255, 0.12); transition: all .2s; }
.progress span.on { background: var(--teal); box-shadow: 0 0 8px var(--teal); }
.track { position: relative; height: 54px; margin: 26px 0 8px; border-radius: 27px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.12); overflow: hidden; cursor: pointer; touch-action: manipulation; }
.zone { position: absolute; top: 0; bottom: 0; background: linear-gradient(180deg, rgba(255, 227, 163, 0.55), rgba(227, 181, 90, 0.35)); box-shadow: 0 0 24px rgba(227, 181, 90, 0.6); }
.needle { position: absolute; top: -4px; bottom: -4px; width: 4px; margin-left: -2px; background: #fff; box-shadow: 0 0 12px #fff; border-radius: 2px; }
.needle.hit { background: #9dffcb; box-shadow: 0 0 18px #9dffcb; }
.needle.miss { background: #ff8a7a; box-shadow: 0 0 18px #ff8a7a; }
.att { font: 600 11px var(--f-ui); color: var(--muted); letter-spacing: .1em; text-transform: uppercase; }
.tapbtn { margin-top: 18px; width: 100%; font-size: 1.4rem; padding: 18px; }
.result { margin-top: 14px; }
.res { font-size: 40px; font-weight: 600; margin-bottom: 10px; animation: res .9s cubic-bezier(.2, .8, .2, 1); }
.res.pass { color: var(--gold-hi); text-shadow: 0 0 30px rgba(255, 210, 120, 0.7); } .res.fail { color: #ff9a8a; }
@keyframes res { from { opacity: 0; transform: scale(.7); filter: blur(10px); } }
.pz-enter-active, .pz-leave-active { transition: opacity .45s ease; }
.pz-enter-from, .pz-leave-to { opacity: 0; }
</style>
