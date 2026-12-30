<template>
  <div class="title-page">
    <!-- Портал: първото докосване събужда вятъра (и звука) -->
    <transition name="gate">
      <div v-if="!awake" class="gate" @click="wake">
        <div class="gate-ring"><span /></div>
        <div class="gate-txt f-display">{{ $t('gate.wake') }}</div>
        <div class="gate-sub">{{ $t('gate.sub') }}</div>
      </div>
    </transition>

    <!-- обратно към Game Book Hub -->
    <gbh-hub-link v-if="awake" floating corner="tl" class="hub-link"></gbh-hub-link>
    <div v-if="awake" class="lang">
      <button :class="{ on: meta.settings.locale === 'bg' }" @click="setLang('bg')">BG</button>
      <button :class="{ on: meta.settings.locale === 'en' }" @click="setLang('en')">EN</button>
    </div>

    <div v-if="awake" :key="meta.settings.locale" class="hero">
      <div class="kicker">{{ $t('app.kicker') }}</div>
      <h1 class="logo f-display" :aria-label="$t('app.title1') + ' ' + $t('app.title2')">
        <span class="l1"><span v-for="(c, i) in [...$t('app.title1')]" :key="i" class="ch" :style="{ '--i': i }">{{ c }}</span></span>
        <span class="l2"><span v-for="(c, i) in [...$t('app.title2')]" :key="i" class="ch" :style="{ '--i': i + 8 }">{{ c === ' ' ? nbsp : c }}</span></span>
      </h1>
      <p class="tag f-body" v-html="$t('app.tagline')" />

      <div class="menu">
        <button class="btn-epic" @click="start(false)">{{ hasSave ? $t('menu.newStory') : $t('menu.start') }}</button>
        <button v-if="hasSave" class="btn-epic ghost" @click="start(true)">{{ $t('menu.cont') }}</button>
        <div class="sub">
          <button class="link" @click="go('endings')"><q-icon name="auto_awesome" /> {{ $t('menu.endings') }} · {{ meta.endingsFound }}/{{ meta.endingsTotal }}</button>
          <button class="link" @click="go('codex')"><q-icon name="menu_book" /> {{ $t('menu.codex') }}</button>
          <button class="link" @click="settings = true"><q-icon name="tune" /> {{ $t('menu.settings') }}</button>
        </div>
      </div>
    </div>

    <footer v-if="awake" class="foot">
      {{ $t('app.footer') }}
    </footer>

    <SettingsDialog v-model="settings" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { SAVE_KEY } from 'stores/game'
import { useMetaStore } from 'stores/meta'
import { useGameStore } from 'stores/game'
import { setScene, skyPulse, setFrame } from 'src/composables/sky'
import { audio } from 'src/audio/AudioEngine'
import SettingsDialog from 'components/SettingsDialog.vue'

const router = useRouter()
const $q = useQuasar()
const { t } = useI18n()
const meta = useMetaStore()
const game = useGameStore()
const settings = ref(false)
const hasSave = ref(false)
const nbsp = '\u00a0'
const awake = ref(!!window.__citadelsAwake)

onMounted(() => {
  setScene('title')
  setFrame(window.innerWidth >= 768 ? -0.16 : 0, window.innerWidth >= 768 ? 0 : 0.2)
  try { hasSave.value = !!localStorage.getItem(SAVE_KEY) } catch (e) { hasSave.value = false }
})

function wake () {
  audio.unlock()
  window.__citadelsAwake = true
  awake.value = true
  setTimeout(() => { audio.play('gong'); skyPulse(1.5) }, 120)
}

function setLang (l) { meta.settings.locale = l; audio.play('tap') }
function go (name) { audio.play('page'); router.push({ name }) }

function start (cont) {
  audio.play('choice')
  if (!cont && hasSave.value) {
    $q.dialog({
      title: t('confirmNew.title'),
      message: t('confirmNew.msg'),
      cancel: { label: t('confirmNew.no'), flat: true, color: 'grey-5' },
      ok: { label: t('confirmNew.yes'), color: 'primary', flat: true },
      dark: true
    }).onOk(() => begin(false))
    return
  }
  begin(cont)
}
function begin (cont) {
  if (cont && game.load()) router.push({ name: 'play' })
  else { game.newGame(); router.push({ name: 'play' }) }
}
</script>

