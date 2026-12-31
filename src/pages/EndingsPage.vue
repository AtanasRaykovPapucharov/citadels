<template>
  <div class="page-wrap">
    <div class="top">
      <button class="icon-btn" :aria-label="$t('battle.back')" @click="back"><q-icon name="arrow_back" /></button>
      <div>
        <div class="kicker">{{ $t('endingsPage.kicker') }}</div>
        <h1 class="f-display">{{ $t('endingsPage.title') }} <small>{{ meta.endingsFound }} / {{ meta.endingsTotal }}</small></h1>
      </div>
    </div>
    <div class="scroll nice-scroll">
    <div class="journeys">
      <div v-for="k in statKeys" :key="k" class="st"><b>{{ statVal(k) }}</b><span>{{ $t('endingsPage.stats.' + k) }}</span></div>
    </div>
    <div class="grid">
      <div v-for="(e, k, i) in ENDINGS" :key="k" class="card glass" :class="{ found: !!meta.endings[k] }" :style="{ '--ec': e.color, '--i': i }">
        <div class="emb"><q-icon :name="meta.endings[k] ? e.icon : 'question_mark'" size="30px" /></div>
        <div class="tone">{{ L(e.tone) }}</div>
        <h3 class="f-display">{{ meta.endings[k] ? L(e.title) : $t('endingsPage.unknown') }}</h3>
        <p v-if="meta.endings[k]" class="epi f-display">{{ Q(e.epigraph) }}</p>
        <p v-else class="epi muted f-body"><q-icon name="lightbulb" size="14px" /> {{ ENDING_HINTS[k] ? L(ENDING_HINTS[k]) : $t('endingsPage.hint') }}</p>
        <div v-if="meta.endings[k]" class="cnt">{{ $t('endingsPage.reached', { n: meta.endings[k].count }, meta.endings[k].count) }}</div>
      </div>
    </div>

    <h2 class="f-display sec">{{ $t('endingsPage.achievements') }} <small>{{ meta.achievementsFound }} / {{ meta.achievementsTotal }}</small></h2>
    <div class="agrid">
      <div v-for="(a, k, i) in ACHIEVEMENTS" :key="k" class="ach" :class="{ on: !!meta.achievements[k] }" :style="{ '--i': i }">
        <div class="aic"><q-icon :name="meta.achievements[k] ? a.icon : 'lock'" size="22px" /></div>
        <div class="atx">
          <div class="an">{{ L(a.title) }}</div>
          <div class="ad">{{ L(a.desc) }}</div>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMetaStore } from 'stores/meta'
import { ENDINGS, ENDING_HINTS } from 'src/story/lore'
import { ACHIEVEMENTS } from 'src/story/achievements'
import { setScene, setFrame } from 'src/composables/sky'
import { audio } from 'src/audio/AudioEngine'
import { useLoc } from 'src/composables/loc'
const { L, Q } = useLoc()
const router = useRouter()
const meta = useMetaStore()
const statKeys = ['plays', 'choices', 'battles', 'rolls', 'puzzles', 'deaths']
const statVal = (k) => (k === 'plays' ? meta.plays : meta.stats[k] || 0)
onMounted(() => { setFrame(0, 0); setScene('garden_night') })
function back () { audio.play('page'); router.push({ name: 'title' }) }
</script>

<style lang="scss" scoped>
.page-wrap { position: absolute; inset: 0; z-index: 5; display: flex; flex-direction: column; padding: calc(18px + var(--safe-top)) 5vw 0; }
.top { display: flex; align-items: center; gap: 18px; margin-bottom: 18px; }
.kicker { font: 700 11px var(--f-ui); letter-spacing: .3em; text-transform: uppercase; color: var(--gold); }
h1 { margin: 0; font-size: clamp(38px, 5vw, 58px); font-weight: 600; color: var(--gold-hi); line-height: 1; }
h1 small { font-size: .45em; color: var(--muted); font-family: var(--f-ui); font-weight: 600; letter-spacing: .1em; }
.scroll { flex: 1; overflow-y: auto; padding-bottom: calc(30px + var(--safe-bottom)); margin-right: -6px; padding-right: 6px; }
.journeys { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
.st { flex: 1 1 90px; padding: 10px 12px; border-radius: 14px; background: rgba(10, 12, 22, 0.82); border: 1px solid rgba(255, 255, 255, 0.07); display: flex; flex-direction: column; }
.st b { font: 600 26px/1 var(--f-display); color: var(--gold-hi); }
.st span { margin-top: 4px; font: 600 10px var(--f-ui); letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 14px; align-content: start; }
.sec { margin: 30px 0 12px; font-size: 32px; font-weight: 600; color: var(--gold-hi); }
.sec small { font: 600 13px var(--f-ui); color: var(--muted); letter-spacing: .1em; }
.agrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; }
.ach { display: flex; gap: 12px; align-items: center; padding: 12px 14px; border-radius: 14px; background: rgba(10, 12, 22, 0.86); border: 1px solid rgba(255, 255, 255, 0.07); opacity: 0; animation: card-in .7s cubic-bezier(.2, .8, .2, 1) forwards; animation-delay: calc(400ms + var(--i) * 40ms); }
.aic { flex: none; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--muted); border: 1px dashed rgba(255, 255, 255, 0.16); }
.ach.on { border-color: rgba(227, 181, 90, 0.4); background: linear-gradient(120deg, rgba(58, 44, 18, 0.92), rgba(10, 12, 22, 0.9)); }
.ach.on .aic { color: #1a1206; border: none; background: radial-gradient(circle at 35% 30%, #fff2c8, #e3b55a 60%, #9a6a1c); box-shadow: 0 0 22px -6px rgba(255, 210, 120, 0.8); }
.an { font: 600 19px/1.15 var(--f-display); color: var(--ink); }
.ach:not(.on) .an { color: #b8b0a2; }
.ad { margin-top: 2px; font: 400 12.5px/1.35 var(--f-ui); color: var(--muted); }
.card { border-radius: 18px; padding: 20px 18px; text-align: center; opacity: 0; animation: card-in .8s cubic-bezier(.2, .8, .2, 1) forwards; animation-delay: calc(var(--i) * 80ms); }
.card.found { border-color: color-mix(in srgb, var(--ec) 40%, transparent); box-shadow: 0 20px 60px -30px var(--ec); }
@keyframes card-in { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
.emb { width: 64px; height: 64px; margin: 0 auto 10px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 1px dashed rgba(255, 255, 255, 0.18); color: var(--muted); }
.found .emb { border: 1px solid var(--ec); color: var(--ec); box-shadow: 0 0 30px -6px var(--ec); }
.tone { font: 700 10px var(--f-ui); letter-spacing: .3em; text-transform: uppercase; color: var(--muted); }
h3 { margin: 6px 0; font-size: 26px; font-weight: 600; color: var(--ink); }
.found h3 { color: var(--ec); }
.epi { font-size: 18px; font-style: italic; color: #d8d0c0; margin: 0; }
.epi.muted { font-size: 14px; color: var(--muted); }
.cnt { margin-top: 10px; font: 600 11px var(--f-ui); color: var(--muted); letter-spacing: .08em; }
</style>
