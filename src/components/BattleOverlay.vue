<template>
  <transition name="bt">
    <div v-if="b" class="battle" :class="{ hurt: hurtFx, shake: shakeFx }">
      <div class="card glass" :class="{ over: !!b.over }">
        <!-- враг -->
        <div class="foe" :class="{ hitfx: enemyHit }">
          <div class="art" :class="{ lunge: lungeFx, dead: b.over === 'win' }">
            <ArtPlate :name="b.def.art" :seed="7" />
            <svg v-if="slashKey" :key="'s' + slashKey" class="slash" viewBox="0 0 100 70" preserveAspectRatio="none">
              <path d="M8,58 L92,10" /><path v-if="slashCrit" d="M10,12 L90,60" class="s2" />
            </svg>
            <div v-if="ringsKey" :key="'r' + ringsKey" class="rings"><span /><span /><span /></div>
          </div>
          <div class="foe-info">
            <div class="kick">{{ $t('choice.battle') }} · {{ $t('battle.round', { n: b.round }) }}</div>
            <h3 class="f-display">{{ L(b.def.name) }}</h3>
            <div class="hp">
              <span v-for="i in b.maxHp" :key="i" class="seg" :class="{ on: i <= b.hp, lost: i > b.hp && i <= hpPrev, healed: i <= b.hp && i > hpPrev }" />
            </div>
            <div v-if="!b.over" class="intent" :class="intentKind">
              <q-icon :name="intentIcon" size="16px" />
              <span>{{ intentText }}</span>
              <span v-if="b.stunned" class="chip">{{ $t('battle.stunned') }}</span>
            </div>
            <div v-if="!b.over && intentMove && intentMove.telegraph" class="tele">{{ L(intentMove.telegraph) }}</div>
          </div>
          <transition-group name="dmg" tag="div" class="dmgs">
            <span v-for="d in floaters" :key="d.id" class="dmg" :class="d.kind">{{ d.txt }}</span>
          </transition-group>
        </div>

        <p v-if="b.round === 1 && !log.length" class="intro f-body">{{ L(b.def.intro) }}</p>

        <!-- хвърляне -->
        <div class="rollbox" :class="{ show: rollShow }">
          <span class="die">{{ rollVal }}</span>
          <span v-if="rollInfo" class="rinfo" :class="rollInfo.hit ? 'ok' : 'bad'">{{ rollInfo.total }} / {{ rollInfo.dc }}</span>
        </div>

        <div class="log">
          <transition-group name="ln">
            <div v-for="l in log.slice(0, 4)" :key="l.id" class="line" :class="l.kind">{{ l.txt }}</div>
          </transition-group>
        </div>

        <!-- играч -->
        <div class="me" :class="{ jolt: hurtFx }">
          <div v-for="k in ['dah', 'glas']" :key="k" class="bar" :style="{ '--c': STATS[k].color }">
            <q-icon :name="STATS[k].icon" size="16px" />
            <span class="lbl">{{ L(STATS[k].name) }}</span>
            <span class="pips"><span v-for="i in 10" :key="i" :class="{ on: i <= game[k] }" /></span>
            <b>{{ game[k] }}</b>
          </div>
        </div>

        <!-- действия -->
        <div v-if="!b.over && !itemsOpen" class="acts">
          <button class="act" :disabled="locked || ch.strike === 0" @click="doAct('strike')">
            <q-icon name="swords" /><span>{{ $t('battle.strike') }}</span><small>{{ ch.strike === 0 ? $t('battle.immune') : ch.strike + '%' }}</small>
          </button>
          <button class="act song" :disabled="locked || ch.song === 0" @click="doAct('song')">
            <q-icon name="graphic_eq" /><span>{{ $t('battle.song') }}</span><small>{{ ch.song }}%</small>
          </button>
          <button class="act" :disabled="locked" @click="doAct('dodge')">
            <q-icon name="shield" /><span>{{ $t('battle.dodge') }}</span><small>{{ $t('battle.dodgeHint') }}</small>
          </button>
          <button v-if="items.length" class="act" :disabled="locked" @click="itemsOpen = true">
            <q-icon name="backpack" /><span>{{ $t('battle.item') }}</span><small>{{ items.length }}</small>
          </button>
          <button v-if="canFlee" class="act flee" :disabled="locked" @click="doAct('flee')">
            <q-icon name="directions_run" /><span>{{ $t('battle.flee') }}</span><small>{{ ch.flee }}%</small>
          </button>
        </div>
        <div v-else-if="!b.over && itemsOpen" class="acts">
          <button v-for="it in items" :key="it" class="act" :disabled="locked" @click="doAct('item', it)">
            <q-icon :name="ITEMS[it].icon" /><span>{{ L(ITEMS[it].name) }}</span>
          </button>
          <button class="act ghost" @click="itemsOpen = false"><q-icon name="arrow_back" /><span>{{ $t('battle.back') }}</span></button>
        </div>
        <div v-else-if="!locked" class="result">
          <div class="res f-display" :class="b.over">
            {{ b.over === 'win' ? $t('battle.victory') : b.over === 'flee' ? $t('battle.escaped') : $t('battle.defeat') }}
            <span v-if="b.over === 'win'" class="burst"><i v-for="(p, k) in sparks" :key="k" :style="p" /></span>
          </div>
          <button class="btn-epic" @click="finish">{{ $t('battle.cont') }}</button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from 'stores/game'
