<template>
  <transition name="end">
    <div v-if="id" class="end" :style="{ '--ec': E.color }">
      <div class="rays" />
      <div class="content">
        <div class="kicker">
          <span v-if="isNew" class="new">{{ $t('ending.new') }}</span>
          {{ $t('ending.found', { a: meta.endingsFound, b: meta.endingsTotal }) }}
        </div>
        <div class="emblem"><q-icon :name="E.icon" size="46px" /></div>
        <h1 class="ttl f-display">
          <template v-for="(w, wi) in words" :key="wi"><span class="word"><span v-for="(ch, ci) in w.chars" :key="ci" class="ch" :style="{ '--i': w.start + ci }">{{ ch }}</span></span>{{ ' ' }}</template>
        </h1>
        <div class="tone">{{ L(E.tone) }}</div>
        <p class="epi f-display">{{ Q(E.epigraph) }}</p>

        <div class="stats">
          <div><b>{{ game.history.length }}</b><span>{{ $t('ending.choices') }}</span></div>
          <div><b>{{ game.rolls }}</b><span>{{ $t('ending.rolls') }}</span></div>
          <div><b>{{ game.battlesWon }}</b><span>{{ $t('ending.battles') }}</span></div>
          <div><b>{{ questsDone }}/{{ game.questList.length }}</b><span>{{ $t('ending.quests') }}</span></div>
          <div><b>{{ minutes }}</b><span>{{ $t('ending.minutes') }}</span></div>
        </div>

        <div class="all">
          <div v-for="(e, k) in ENDINGS" :key="k" class="mini" :class="{ found: !!meta.endings[k], cur: k === id }" :style="{ '--mc': e.color }" :title="meta.endings[k] ? L(e.title) : '???'">
            <q-icon :name="meta.endings[k] ? e.icon : 'question_mark'" size="16px" />
          </div>
        </div>

        <div class="achv-line">
          <q-icon name="military_tech" size="16px" /> {{ $t('ending.achv', { a: meta.achievementsFound, b: meta.achievementsTotal }) }}
        </div>

        <div class="btns">
          <button v-if="checkpoint" class="btn-epic" @click="$emit('checkpoint')">
            <q-icon name="history" size="18px" /> {{ $t('ending.checkpoint', { ch: L(checkpoint.chapter.title) }) }}
          </button>
          <button class="btn-epic" :class="{ ghost: !!checkpoint }" @click="$emit('restart')">{{ $t('ending.restart') }}</button>
        </div>
        <div class="btns second">
          <button class="btn-epic ghost" :disabled="sharing" @click="share">
            <q-icon :name="shareDone ? 'task_alt' : 'share'" size="18px" /> {{ shareDone ? $t('ending.saved') : $t('ending.share') }}
          </button>
          <button class="btn-epic ghost" @click="$emit('endings')">{{ $t('ending.all') }}</button>
          <button class="btn-epic ghost" @click="$emit('home')">{{ $t('ending.home') }}</button>
        </div>
        <p class="tip">{{ $t('ending.tip') }}</p>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { shareEndingCard } from 'src/composables/shareCard'
import { useGameStore } from 'stores/game'
import { useMetaStore } from 'stores/meta'
import { ENDINGS } from 'src/story/lore'
import { useLoc } from 'src/composables/loc'
const props = defineProps({ id: String, isNew: Boolean })
defineEmits(['restart', 'endings', 'home', 'checkpoint'])
const game = useGameStore()
const meta = useMetaStore()
const { L, Q } = useLoc()
const E = computed(() => ENDINGS[props.id] || ENDINGS.lost)
const questsDone = computed(() => game.questList.filter(q => q.st === 'done').length)
const words = computed(() => {
  let i = 0
  return L(E.value.title).split(' ').map(w => { const o = { chars: [...w], start: i }; i += w.length + 1; return o })
})
const minutes = computed(() => Math.max(1, Math.round((Date.now() - game.startedAt) / 60000)))
const { t } = useI18n()

// след смърт - продължаване от началото на главата
const checkpoint = computed(() => (props.id === 'lost' ? game.checkpointInfo() : null))

