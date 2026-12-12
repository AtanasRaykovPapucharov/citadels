<template>
  <section class="panel glass" :class="{ hidden, ending: !!node.ending, urgent: timerOn }" @click="skip">
    <div ref="scroller" class="scroller nice-scroll">
      <transition name="page" mode="out-in">
        <article :key="game.nodeId + ':' + game.turn + ':' + loc" class="page" :class="{ done }">
          <div v-if="node.art" class="plate">
            <ArtPlate :name="node.art" :seed="seed" :reduced="reduced" />
            <div class="plate-fade" />
          </div>
          <header class="head">
            <div class="kicker" :class="{ ev: node.event }">{{ kicker }}</div>
            <h2 class="title f-display">{{ L(node.title) }}</h2>
            <div class="ornament"><q-icon name="change_history" size="10px" style="transform: rotate(180deg)" /></div>
          </header>

          <div class="prose f-body">
            <p v-for="(p, pi) in words" :key="pi" :class="{ dialog: p.dialog }">
              <span v-if="pi === 0 && p.cap" class="cap w" :style="{ '--wd': '0ms' }">{{ p.cap }}</span><span
                v-for="w in p.words" :key="w.i" class="w" :style="{ '--wd': w.d + 'ms' }"
              >{{ w.t + ' ' }}</span>
            </p>
          </div>

          <div v-if="showChoices && node.ending" class="end-cta">
            <div class="ornament mb"><q-icon name="diamond" size="9px" /></div>
            <button class="btn-epic" @click.stop="$emit('ending')">{{ $t('story.closeBook') }}</button>
          </div>
          <div v-else-if="showChoices" class="choices">
            <div v-if="timerOn" class="timer" :class="{ low: timeLeft <= 3, paused: paused }">
              <svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" class="tr" /><circle cx="18" cy="18" r="16" class="tv" :style="{ strokeDashoffset: 100.5 * (1 - timeLeft / timerTotal) }" /></svg>
              <span>{{ $t('story.timeLeft', { n: Math.ceil(timeLeft) }) }}</span>
            </div>
            <div v-else class="ornament mb"><q-icon name="diamond" size="9px" /></div>
            <ChoiceButton
              v-for="(c, i) in game.choices" :key="c.index" :choice="c" :order="i" :busy="busy || picked !== null"
              :state="picked === null ? '' : (picked === c.index ? 'picked' : 'dim')" @pick="onPick"
            />
          </div>
          <div v-else class="tap-hint">{{ $t('story.tapHint') }}</div>
        </article>
      </transition>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from 'stores/game'
import { useMetaStore } from 'stores/meta'
import { useLoc } from 'src/composables/loc'
import { audio } from 'src/audio/AudioEngine'
import ArtPlate from './ArtPlate.vue'
import ChoiceButton from './ChoiceButton.vue'

const props = defineProps({ hidden: Boolean, busy: Boolean, paused: Boolean })
const emit = defineEmits(['choose', 'ending', 'timeout'])
const game = useGameStore()
const meta = useMetaStore()
const { L, loc } = useLoc()
const { tm, rt } = useI18n()
const scroller = ref(null)
const done = ref(false)
const showChoices = ref(false)
const timeLeft = ref(0)
const timerTotal = ref(1)
const timerOn = ref(false)
let timer = null
let tick = null

const node = computed(() => game.node)
const reduced = computed(() => meta.settings.reducedMotion)
const seed = computed(() => (game.seed % 997) + game.turn)
const kicker = computed(() => node.value.kicker ? L(node.value.kicker) : (tm('acts')[node.value.act] ? rt(tm('acts')[node.value.act]) : ''))
const speed = computed(() => ({ slow: 55, normal: 26, fast: 11, instant: 0 }[meta.settings.textSpeed] ?? 26))

