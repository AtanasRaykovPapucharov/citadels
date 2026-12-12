<template>
  <section class="panel glass" :class="{ hidden, ending: !!node.ending }" @click="skip">
    <div ref="scroller" class="scroller nice-scroll">
      <transition name="page" mode="out-in">
        <article :key="game.nodeId + ':' + game.turn" class="page" :class="{ done }">
          <div v-if="node.art" class="plate">
            <ArtPlate :name="node.art" :seed="seed" :reduced="reduced" />
            <div class="plate-fade" />
          </div>
          <header class="head">
            <div class="kicker">{{ kicker }}</div>
            <h2 class="title f-display">{{ node.title }}</h2>
            <div class="ornament"><q-icon name="change_history" size="10px" style="transform: rotate(180deg)" /></div>
          </header>

          <div class="prose f-body">
            <p v-for="(p, pi) in words" :key="pi" :class="{ dialog: p.dialog, first: pi === 0 }">
              <span v-if="pi === 0" class="cap w" :style="{ '--wd': '0ms' }">{{ p.cap }}</span><span
                v-for="w in p.words" :key="w.i" class="w" :style="{ '--wd': w.d + 'ms' }"
              >{{ w.t + ' ' }}</span>
            </p>
          </div>

          <div v-if="showChoices && node.ending" class="end-cta">
            <div class="ornament mb"><q-icon name="diamond" size="9px" /></div>
            <button class="btn-epic" @click.stop="$emit('ending')">Затвори книгата</button>
          </div>
          <div v-else-if="showChoices" class="choices">
            <div class="ornament mb"><q-icon name="diamond" size="9px" /></div>
            <ChoiceButton v-for="(c, i) in game.choices" :key="c.index" :choice="c" :order="i" :busy="busy" @pick="onPick" />
          </div>
          <div v-else class="tap-hint">докосни, за да продължиш</div>
        </article>
      </transition>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useGameStore } from 'stores/game'
import { useMetaStore } from 'stores/meta'
import ArtPlate from './ArtPlate.vue'
import ChoiceButton from './ChoiceButton.vue'

const props = defineProps({ hidden: Boolean, busy: Boolean })
const emit = defineEmits(['choose', 'ending'])
const game = useGameStore()
const meta = useMetaStore()
const scroller = ref(null)
const done = ref(false)
const showChoices = ref(false)
let timer = null

const node = computed(() => game.node)
const reduced = computed(() => meta.settings.reducedMotion)
const seed = computed(() => (game.seed % 997) + game.turn)
const ACTS = ['Пролог', 'Част I', 'Част II', 'Част III', 'Финал']
const kicker = computed(() => ACTS[node.value.act] || '')

const speed = computed(() => ({ slow: 55, normal: 26, fast: 11, instant: 0 }[meta.settings.textSpeed] ?? 26))

const words = computed(() => {
  let i = 0
  const sp = speed.value
  return game.paragraphs.map((p, pi) => {
    let text = p
    let cap = ''
    if (pi === 0) { cap = text.charAt(0); text = text.slice(1) }
    const ws = text.split(/\s+/).filter(Boolean).map(t => ({ t, i: i, d: (i++) * sp + pi * sp * 6 }))
    return { cap, words: ws, dialog: p.trim().startsWith('—') }
  })
})
const totalMs = computed(() => {
  const ps = words.value
  if (!ps.length) return 0
  const last = ps[ps.length - 1].words
  return (last.length ? last[last.length - 1].d : 0) + 500
})

function reveal () {
  clearTimeout(timer)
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
function onPick (c) { emit('choose', c) }

watch(() => game.nodeId + ':' + game.turn, async () => {
  reveal()
  await nextTick()
  if (scroller.value) scroller.value.scrollTo({ top: 0, behavior: 'smooth' })
})
watch(showChoices, async v => {
  if (!v) return
  await nextTick()
  // на малки екрани плавно показваме изборите
  const el = scroller.value
  if (el && el.scrollHeight > el.clientHeight * 1.15 && window.innerWidth < 1024) {
    setTimeout(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }), 450)
  }
})

function onKey (e) {
  if (e.key === ' ' || e.key === 'Enter') { if (!showChoices.value) { skip(); e.preventDefault() } }
}
onMounted(() => { reveal(); window.addEventListener('keydown', onKey) })
onBeforeUnmount(() => { clearTimeout(timer); window.removeEventListener('keydown', onKey) })
defineExpose({ skip, showChoices })
</script>

