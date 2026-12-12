<template>
  <div class="game-page">
    <StatHud
      :text-hidden="textHidden"
      @compass="openCompass" @inventory="inv = true" @journal="journal = true"
      @menu="settings = true" @toggle-text="toggleText"
    />

    <StoryPanel
      :key="panelKey" ref="panel" :hidden="textHidden || !!chapter || !!endingId" :busy="busy"
      @choose="choose" @ending="showEnding"
    />

    <button v-if="textHidden" class="reopen btn-epic ghost" @click="toggleText">
      <q-icon name="menu_book" /> Обратно към книгата
    </button>

    <transition name="fate">
      <div v-if="fate" class="fate">
        <q-icon name="all_inclusive" class="fate-ic" />
        <div class="fate-t f-display">Съдбата решава…</div>
      </div>
    </transition>

    <EventToasts />
    <ChapterCard :chapter="chapter" @done="endChapter" />
    <DiceOverlay :data="dice" @done="diceDone" />
    <CompassOverlay :data="compass" :left="game.compassLeft" @close="compass = null" />
    <EndingOverlay :id="endingId" :is-new="endingNew" @restart="restart" @endings="toEndings" @home="home" />

    <InventoryDialog v-model="inv" />
    <JournalDialog v-model="journal" />
    <SettingsDialog v-model="settings" in-game @exit="home" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useGameStore } from 'stores/game'
import { NODES } from 'src/story/story'
import { setScene, skyPulse, skyRef, setFrame } from 'src/composables/sky'
import { audio } from 'src/audio/AudioEngine'
import StatHud from 'components/StatHud.vue'
import StoryPanel from 'components/StoryPanel.vue'
import EventToasts from 'components/EventToasts.vue'
import ChapterCard from 'components/ChapterCard.vue'
import DiceOverlay from 'components/DiceOverlay.vue'
import CompassOverlay from 'components/CompassOverlay.vue'
import EndingOverlay from 'components/EndingOverlay.vue'
import InventoryDialog from 'components/InventoryDialog.vue'
import JournalDialog from 'components/JournalDialog.vue'
import SettingsDialog from 'components/SettingsDialog.vue'

const router = useRouter()
const route = useRoute()
const game = useGameStore()
const panel = ref(null)
const panelKey = ref(0)
const busy = ref(false)
const textHidden = ref(false)
const chapter = ref(null)
const dice = ref(null)
const compass = ref(null)
const fate = ref(false)
const endingId = ref(null)
const endingNew = ref(false)
const inv = ref(false)
const journal = ref(false)
const settings = ref(false)
let pendingCommit = null
const shownChapters = new Set()

function onNode (first = false) {
  const node = NODES[game.nodeId]
  if (!node) return
  setScene(node.scene, first)
  if (node.chapter && !shownChapters.has(node.chapter.num) && game.visits[game.nodeId] === 1) {
    shownChapters.add(node.chapter.num)
    chapter.value = node.chapter
    setTimeout(() => audio.play('gong'), 250)
    clearTimeout(onNode.t)
    onNode.t = setTimeout(endChapter, 3600)
  } else if (node.sfxEnter) {
    setTimeout(() => audio.play(node.sfxEnter), 200)
  }
  if (node.sfxEnter === 'thunder' && skyRef.value) setTimeout(() => skyRef.value.strike(), 300)
}

function endChapter () {
  if (!chapter.value) return
  chapter.value = null
  panelKey.value++
  const node = NODES[game.nodeId]
  if (node && node.sfxEnter) setTimeout(() => audio.play(node.sfxEnter), 300)
}

watch(() => game.nodeId + ':' + game.turn, () => onNode())