const words = computed(() => {
  let i = 0
  const sp = speed.value
  return game.paragraphs.map((p, pi) => {
    let text = p
    let cap = ''
    if (pi === 0 && /^\p{L}/u.test(text)) { cap = text.charAt(0); text = text.slice(1) }
    const ws = text.split(/\s+/).filter(Boolean).map(t => ({ t, i, d: (i++) * sp + pi * sp * 6 }))
    return { cap, words: ws, dialog: /^[—“"]/.test(p.trim()) }
  })
})
const totalMs = computed(() => {
  const ps = words.value
  if (!ps.length) return 0
  const last = ps[ps.length - 1].words
  return (last.length ? last[last.length - 1].d : 0) + 500
})

// Таймер с пауза: спира, докато текстът е скрит или е отворен диалог, и продължава оттам
function stopTimer () { clearInterval(tick); tick = null; timerOn.value = false }
function armTimer () {
  stopTimer()
  const tm = node.value.timer
  if (!tm || meta.settings.relaxed) return
  timerTotal.value = tm.sec
  timeLeft.value = tm.sec
  timerOn.value = true
  let last = performance.now()
  let lastSec = Math.ceil(tm.sec)
  tick = setInterval(() => {
    const now = performance.now()
    const dt = (now - last) / 1000
    last = now
    if (props.busy) { stopTimer(); return }
    if (props.hidden || props.paused || meta.settings.relaxed) return
    timeLeft.value = Math.max(0, timeLeft.value - dt)
    const sec = Math.ceil(timeLeft.value)
    if (sec !== lastSec) { lastSec = sec; if (sec <= 3 && sec > 0) audio.play('tick') }
    if (timeLeft.value <= 0) { stopTimer(); emit('timeout') }
  }, 100)
}

function reveal () {
  picked.value = null
  clearTimeout(timer)
  stopTimer()
  done.value = false
  showChoices.value = false
  if (speed.value === 0) { done.value = true; showChoices.value = true; return }
  timer = setTimeout(() => { done.value = true; showChoices.value = true }, totalMs.value)
}
function skip () {
  if (showChoices.value) return
  clearTimeout(timer)
  done.value = true
  showChoices.value = true
}
// Изборът се „налива“ със злато, останалите избледняват — после страницата се обръща
const picked = ref(null)
function onPick (c) {
  if (picked.value !== null || c.locked) return
  stopTimer()
  picked.value = c.index
  audio.play('choice')
  setTimeout(() => emit('choose', c), meta.settings.reducedMotion ? 0 : 430)
}

watch(() => game.nodeId + ':' + game.turn, async () => {
  reveal()
  await nextTick()
  if (scroller.value) scroller.value.scrollTo({ top: 0, behavior: 'smooth' })
})
watch(showChoices, async v => {
  if (!v) return
  armTimer()
  await nextTick()
  const el = scroller.value
  if (el && el.scrollHeight > el.clientHeight * 1.15 && window.innerWidth < 1024) {
    setTimeout(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }), 450)
  }
})
watch(() => meta.settings.relaxed, r => { if (r) stopTimer() })

function onKey (e) {
  if (e.key === ' ' || e.key === 'Enter') { if (!showChoices.value) { skip(); e.preventDefault() } }
}
onMounted(() => { reveal(); window.addEventListener('keydown', onKey) })
onBeforeUnmount(() => { clearTimeout(timer); stopTimer(); window.removeEventListener('keydown', onKey) })
defineExpose({ skip, showChoices, pick: onPick })
</script>