import { createBattle, act, chances, usableItems } from 'src/story/battle'
import { STATS, ITEMS } from 'src/story/lore'
import { audio } from 'src/audio/AudioEngine'
import { skyPulse, skyRef } from 'src/composables/sky'
import { useLoc } from 'src/composables/loc'
import ArtPlate from './ArtPlate.vue'

const props = defineProps({ spec: Object })
const emit = defineEmits(['done'])
const game = useGameStore()
const { t } = useI18n()
const { L } = useLoc()

const b = ref(null)
const log = ref([])
const floaters = ref([])
const locked = ref(false)
const itemsOpen = ref(false)
const rollShow = ref(false)
const rollVal = ref(1)
const rollInfo = ref(null)
const hurtFx = ref(false)
const shakeFx = ref(false)
const enemyHit = ref(false)
let lid = 0
let finished = false
const slashKey = ref(0)
const slashCrit = ref(false)
const ringsKey = ref(0)
const lungeFx = ref(false)
const hpPrev = ref(0)
// искри за победата - случайни посоки
const sparks = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3
  const d = 70 + Math.random() * 90
  return { '--x': Math.cos(a) * d + 'px', '--y': Math.sin(a) * d * 0.7 + 'px', '--dl': Math.random() * 0.15 + 's', '--sz': 3 + Math.random() * 4 + 'px' }
})

watch(() => props.spec, s => {
  if (!s) { b.value = null; return }
  b.value = createBattle(s.enemy)
  finished = false
  hpPrev.value = b.value.hp; slashKey.value = 0; ringsKey.value = 0
  log.value = []; floaters.value = []; itemsOpen.value = false; rollShow.value = false; locked.value = false
  audio.play('battle_start')
  skyPulse(1.2)
}, { immediate: true })

