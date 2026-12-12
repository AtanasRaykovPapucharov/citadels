<template>
  <div class="page-wrap">
    <div class="top">
      <button class="icon-btn" :aria-label="$t('battle.back')" @click="back"><q-icon name="arrow_back" /></button>
      <div>
        <div class="kicker">{{ $t('endingsPage.kicker') }}</div>
        <h1 class="f-display">{{ $t('endingsPage.title') }} <small>{{ meta.endingsFound }} / {{ meta.endingsTotal }}</small></h1>
      </div>
    </div>
    <div class="grid nice-scroll">
      <div v-for="(e, k, i) in ENDINGS" :key="k" class="card glass" :class="{ found: !!meta.endings[k] }" :style="{ '--ec': e.color, '--i': i }">
        <div class="emb"><q-icon :name="meta.endings[k] ? e.icon : 'question_mark'" size="30px" /></div>
        <div class="tone">{{ L(e.tone) }}</div>
        <h3 class="f-display">{{ meta.endings[k] ? L(e.title) : $t('endingsPage.unknown') }}</h3>
        <p v-if="meta.endings[k]" class="epi f-display">“{{ L(e.epigraph) }}”</p>
        <p v-else class="epi muted f-body">{{ $t('endingsPage.hint') }}</p>
        <div v-if="meta.endings[k]" class="cnt">{{ $t('endingsPage.reached', { n: meta.endings[k].count }, meta.endings[k].count) }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMetaStore } from 'stores/meta'
import { ENDINGS } from 'src/story/lore'
import { setScene, setFrame } from 'src/composables/sky'
import { audio } from 'src/audio/AudioEngine'
import { useLoc } from 'src/composables/loc'
const { L } = useLoc()
const router = useRouter()
const meta = useMetaStore()
onMounted(() => { setFrame(0, 0); setScene('garden_night') })
function back () { audio.play('page'); router.push({ name: 'title' }) }
</script>

<style lang="scss" scoped>
.page-wrap { position: absolute; inset: 0; z-index: 5; display: flex; flex-direction: column; padding: calc(18px + var(--safe-top)) 5vw 0; }
.top { display: flex; align-items: center; gap: 18px; margin-bottom: 18px; }
.kicker { font: 700 11px var(--f-ui); letter-spacing: .3em; text-transform: uppercase; color: var(--gold); }
h1 { margin: 0; font-size: clamp(38px, 5vw, 58px); font-weight: 600; color: var(--gold-hi); line-height: 1; }
h1 small { font-size: .45em; color: var(--muted); font-family: var(--f-ui); font-weight: 600; letter-spacing: .1em; }
.grid { flex: 1; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 14px; padding-bottom: calc(30px + var(--safe-bottom)); align-content: start; }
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