<style lang="scss" scoped>
.panel {
  position: absolute; z-index: 10; overflow: hidden;
  right: max(18px, 2.4vw); top: 84px; bottom: 18px; width: min(600px, 44vw);
  border-radius: 22px;
  transition: transform .9s cubic-bezier(.2, .8, .2, 1), opacity .6s ease, box-shadow .6s;
  background: linear-gradient(165deg, rgba(18, 21, 36, 0.8), rgba(7, 9, 16, 0.88));
  &.hidden { transform: translateX(calc(100% + 40px)); opacity: 0; pointer-events: none; }
  &.ending { border-color: rgba(227, 181, 90, 0.3); }
  &.urgent { box-shadow: 0 0 0 1px rgba(255, 120, 100, 0.35), 0 30px 80px -30px rgba(255, 80, 60, 0.4); }
}
.scroller { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; padding-bottom: calc(24px + var(--safe-bottom)); }
.page { padding: 0 30px 18px; }
.plate { position: relative; height: 190px; margin: 0 -30px; overflow: hidden; background: radial-gradient(80% 120% at 50% 100%, rgba(227, 181, 90, 0.07), transparent 70%); }
.plate-fade { position: absolute; inset: auto 0 0 0; height: 60px; background: linear-gradient(transparent, rgba(10, 12, 22, 0.75)); pointer-events: none; }
.head { text-align: center; margin: 6px 0 18px; }
.kicker { font: 700 11px var(--f-ui); letter-spacing: .32em; text-transform: uppercase; color: var(--gold); opacity: .8; }
.kicker.ev { color: var(--violet); opacity: 1; }
.title { margin: 4px 0 8px; font-size: clamp(30px, 3.2vw, 42px); line-height: 1.05; font-weight: 600; color: var(--gold-hi); text-shadow: 0 0 30px rgba(227, 181, 90, 0.35); }
.ornament { width: 60%; margin: 0 auto; font-size: 10px; }
.ornament.mb { margin-bottom: 16px; width: 40%; }
.prose {
  font-size: calc(17px * var(--text-scale)); line-height: 1.72; color: #e9e3d6; hyphens: auto;
  p { margin: 0 0 1em; }
  p.dialog { padding-left: .6em; border-left: 1px solid rgba(227, 181, 90, 0.18); }
  .cap { float: left; font-family: var(--f-display); font-size: 3.7em; line-height: .78; margin: .08em .1em 0 0; color: var(--gold); text-shadow: 0 0 24px rgba(227, 181, 90, 0.5); font-weight: 600; }
  .w { opacity: 0; animation: word-in .7s ease forwards; animation-delay: var(--wd); }
}
.done .prose .w { animation: none; opacity: 1; }
@keyframes word-in { from { opacity: 0; filter: blur(5px); } to { opacity: 1; filter: blur(0); } }
.choices { margin-top: 12px; }
.timer { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 0 0 14px; font: 700 13px var(--f-ui); letter-spacing: .12em; text-transform: uppercase; color: #ffb4a6;
  svg { width: 30px; height: 30px; transform: rotate(-90deg); }
  .tr { fill: none; stroke: rgba(255, 255, 255, 0.1); stroke-width: 3; }
  .tv { fill: none; stroke: #ff8a7a; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 100.5; transition: stroke-dashoffset .1s linear; filter: drop-shadow(0 0 4px #ff6a5a); }
  &.low { animation: urg .5s ease-in-out infinite alternate; }
}
@keyframes urg { to { color: #fff; transform: scale(1.06); } }
.timer.paused { opacity: .5; animation: none; }
.end-cta { margin: 18px 0 8px; text-align: center; animation: choice-pop 1s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes choice-pop { from { opacity: 0; transform: translateY(16px) scale(.96); filter: blur(6px); } }
.tap-hint { text-align: center; font: 600 11px var(--f-ui); letter-spacing: .2em; text-transform: uppercase; color: var(--muted); opacity: .6; margin: 14px 0; animation: hint 2s ease-in-out infinite; }
@keyframes hint { 50% { opacity: .25; } }
/* обръщане на страницата: новата се „проявява“ отгоре надолу като мастило */
.page-enter-active {
  animation: page-in 1.05s cubic-bezier(.2, .8, .2, 1) both;
  -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 42%, transparent 58%); mask-image: linear-gradient(180deg, #000 0%, #000 42%, transparent 58%);
  -webkit-mask-size: 100% 260%; mask-size: 100% 260%;
}
@keyframes page-in {
  from { opacity: 0; transform: translateY(22px); -webkit-mask-position: 0 100%; mask-position: 0 100%; }
  35% { opacity: 1; }
  to { opacity: 1; transform: none; -webkit-mask-position: 0 0; mask-position: 0 0; }
}
.page-leave-active { transition: opacity .38s ease, transform .38s ease, filter .38s ease; }
.page-leave-to { opacity: 0; transform: translateY(-14px) scale(.985); filter: blur(6px); }
/* гравюрата бавно приближава (Кен Бърнс) */
.plate :deep(.art-svg) { animation: kenburns 9s cubic-bezier(.2, .6, .2, 1) both; transform-origin: 50% 60%; }
@keyframes kenburns { from { transform: scale(1.12) translateY(6px); } to { transform: scale(1) translateY(0); } }

@media (max-width: 1023px) {
  .panel { left: 0; right: 0; width: auto; top: auto; bottom: 0; height: 64dvh; border-radius: 24px 24px 0 0; border-bottom: 0; background: linear-gradient(180deg, rgba(14, 16, 28, 0.88), rgba(6, 8, 14, 0.96)); }
  .panel.hidden { transform: translateY(100%); }
  .panel::before { content: ''; position: absolute; top: 8px; left: 50%; width: 42px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.18); transform: translateX(-50%); z-index: 2; }
  .page { padding: 0 20px 18px; }
  .plate { height: 150px; margin: 0 -20px; }
  .prose { font-size: calc(16.5px * var(--text-scale)); line-height: 1.66; }
}
</style>