const ch = computed(() => b.value ? chances(b.value, game) : {})
const items = computed(() => b.value ? usableItems(b.value, game) : [])
const canFlee = computed(() => b.value && b.value.def.fleeDc && props.spec && props.spec.flee)
const intentMove = computed(() => b.value ? b.value.def.moves[b.value.intent] : null)
const intentKind = computed(() => intentMove.value ? intentMove.value.kind : '')
const intentIcon = computed(() => ({ attack: 'swords', heavy: 'bolt', drain: 'water_drop', heal: 'healing', shadow: 'blur_on', guard: 'shield' }[intentKind.value] || 'help'))
const statName = (k) => L(STATS[k || 'dah'].name)
const intentText = computed(() => {
  const m = intentMove.value
  if (!m) return ''
  const base = L(m.label)
  const k = m.kind
  const det = k === 'attack' || k === 'heavy' ? t('battle.intents.' + k, { n: m.dmg }) + (m.stat && m.stat !== 'dah' ? ' ' + statName(m.stat) : '')
    : k === 'drain' ? t('battle.intents.drain', { n: m.n, stat: statName(m.stat) })
      : k === 'heal' ? t('battle.intents.heal', { n: m.n })
        : k === 'shadow' ? t('battle.intents.shadow', { n: m.n }) : t('battle.intents.guard')
  return `${base} - ${det}`
})

const wait = (ms) => new Promise(r => setTimeout(r, ms))
function push (txt, kind = '') { log.value.unshift({ id: ++lid, txt, kind }) }
function floatDmg (txt, kind) { const d = { id: ++lid, txt, kind }; floaters.value.push(d); setTimeout(() => { floaters.value = floaters.value.filter(x => x !== d) }, 1300) }
function flash (el, ms = 450) { el.value = true; setTimeout(() => { el.value = false }, ms) }

async function doAct (action, item) {
  if (locked.value || !b.value || b.value.over) return
  locked.value = true
  itemsOpen.value = false
  const moveName = intentMove.value ? L(intentMove.value.label) : ''
  const evs = act(b.value, game, action, item)
  for (const e of evs) {
    if (e.type === 'roll') {
      rollShow.value = true; rollInfo.value = null
      audio.play('dice')
      for (let i = 0; i < 8; i++) { rollVal.value = 1 + Math.floor(Math.random() * 12); await wait(55) }
      rollVal.value = e.roll; rollInfo.value = e
      await wait(380)
    } else if (e.type === 'hit' && e.who === 'enemy') {
      if (e.song) ringsKey.value++; else { slashCrit.value = !!e.crit; slashKey.value++ }
      setTimeout(() => { hpPrev.value = b.value ? b.value.hp : 0 }, 650)
      audio.play(e.song ? 'song_hit' : 'hit'); flash(enemyHit); flash(shakeFx, 300); skyPulse(e.crit ? 1.6 : 0.9)
      if (e.crit && skyRef.value) skyRef.value.strike()
      floatDmg('−' + e.dmg, 'en')
      push(e.key === 'feather_hit' ? t('battle.log.featherHit', { n: e.dmg }) : e.crit ? t('battle.log.crit', { n: e.dmg }) : e.song ? t('battle.log.songHit', { n: e.dmg }) : t('battle.log.hit', { n: e.dmg }), 'good')
      await wait(420)
    } else if (e.type === 'miss') {
      audio.play('miss'); push(e.song ? t('battle.log.songMiss') : t('battle.log.miss'), 'dim'); await wait(380)
    } else if (e.type === 'stun') { audio.play('chime'); push(t('battle.log.stun'), 'good'); await wait(300) } else if (e.type === 'dodge') { audio.play('whoosh_small'); push(t('battle.log.dodge'), 'dim'); await wait(250) } else if (e.type === 'item') {
      audio.play(e.item === 'bell' ? 'bell_small' : 'item'); push(t('battle.log.' + e.key)); await wait(350)
    } else if (e.type === 'fled') { audio.play('whoosh'); push(t('battle.log.fled'), 'good') } else if (e.type === 'flee_fail') { push(t('battle.log.fleeFail'), 'bad'); await wait(300) } else if (e.type === 'hit' && e.who === 'player') {
      flash(lungeFx, 420); await wait(170)
      audio.play(e.heavy ? 'impact' : 'hurt'); flash(hurtFx, 600); if (e.heavy) flash(shakeFx, 400)
      floatDmg('−' + e.dmg + ' ' + statName(e.stat), 'me')
      push(t('battle.log.playerHit', { move: moveName, n: e.dmg, stat: statName(e.stat) }), 'bad')
      await wait(450)
    } else if (e.type === 'evade') { audio.play('whoosh_small'); push(t('battle.log.evade', { move: moveName }), 'good'); await wait(350) } else if (e.type === 'heal') { setTimeout(() => { hpPrev.value = b.value ? b.value.hp : 0 }, 650); audio.play('chime'); push(t('battle.log.heal', { move: moveName, n: e.n }), 'bad'); await wait(350) } else if (e.type === 'shadow') { audio.play('whisper'); push(t('battle.log.shadow', { move: moveName, n: e.n }), 'bad'); await wait(350) } else if (e.type === 'guarded') { push(t('battle.log.guarded', { move: moveName }), 'dim'); await wait(250) } else if (e.type === 'enemy_stunned') { push(t('battle.log.enemyStunned'), 'good'); await wait(250) } else if (e.type === 'masked') { audio.play('item'); push(t('battle.log.masked'), 'good'); await wait(300) } else if (e.type === 'win') { audio.play('victory'); skyPulse(2) } else if (e.type === 'lose') { audio.play('defeat') }
  }
  await wait(200)
  rollShow.value = false
  locked.value = false
}

