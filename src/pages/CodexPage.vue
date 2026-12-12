<template>
  <div class="page-wrap">
    <div class="top">
      <button class="icon-btn" :aria-label="$t('battle.back')" @click="back"><q-icon name="arrow_back" /></button>
      <div>
        <div class="kicker">{{ $t('codexPage.kicker') }}</div>
        <h1 class="f-display">{{ $t('codexPage.title') }} <small>{{ meta.codex.length }} / {{ ids.length }}</small></h1>
      </div>
    </div>
    <div class="list nice-scroll">
      <div v-for="(id, i) in ids" :key="id" class="entry glass" :class="{ found: meta.codex.includes(id) }" :style="{ '--i': i }">
        <div class="ic"><q-icon :name="meta.codex.includes(id) ? CODEX[id].icon : 'lock'" size="24px" /></div>
        <div>
          <h3 class="f-display">{{ meta.codex.includes(id) ? L(CODEX[id].title) : '· · ·' }}</h3>
          <p class="f-body">{{ meta.codex.includes(id) ? L(CODEX[id].text) : $t('codexPage.locked') }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMetaStore } from 'stores/meta'
import { CODEX } from 'src/story/lore'
import { setScene, setFrame } from 'src/composables/sky'
import { audio } from 'src/audio/AudioEngine'
import { useLoc } from 'src/composables/loc'
const { L } = useLoc()
const router = useRouter()
const meta = useMetaStore()
const ids = Object.keys(CODEX)
onMounted(() => { setFrame(0, 0); setScene('night_flight') })
function back () { audio.play('page'); router.push({ name: 'title' }) }
</script>

<style lang="scss" scoped>
.page-wrap { position: absolute; inset: 0; z-index: 5; display: flex; flex-direction: column; padding: calc(18px + var(--safe-top)) 5vw 0; }
.top { display: flex; align-items: center; gap: 18px; margin-bottom: 18px; }
.kicker { font: 700 11px var(--f-ui); letter-spacing: .3em; text-transform: uppercase; color: var(--gold); }
h1 { margin: 0; font-size: clamp(38px, 5vw, 58px); font-weight: 600; color: var(--gold-hi); line-height: 1; }
h1 small { font-size: .45em; color: var(--muted); font-family: var(--f-ui); font-weight: 600; letter-spacing: .1em; }
.list { flex: 1; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 12px; padding-bottom: calc(30px + var(--safe-bottom)); align-content: start; max-width: 1200px; }
.entry { display: flex; gap: 16px; padding: 16px 18px; border-radius: 16px; opacity: 0; animation: in .7s ease forwards; animation-delay: calc(var(--i) * 50ms); }
@keyframes in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.ic { flex: none; width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: var(--muted); border: 1px dashed rgba(255, 255, 255, 0.15); }
.found .ic { color: var(--teal); border: 1px solid rgba(95, 212, 208, 0.4); box-shadow: 0 0 20px -6px var(--teal); }
h3 { margin: 0 0 4px; font-size: 23px; font-weight: 600; color: var(--gold-hi); }
p { margin: 0; font-size: 14.5px; line-height: 1.55; color: #d6d0c4; }
.entry:not(.found) p, .entry:not(.found) h3 { color: var(--muted); }
@media (max-width: 599px) { .list { grid-template-columns: 1fr; } }
</style>
