<template>
  <div class="game-page">
    <StatHud
      :text-hidden="textHidden"
      @compass="openCompass" @inventory="inv = true" @journal="openJournal" @quests="openJournal('quests')"
      @menu="settings = true" @toggle-text="toggleText"
    />

    <StoryPanel
      :key="panelKey" ref="panel" :hidden="panelHidden" :busy="busy" :paused="dialogOpen"
      @choose="choose" @ending="showEnding" @timeout="onTimeout"
    />

    <button v-if="textHidden" class="reopen btn-epic ghost" @click="toggleText">
      <q-icon name="menu_book" /> {{ $t('story.reopen') }}
    </button>

    <transition name="fate">
      <div v-if="fate" class="fate">
        <q-icon name="all_inclusive" class="fate-ic" />
        <div class="fate-t f-display">{{ $t('story.fate') }}</div>
      </div>
    </transition>
    <transition name="fate">
      <div v-if="timeoutMsg" class="fate tmo">
        <q-icon name="hourglass_bottom" class="fate-ic" />
        <div class="fate-t f-display">{{ $t('story.timeout') }}</div>
        <p class="tmo-p f-body">{{ timeoutMsg }}</p>
      </div>
    </transition>

    <EventToasts />
    <ChapterCard :chapter="chapter" @done="endChapter" />
    <DiceOverlay :data="dice" @done="diceDone" />
    <BattleOverlay :spec="battle" @done="battleDone" />
    <PuzzleOverlay :spec="puzzle" @done="puzzleDone" />
    <CompassOverlay :data="compass" :left="game.compassLeft" @close="compass = null" />
    <EndingOverlay :id="endingId" :is-new="endingNew" @restart="restart" @checkpoint="fromCheckpoint" @endings="toEndings" @home="home" />

    <InventoryDialog v-model="inv" />
    <JournalDialog v-model="journal" :tab="journalTab" />
    <SettingsDialog v-model="settings" in-game @exit="home" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useGameStore } from 'stores/game'
import { NODES } from 'src/story/story'
import { setScene, skyPulse, skyRef, setFrame, skyNudge } from 'src/composables/sky'
import { useLoc } from 'src/composables/loc'
import { audio } from 'src/audio/AudioEngine'
import StatHud from 'components/StatHud.vue'
import StoryPanel from 'components/StoryPanel.vue'
import EventToasts from 'components/EventToasts.vue'
import ChapterCard from 'components/ChapterCard.vue'
import DiceOverlay from 'components/DiceOverlay.vue'
import BattleOverlay from 'components/BattleOverlay.vue'
import PuzzleOverlay from 'components/PuzzleOverlay.vue'
import CompassOverlay from 'components/CompassOverlay.vue'
import EndingOverlay from 'components/EndingOverlay.vue'
import InventoryDialog from 'components/InventoryDialog.vue'
import JournalDialog from 'components/JournalDialog.vue'
import SettingsDialog from 'components/SettingsDialog.vue'

const router = useRouter()
const route = useRoute()
const game = useGameStore()
const { t } = useI18n()
const { L } = useLoc()
const panel = ref(null)
const panelKey = ref(0)
const busy = ref(false)
const textHidden = ref(false)
const chapter = ref(null)
const dice = ref(null)
const battle = ref(null)
const puzzle = ref(null)
const compass = ref(null)
const fate = ref(false)
const timeoutMsg = ref(null)
const endingId = ref(null)
const endingNew = ref(false)
const inv = ref(false)
const journal = ref(false)
const journalTab = ref('path')
const settings = ref(false)
let pending = null
const shownChapters = new Set()

const dialogOpen = computed(() => inv.value || journal.value || settings.value || !!compass.value || !!timeoutMsg.value)
const panelHidden = computed(() => textHidden.value || !!chapter.value || !!endingId.value || !!battle.value || !!puzzle.value)