function finish () { if (finished || !b.value) return; finished = true; emit('done', b.value.over) }
</script>

<style lang="scss" scoped>
.battle { position: fixed; inset: 0; z-index: 72; display: flex; align-items: center; justify-content: center; padding: calc(10px + var(--safe-top)) 12px calc(10px + var(--safe-bottom)); background: radial-gradient(70% 60% at 50% 40%, rgba(40, 8, 10, 0.55), rgba(2, 3, 6, 0.9)); }
.battle.hurt::after { content: ''; position: fixed; inset: 0; pointer-events: none; box-shadow: inset 0 0 160px 40px rgba(255, 40, 30, 0.55); animation: hurt .6s ease; }
@keyframes hurt { from { opacity: 1; } to { opacity: 0; } }
.battle.shake .card { animation: shake .35s ease; }
@keyframes shake { 20% { transform: translate(-8px, 3px); } 40% { transform: translate(7px, -4px); } 60% { transform: translate(-5px, 2px); } 80% { transform: translate(3px, -1px); } }
.card { width: min(560px, 100%); max-height: 100%; overflow-y: auto; border-radius: 22px; padding: 16px 18px 18px; border-color: rgba(255, 120, 100, 0.25); }
.foe { position: relative; display: flex; gap: 14px; align-items: center; }
.foe .art { flex: none; width: 132px; height: 92px; border-radius: 14px; overflow: hidden; background: radial-gradient(circle at 50% 60%, rgba(255, 120, 100, 0.12), transparent 70%); border: 1px solid rgba(255, 255, 255, 0.06); }
.foe .art { position: relative; transition: transform .3s ease, filter .8s ease, opacity .8s ease; }
.foe.hitfx .art { animation: hit .45s ease; }
.foe .art.lunge { animation: lunge .42s cubic-bezier(.3, 0, .2, 1); }
@keyframes lunge { 35% { transform: translate(14px, 10px) scale(1.14); filter: brightness(1.6) drop-shadow(0 0 12px #ff5a4a); } }
.foe .art.dead { filter: grayscale(1) brightness(.5) blur(1.5px); opacity: .45; transform: scale(.92) translateY(6px); }
.slash { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.slash path { fill: none; stroke: #fff6dc; stroke-width: 3; stroke-linecap: round; filter: drop-shadow(0 0 4px #ffcf70) drop-shadow(0 0 10px #ff9a40); stroke-dasharray: 120; stroke-dashoffset: 120; animation: slash .38s cubic-bezier(.6, 0, .2, 1) forwards, slash-out .5s .3s ease forwards; }
.slash .s2 { animation-delay: .09s, .39s; }
@keyframes slash { to { stroke-dashoffset: 0; } }
@keyframes slash-out { to { opacity: 0; stroke-width: 0.5; } }
.rings { position: absolute; inset: 0; pointer-events: none; }
.rings span { position: absolute; left: 50%; top: 50%; width: 20px; height: 20px; margin: -10px 0 0 -10px; border-radius: 50%; border: 2px solid var(--gold-hi); box-shadow: 0 0 12px var(--gold); opacity: 0; animation: ring .8s ease-out forwards; }
.rings span:nth-child(2) { animation-delay: .12s; } .rings span:nth-child(3) { animation-delay: .24s; }
@keyframes ring { 0% { opacity: 1; transform: scale(.4); } 100% { opacity: 0; transform: scale(6); } }
@keyframes hit { 30% { filter: brightness(2.2) sepia(1) hue-rotate(-30deg); transform: scale(1.06) rotate(-2deg); } }
.foe-info { flex: 1; min-width: 0; }
.kick { font: 700 10px var(--f-ui); letter-spacing: .26em; text-transform: uppercase; color: #ff9a8a; }
h3 { margin: 2px 0 6px; font-size: 26px; font-weight: 600; color: var(--ink); line-height: 1.05; }
.hp { display: flex; gap: 3px; flex-wrap: wrap; margin-bottom: 8px; }
.seg { width: 14px; height: 8px; border-radius: 2px; background: rgba(255, 255, 255, 0.08); transition: all .4s; }
.seg.on { background: linear-gradient(180deg, #ff8a7a, #c83c2c); box-shadow: 0 0 8px rgba(255, 100, 80, 0.6); }
.seg.lost { animation: seg-break .65s cubic-bezier(.3, 0, .3, 1) forwards; background: #ffe3a3; }
@keyframes seg-break { 0% { transform: scale(1.5); background: #fff; box-shadow: 0 0 14px #ffcf70; } 100% { transform: translateY(10px) rotate(25deg) scale(.6); opacity: 0; } }
.seg.healed { animation: seg-heal .6s ease; }
@keyframes seg-heal { 0% { transform: scaleY(.2); background: #9dffcb; } }
.intent { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 10px; background: rgba(255, 255, 255, 0.05); font: 600 12px var(--f-ui); color: #ffd0c8; flex-wrap: wrap; }
.intent.heavy { background: rgba(255, 70, 50, 0.18); color: #fff; animation: pulse 1s ease-in-out infinite alternate; }
.intent.guard { color: var(--teal); }
.intent.heal { color: #9dffcb; }
.intent.drain, .intent.shadow { color: var(--violet); }
@keyframes pulse { to { box-shadow: 0 0 18px rgba(255, 80, 60, 0.6); } }
.chip { padding: 1px 7px; border-radius: 6px; background: rgba(95, 212, 208, 0.2); color: var(--teal); }
.tele { margin-top: 6px; font: 500 italic 13px var(--f-body); color: #ffb4a6; }
.dmgs { position: absolute; left: 66px; top: 30px; pointer-events: none; }
.dmg { position: absolute; font: 800 24px var(--f-ui); white-space: nowrap; transform: translateX(-50%); text-shadow: 0 0 14px currentColor; }
.dmg.en { color: var(--gold-hi); }
.dmg.me { color: #ff8a7a; left: 200px; top: 220px; font-size: 18px; }
.dmg-enter-active { animation: dmg 1.3s ease forwards; }
@keyframes dmg { 0% { opacity: 0; transform: translate(-50%, 10px) scale(.5); } 20% { opacity: 1; transform: translate(-50%, -8px) scale(1.3); } 100% { opacity: 0; transform: translate(-50%, -40px) scale(1); } }
.intro { margin: 14px 2px 6px; font-size: 15px; line-height: 1.6; color: #e0d8ca; font-style: italic; }
.rollbox { height: 0; overflow: hidden; display: flex; align-items: center; justify-content: center; gap: 12px; transition: height .25s; }
.rollbox.show { height: 56px; }
.die { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font: 600 26px var(--f-display); color: var(--gold-hi); border: 1px solid var(--gold); background: rgba(227, 181, 90, 0.08); box-shadow: 0 0 20px -4px rgba(227, 181, 90, 0.6); }
.rinfo { font: 700 16px var(--f-ui); }
.rinfo.ok { color: #9dffcb; } .rinfo.bad { color: #ff8a7a; }
.log { min-height: 74px; margin: 10px 0; display: flex; flex-direction: column; gap: 3px; }
.line { font: 500 13.5px/1.35 var(--f-ui); color: var(--ink); opacity: .55; }
.line:first-child { opacity: 1; }
.line.good { color: #c8ffe0; } .line.bad { color: #ffb4a6; } .line.dim { color: var(--muted); }
.ln-enter-active { transition: all .35s ease; } .ln-enter-from { opacity: 0; transform: translateY(-8px); }
.ln-leave-active { display: none; }
.me { display: grid; gap: 6px; margin-bottom: 12px; }
.me.jolt { animation: jolt .4s ease; }
@keyframes jolt { 20% { transform: translateX(-6px); } 45% { transform: translateX(5px); } 70% { transform: translateX(-3px); } }
.bar { display: flex; align-items: center; gap: 8px; color: var(--c); font: 600 12px var(--f-ui); }
.bar .lbl { width: 54px; color: var(--ink); opacity: .8; }
.pips { display: flex; gap: 3px; flex: 1; }
.pips span { flex: 1; height: 7px; border-radius: 2px; background: rgba(255, 255, 255, 0.07); transition: background .4s; }
.pips span.on { background: var(--c); box-shadow: 0 0 6px var(--c); }
.bar b { width: 18px; text-align: right; color: #fff; }
.acts { display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 8px; }
.act { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 11px 6px; border-radius: 12px; cursor: pointer; color: var(--ink); background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.1); transition: all .2s; font: 700 13px var(--f-ui); }
.act .q-icon { font-size: 22px; color: var(--gold); }
.act small { font: 600 10.5px var(--f-ui); color: var(--muted); text-align: center; }
.act.song .q-icon { color: var(--gold-hi); }
.act.flee .q-icon { color: var(--teal); }
.act:hover:not(:disabled) { border-color: rgba(227, 181, 90, 0.6); background: rgba(227, 181, 90, 0.1); transform: translateY(-2px); }
.act:disabled { opacity: .4; cursor: default; }
.act.ghost { opacity: .7; }
.result { text-align: center; padding: 6px 0 2px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.res { font-size: 46px; font-weight: 600; margin-bottom: 10px; animation: res 1s cubic-bezier(.2, .8, .2, 1); }
.res.win { color: var(--gold-hi); text-shadow: 0 0 30px rgba(255, 210, 120, 0.7); }
.res.lose { color: #ff9a8a; } .res.flee { color: var(--teal); }
@keyframes res { from { opacity: 0; transform: scale(.7); filter: blur(10px); } }
.res { position: relative; display: inline-block; }
.burst { position: absolute; left: 50%; top: 50%; pointer-events: none; }
.burst i { position: absolute; width: var(--sz); height: var(--sz); border-radius: 50%; background: #ffe3a3; box-shadow: 0 0 10px #ffcf70, 0 0 20px #e3b55a; opacity: 0; animation: spark 1.1s var(--dl) cubic-bezier(.15, .7, .3, 1) forwards; }
@keyframes spark { 0% { opacity: 1; transform: translate(0, 0) scale(1.4); } 100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(.3); } }
.bt-enter-active, .bt-leave-active { transition: opacity .45s ease; }
.bt-enter-from, .bt-leave-to { opacity: 0; }
@media (max-width: 480px) { .foe .art { width: 96px; height: 72px; } h3 { font-size: 22px; } }
</style>