<style lang="scss" scoped>
.panel {
  position: absolute; z-index: 10; overflow: hidden;
  right: max(18px, 2.4vw); top: 84px; bottom: 18px; width: min(600px, 44vw);
  border-radius: 22px;
  transition: transform .9s cubic-bezier(.2, .8, .2, 1), opacity .6s ease;
  &.hidden { transform: translateX(calc(100% + 40px)); opacity: 0; pointer-events: none; }
  &.ending { border-color: rgba(227, 181, 90, 0.3); }
  background: linear-gradient(165deg, rgba(18, 21, 36, 0.8), rgba(7, 9, 16, 0.88));
}
.scroller { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; padding-bottom: calc(24px + var(--safe-bottom)); }
.page { padding: 0 30px 18px; }
.plate { position: relative; height: 190px; margin: 0 -30px; overflow: hidden; background: radial-gradient(80% 120% at 50% 100%, rgba(227, 181, 90, 0.07), transparent 70%); }
.plate-fade { position: absolute; inset: auto 0 0 0; height: 60px; background: linear-gradient(transparent, rgba(10, 12, 22, 0.75)); pointer-events: none; }
.head { text-align: center; margin: 6px 0 18px; }
.kicker { font: 700 11px var(--f-ui); letter-spacing: .32em; text-transform: uppercase; color: var(--gold); opacity: .8; }
.title { margin: 4px 0 8px; font-size: clamp(30px, 3.2vw, 42px); line-height: 1.05; font-weight: 600; color: var(--gold-hi); text-shadow: 0 0 30px rgba(227, 181, 90, 0.35); letter-spacing: .01em; }
.ornament { width: 60%; margin: 0 auto; font-size: 10px; }
.ornament.mb { margin-bottom: 16px; width: 40%; }
.prose {
  font-size: calc(17px * var(--text-scale)); line-height: 1.72; color: #e9e3d6; hyphens: auto;
  p { margin: 0 0 1em; }
  p.dialog { padding-left: .6em; border-left: 1px solid rgba(227, 181, 90, 0.18); }
  .cap { float: left; font-family: var(--f-display); font-size: 3.7em; line-height: .78; margin: .08em .1em 0 0; color: var(--gold); text-shadow: 0 0 24px rgba(227, 181, 90, 0.5); font-weight: 600; }
  .w { opacity: 0; animation: word-in .7s ease forwards; animation-delay: var(--wd); display: inline; }
}
.done .prose .w { animation: none; opacity: 1; }
@keyframes word-in { from { opacity: 0; filter: blur(5px); } to { opacity: 1; filter: blur(0); } }
.choices { margin-top: 12px; }
.end-cta { margin: 18px 0 8px; text-align: center; animation: choice-pop 1s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes choice-pop { from { opacity: 0; transform: translateY(16px) scale(.96); filter: blur(6px); } }
.tap-hint { text-align: center; font: 600 11px var(--f-ui); letter-spacing: .2em; text-transform: uppercase; color: var(--muted); opacity: .6; margin: 14px 0; animation: hint 2s ease-in-out infinite; }
@keyframes hint { 50% { opacity: .25; } }

.page-enter-active { transition: all .8s cubic-bezier(.2, .8, .2, 1); }
.page-leave-active { transition: all .35s ease; }
.page-enter-from { opacity: 0; transform: translateY(18px); filter: blur(8px); }
.page-leave-to { opacity: 0; transform: translateY(-8px) scale(.99); filter: blur(6px); }

@media (max-width: 1023px) {
  .panel { left: 0; right: 0; width: auto; top: auto; bottom: 0; height: 64dvh; border-radius: 24px 24px 0 0; border-bottom: 0; background: linear-gradient(180deg, rgba(14, 16, 28, 0.88), rgba(6, 8, 14, 0.96)); }
  .panel.hidden { transform: translateY(calc(100% - 0px)); }
  .panel::before { content: ''; position: absolute; top: 8px; left: 50%; width: 42px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.18); transform: translateX(-50%); z-index: 2; }
  .page { padding: 0 20px 18px; }
  .plate { height: 150px; margin: 0 -20px; }
  .prose { font-size: calc(16.5px * var(--text-scale)); line-height: 1.66; }
}
</style>