// споделяне на финала като картинка
const sharing = ref(false)
const shareDone = ref(false)
watch(() => props.id, () => { shareDone.value = false })
async function share () {
  if (sharing.value) return
  sharing.value = true
  try {
    const e = E.value
    const res = await shareEndingCard({
      title: L(e.title), tone: L(e.tone), epigraph: Q(e.epigraph), icon: e.icon, color: e.color,
      kicker: t('app.docTitle'),
      footer: (document.querySelector('link[rel="canonical"]')?.href || '').replace(/^https?:\/\//, '').replace(/\/$/, ''),
      seed: game.seed,
      stats: [
        { value: game.history.length, label: t('ending.choices') },
        { value: game.battlesWon, label: t('ending.battles') },
        { value: meta.endingsFound + '/' + meta.endingsTotal, label: t('endingsPage.title') },
        { value: minutes.value, label: t('ending.minutes') }
      ]
    }, { title: t('app.docTitle'), text: t('ending.shareText', { t: L(e.title) }) })
    if (res === 'saved' || res === 'shared') shareDone.value = true
  } finally { sharing.value = false }
}
</script>

<style lang="scss" scoped>
.end { position: fixed; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; overflow-y: auto; padding: calc(30px + var(--safe-top)) 18px calc(30px + var(--safe-bottom)); background: radial-gradient(70% 60% at 50% 40%, rgba(6, 6, 14, 0.62), rgba(2, 3, 6, 0.94)); }
.rays { position: fixed; left: 50%; top: 32%; width: 1400px; height: 1400px; margin: -700px 0 0 -700px; pointer-events: none; opacity: .22;
  background: repeating-conic-gradient(from 0deg, var(--ec) 0deg 2deg, transparent 2deg 14deg);
  mask-image: radial-gradient(circle, #000 0%, transparent 60%); -webkit-mask-image: radial-gradient(circle, #000 0%, transparent 60%);
  animation: rot 80s linear infinite; }
@keyframes rot { to { transform: rotate(360deg); } }
.content { position: relative; text-align: center; max-width: 720px; margin: auto; }
.kicker { font: 700 11px var(--f-ui); letter-spacing: .3em; text-transform: uppercase; color: var(--muted); opacity: 0; animation: up 1s .2s forwards; }
.new { display: inline-block; margin-right: 10px; padding: 3px 10px; border-radius: 10px; background: var(--ec); color: #120c06; letter-spacing: .2em; }
.emblem { width: 96px; height: 96px; margin: 22px auto 10px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--ec); border: 1px solid var(--ec); box-shadow: 0 0 60px -6px var(--ec), inset 0 0 30px -10px var(--ec); opacity: 0; animation: emb 1.6s .4s cubic-bezier(.2, .8, .2, 1) forwards; }
@keyframes emb { from { opacity: 0; transform: scale(.4) rotate(-90deg); } to { opacity: 1; transform: none; } }
.ttl { margin: 6px 0 4px; font-size: clamp(42px, 8vw, 92px); line-height: 1; font-weight: 600; color: var(--ec); text-shadow: 0 0 60px var(--ec); }
.word { display: inline-block; white-space: nowrap; }
.ch { display: inline-block; opacity: 0; animation: letter 1.4s cubic-bezier(.2, .8, .2, 1) forwards; animation-delay: calc(.9s + var(--i) * 55ms); }
@keyframes letter { from { opacity: 0; transform: translateY(30px) scale(.9); } to { opacity: 1; transform: none; } }
.tone { font: 700 12px var(--f-ui); letter-spacing: .4em; text-transform: uppercase; color: var(--ink); opacity: 0; animation: up 1s 1.8s forwards; }
.epi { font-size: 26px; font-style: italic; color: #e8e0d0; margin: 18px 0 26px; opacity: 0; animation: up 1.4s 2.2s forwards; }
.stats { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; opacity: 0; animation: up 1s 2.7s forwards; }
.stats div { min-width: 104px; padding: 10px 12px; border-radius: 14px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.07); display: flex; flex-direction: column; }
.stats b { font: 600 28px var(--f-display); color: var(--gold-hi); }
.stats span { font: 600 10.5px var(--f-ui); letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
.all { display: flex; justify-content: center; gap: 8px; margin: 22px 0; flex-wrap: wrap; opacity: 0; animation: up 1s 3s forwards; }
.mini { width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 1px dashed rgba(255, 255, 255, 0.15); color: var(--muted); }
.mini.found { border: 1px solid var(--mc); color: var(--mc); box-shadow: 0 0 14px -4px var(--mc); }
.mini.cur { animation: pulse 1.4s ease-in-out infinite; transform: scale(1.15); }
@keyframes pulse { 50% { box-shadow: 0 0 26px 2px var(--mc); } }
.btns { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; opacity: 0; animation: up 1s 3.3s forwards; }
.achv-line { display: flex; align-items: center; justify-content: center; gap: 6px; margin: -8px 0 18px; font: 600 11px var(--f-ui); letter-spacing: .14em; text-transform: uppercase; color: var(--gold-hi); opacity: 0; animation: up 1s 3.1s forwards; }
.btns.second { margin-top: 10px; animation-delay: 3.5s; }
.btns .btn-epic .q-icon { margin-right: 6px; }
.btns .btn-epic[disabled] { opacity: .6; }
.tip { font: 400 13px var(--f-body); color: var(--muted); font-style: italic; margin-top: 20px; opacity: 0; animation: up 1s 3.8s forwards; }
@keyframes up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.end-enter-active { transition: opacity 1.4s ease; }
.end-leave-active { transition: opacity .6s ease; }
.end-enter-from, .end-leave-to { opacity: 0; }
@media (max-width: 599px) { .btns .btn-epic { width: 100%; } .stats div { min-width: 80px; } }
</style>