async function choose (c) {
  if (busy.value || c.locked) return
  busy.value = true
  audio.play(c.sfx || 'choice')
  if (c.sfx) audio.play('choice')
  skyPulse(0.7)
  const outcome = game.resolve(c)
  if (outcome.check) {
    pendingCommit = () => game.commit(c, outcome)
    setTimeout(() => { dice.value = outcome }, 250)
    return
  }
  if (outcome.fate) {
    fate.value = true
    audio.play('whisper')
    await new Promise(r => setTimeout(r, 1300))
    fate.value = false
  } else {
    await new Promise(r => setTimeout(r, 160))
  }
  audio.play('page')
  game.commit(c, outcome)
  busy.value = false
}

function diceDone () {
  dice.value = null
  audio.play('page')
  if (pendingCommit) { pendingCommit(); pendingCommit = null }
  busy.value = false
}

function openCompass () {
  if (!game.items.includes('compass')) return
  if (game.compassLeft <= 0) {
    compass.value = { text: 'Стрелката лежи мъртва. Компасът вече ти каза всичко, което искаше.', lie: false, whisper: null }
    return
  }
  audio.play('compass')
  compass.value = game.useCompass()
}

function toggleText () { textHidden.value = !textHidden.value; audio.play('page') }

function showEnding () {
  const ev = [...game.events].reverse().find(e => e.type === 'ending')
  endingNew.value = !!(ev && ev.delta)
  endingId.value = game.ending
  audio.play('gong')
  skyPulse(2)
}
function restart () { endingId.value = null; shownChapters.clear(); game.newGame(); panelKey.value++ }
function toEndings () { endingId.value = null; router.push({ name: 'endings' }) }
function home () { settings.value = false; endingId.value = null; router.push({ name: 'title' }) }

// композиция: фокусът на 3D сцената е в свободната от текст част
function updateFrame () {
  const panelOn = !(textHidden.value || chapter.value || endingId.value)
  const wide = window.innerWidth >= 1024
  if (!panelOn) setFrame(0, 0)
  else if (wide) setFrame(0.2, 0)
  else setFrame(0, 0.26)
}
watch([textHidden, chapter, endingId], updateFrame)

function onKey (e) {
  if (busy.value || chapter.value || dice.value || endingId.value || compass.value) return
  const n = parseInt(e.key, 10)
  if (n >= 1 && n <= 9 && panel.value && panel.value.showChoices) {
    const c = game.choices[n - 1]
    if (c) choose(c)
  }
}

onMounted(() => {
  if (route.query.new) game.newGame()
  else if (game.turn === 0 && !game.load()) game.newGame()
  onNode(true)
  updateFrame()
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', updateFrame)
  if (location.search.includes('debug')) window.__game = game
})
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', updateFrame); clearTimeout(onNode.t); setFrame(0, 0) })
</script>

<style lang="scss" scoped>
.game-page { position: absolute; inset: 0; z-index: 5; }
.reopen { position: absolute; z-index: 15; left: 50%; bottom: calc(22px + var(--safe-bottom)); transform: translateX(-50%); display: inline-flex; gap: 10px; align-items: center; animation: pop .6s ease; white-space: nowrap; }
@keyframes pop { from { opacity: 0; transform: translate(-50%, 14px); } }
.fate { position: fixed; inset: 0; z-index: 58; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; background: radial-gradient(50% 40% at 50% 50%, rgba(80, 40, 140, 0.35), transparent 70%); }
.fate-ic { font-size: 84px; color: var(--violet); filter: drop-shadow(0 0 24px var(--violet)); animation: fate-spin 1.3s cubic-bezier(.4, 0, .2, 1); }
.fate-t { font-size: 30px; color: #e8dcff; margin-top: 8px; text-shadow: 0 0 20px rgba(185, 140, 255, 0.8); }
@keyframes fate-spin { from { transform: rotate(-180deg) scale(.4); opacity: 0; } to { transform: none; opacity: 1; } }
.fate-enter-active, .fate-leave-active { transition: opacity .35s ease; }
.fate-enter-from, .fate-leave-to { opacity: 0; }
</style>