function onNode (first = false) {
  const node = NODES[game.nodeId]
  if (!node) return
  setScene(node.scene, first)
  if (!first) skyNudge(0.9)
  const chKey = node.chapter ? L(node.chapter.num) : null
  if (node.chapter && !shownChapters.has(chKey) && game.visits[game.nodeId] === 1) {
    shownChapters.add(chKey)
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

const wait = (ms) => new Promise(r => setTimeout(r, ms))

async function choose (c) {
  if (busy.value || c.locked) return
  busy.value = true
  if (c.sfx) audio.play(c.sfx)
  skyPulse(0.7)
  const outcome = game.resolve(c)
  if (outcome.battle) { pending = { choice: c, spec: outcome.battle }; await wait(250); battle.value = outcome.battle; return }
  if (outcome.puzzle) { pending = { choice: c, spec: outcome.puzzle }; await wait(250); puzzle.value = outcome.puzzle; return }
  if (outcome.check) { pending = { choice: c, outcome }; setTimeout(() => { dice.value = outcome }, 250); return }
  if (outcome.fate) { fate.value = true; audio.play('whisper'); await wait(1300); fate.value = false } else await wait(160)
  audio.play('page')
  game.commit(c, outcome)
  busy.value = false
}

function finishPending (outcome) {
  const p = pending
  pending = null
  audio.play('page')
  if (p) game.commit(p.choice, outcome)
  busy.value = false
}

function diceDone () { if (!dice.value) return; dice.value = null; finishPending(pending ? pending.outcome : null) }

function battleDone (result) {
  const spec = battle.value
  if (!spec) return // двойно докосване по време на затварянето
  battle.value = null
  // загубена битка, която не води до смърт - store-ът те пощадява (outcome.spare)
  finishPending(game.outcomeFrom(spec, result))
}

function puzzleDone (result) {
  const spec = puzzle.value
  if (!spec) return
  puzzle.value = null
  finishPending(game.outcomeFrom(spec, result))
}

async function onTimeout () {
  const node = NODES[game.nodeId]
  if (!node.timer || busy.value) return
  busy.value = true
  audio.play('impact')
  skyPulse(1.4)
  timeoutMsg.value = node.timer.msg ? L(node.timer.msg) : t('story.timeout')
  await wait(2200)
  timeoutMsg.value = null
  game.commit(null, { to: node.timer.to, fx: node.timer.fx, result: 'timeout' })
  busy.value = false
}

function openCompass () {
  if (!game.items.includes('compass')) return
  if (game.compassLeft <= 0) { compass.value = { text: t('compass.dead'), lie: false, whisper: null }; return }
  audio.play('compass')
  compass.value = game.useCompass()
}
function openJournal (tab = 'path') { journalTab.value = typeof tab === 'string' ? tab : 'path'; journal.value = true }

function toggleText () { textHidden.value = !textHidden.value; audio.play('page') }

function showEnding () {
  const ev = [...game.events].reverse().find(e => e.type === 'ending')
  endingNew.value = !!(ev && ev.delta)
  endingId.value = game.ending
  audio.play('gong')
  skyPulse(2)
}
function restart () { if (!endingId.value) return; endingId.value = null; shownChapters.clear(); game.newGame(); panelKey.value++ }
// след смърт: обратно в началото на главата, със състоянието отпреди
function fromCheckpoint () {
  if (!endingId.value) return
  if (!game.restoreCheckpoint()) { restart(); return }
  endingId.value = null
  panelKey.value++
  audio.play('wonder')
  skyPulse(1.6)
}
function toEndings () { endingId.value = null; router.push({ name: 'endings' }) }
function home () { settings.value = false; endingId.value = null; router.push({ name: 'title' }) }

function updateFrame () {
  const panelOn = !panelHidden.value
  const wide = window.innerWidth >= 1024
  if (!panelOn) setFrame(0, 0)
  else if (wide) setFrame(0.2, 0)
  else setFrame(0, 0.26)
}
watch(panelHidden, updateFrame)

function onKey (e) {
  if (busy.value || chapter.value || dice.value || endingId.value || dialogOpen.value || battle.value || puzzle.value || textHidden.value) return
  const n = parseInt(e.key, 10)
  if (n >= 1 && n <= 9 && panel.value && panel.value.showChoices) {
    const c = game.choices[n - 1]
    if (c && !c.locked) panel.value.pick(c)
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
.fate { position: fixed; inset: 0; z-index: 58; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; background: radial-gradient(50% 40% at 50% 50%, rgba(80, 40, 140, 0.35), transparent 70%); padding: 24px; text-align: center; }
.fate.tmo { background: radial-gradient(60% 50% at 50% 50%, rgba(120, 20, 20, 0.55), rgba(2, 3, 6, 0.8)); }
.fate-ic { font-size: 84px; color: var(--violet); filter: drop-shadow(0 0 24px var(--violet)); animation: fate-spin 1.3s cubic-bezier(.4, 0, .2, 1); }
.tmo .fate-ic { color: #ff8a7a; filter: drop-shadow(0 0 24px #ff5a4a); }
.fate-t { font-size: 30px; color: #e8dcff; margin-top: 8px; text-shadow: 0 0 20px rgba(185, 140, 255, 0.8); }
.tmo-p { max-width: 460px; font-size: 18px; font-style: italic; color: #ffd8d0; margin-top: 10px; }
@keyframes fate-spin { from { transform: rotate(-180deg) scale(.4); opacity: 0; } to { transform: none; opacity: 1; } }
.fate-enter-active, .fate-leave-active { transition: opacity .35s ease; }
.fate-enter-from, .fate-leave-to { opacity: 0; }
</style>