<style lang="scss" scoped>
.title-page { position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; padding: 0 7vw; }
.title-page::before { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, rgba(3, 4, 10, 0.72) 0%, rgba(3, 4, 10, 0.35) 40%, transparent 65%); }
.hero, .foot { position: relative; }
.gate { position: absolute; inset: 0; z-index: 30; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; background: radial-gradient(60% 50% at 50% 50%, rgba(5, 7, 12, 0.2), rgba(2, 3, 6, 0.85)); }
.gate-ring { width: 86px; height: 86px; border-radius: 50%; border: 1px solid rgba(227, 181, 90, 0.6); position: relative; animation: breathe 3s ease-in-out infinite; }
.gate-ring span { position: absolute; inset: 30px; border-radius: 50%; background: var(--gold); box-shadow: 0 0 30px var(--gold); }
.gate-ring::after { content: ''; position: absolute; inset: -1px; border-radius: 50%; border: 1px solid var(--gold); animation: ripple 3s ease-out infinite; }
@keyframes breathe { 50% { transform: scale(1.06); } }
@keyframes ripple { from { transform: scale(1); opacity: .8; } to { transform: scale(2.6); opacity: 0; } }
.gate-txt { margin-top: 28px; font-size: clamp(24px, 4vw, 34px); color: var(--gold-hi); letter-spacing: .04em; text-align: center; padding: 0 20px; }
.gate-sub { margin-top: 8px; font: 600 11px var(--f-ui); letter-spacing: .3em; text-transform: uppercase; color: var(--muted); }
.gate-leave-active { transition: opacity 1.6s ease, filter 1.6s ease; }
.gate-leave-to { opacity: 0; filter: blur(14px); }

.hero { max-width: 720px; }
.lang { position: absolute; z-index: 10; top: calc(16px + var(--safe-top)); right: 18px; display: flex; gap: 2px; padding: 3px; border-radius: 20px; background: rgba(8, 10, 18, 0.72); border: 1px solid rgba(255, 255, 255, 0.1); opacity: 0; animation: up 1s 2.6s forwards; }
.lang button { font: 700 12px var(--f-ui); letter-spacing: .1em; padding: 7px 12px; border-radius: 16px; border: 0; background: transparent; color: var(--muted); cursor: pointer; }
.lang button.on { background: var(--gold); color: #1a1208; }
.kicker { font: 700 12px var(--f-ui); letter-spacing: .5em; text-transform: uppercase; color: var(--gold); opacity: 0; animation: up 1.2s .2s forwards; }
.logo { margin: 10px 0 18px; font-weight: 600; line-height: .9; display: flex; flex-direction: column; }
.l1 { font-size: clamp(64px, 11vw, 150px); letter-spacing: .02em; }
.l2 { font-size: clamp(36px, 5.6vw, 76px); letter-spacing: .12em; padding-left: .2em; font-style: italic; font-weight: 500; }
.ch {
  display: inline-block; opacity: 0;
  background: linear-gradient(100deg, #b8862e 0%, #ffe3a3 35%, #fff6dc 50%, #ffe3a3 65%, #b8862e 100%);
  background-size: 300% 100%; -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 0 26px rgba(227, 181, 90, 0.35));
  animation: letter 1.6s cubic-bezier(.2, .8, .2, 1) forwards, shimmer 7s ease-in-out infinite;
  animation-delay: calc(.4s + var(--i) * 70ms), calc(3s + var(--i) * 60ms);
}
@keyframes letter { from { opacity: 0; transform: translateY(40px) rotateX(70deg); filter: blur(14px); } to { opacity: 1; transform: none; filter: drop-shadow(0 0 26px rgba(227, 181, 90, 0.35)); } }
@keyframes shimmer { 0%, 100% { background-position: 100% 0; } 50% { background-position: 0% 0; } }
.tag { font-size: clamp(16px, 1.5vw, 19px); line-height: 1.65; color: #ddd6c8; max-width: 540px; opacity: 0; animation: up 1.4s 1.8s forwards; text-shadow: 0 2px 20px rgba(0, 0, 0, 0.8); }
.menu { margin-top: 32px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; opacity: 0; animation: up 1.2s 2.3s forwards; }
.sub { width: 100%; display: flex; gap: 22px; margin-top: 14px; flex-wrap: wrap; }
.link { background: none; border: 0; padding: 4px 0; cursor: pointer; font: 600 13px var(--f-ui); letter-spacing: .12em; text-transform: uppercase; color: var(--muted); display: inline-flex; align-items: center; gap: 6px; transition: color .25s; }
.link:hover { color: var(--gold-hi); }
.foot { position: absolute; bottom: calc(14px + var(--safe-bottom)); left: 7vw; right: 7vw; font: 400 11.5px var(--f-ui); color: rgba(200, 195, 210, 0.45); letter-spacing: .04em; opacity: 0; animation: up 1s 3s forwards; }
@keyframes up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }

@media (max-width: 767px) {
  .title-page::before { background: linear-gradient(0deg, rgba(3, 4, 10, 0.85) 0%, rgba(3, 4, 10, 0.5) 45%, transparent 70%); }
  .title-page { align-items: flex-end; padding: 0 22px calc(64px + var(--safe-bottom)); }
  .hero { text-align: center; width: 100%; }
  .menu { justify-content: center; }
  .menu .btn-epic { width: 100%; }
  .sub { justify-content: center; gap: 16px; }
  .foot { text-align: center; }
  .tag { margin: 0 auto; }
}
</style>
