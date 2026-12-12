<template>
  <transition name="chapter">
    <div v-if="chapter" class="chapter" @click="$emit('done')">
      <div class="inner">
        <div class="line" />
        <div class="num">{{ L(chapter.num) }}</div>
        <h1 class="ttl f-display">
          <template v-for="(w, wi) in words" :key="wi"><span class="word"><span v-for="(ch, ci) in w.chars" :key="ci" class="ch" :style="{ '--i': w.start + ci }">{{ ch }}</span></span>{{ ' ' }}</template>
        </h1>
        <div class="line" />
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed } from 'vue'
import { useLoc } from 'src/composables/loc'
const props = defineProps({ chapter: Object })
const { L } = useLoc()
defineEmits(['done'])
const words = computed(() => {
  if (!props.chapter) return []
  let i = 0
  return L(props.chapter.title).split(' ').map(w => { const o = { chars: [...w], start: i }; i += w.length + 1; return o })
})
</script>

<style lang="scss" scoped>
.chapter {
  position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; cursor: pointer;
  background: radial-gradient(70% 60% at 50% 50%, rgba(5, 7, 12, 0.55), rgba(2, 3, 6, 0.92));
}
.inner { text-align: center; padding: 0 24px; }
.num { font: 700 13px var(--f-ui); letter-spacing: .5em; text-transform: uppercase; color: var(--gold); margin: 22px 0 6px; opacity: 0; animation: fade-in 1.2s .2s ease forwards; padding-left: .5em; }
.ttl { margin: 0 0 22px; font-weight: 600; font-size: clamp(38px, 7vw, 86px); line-height: 1.05; color: var(--gold-hi); text-shadow: 0 0 50px rgba(227, 181, 90, 0.45); }
.word { display: inline-block; white-space: nowrap; }
.ch { display: inline-block; opacity: 0; animation: letter 1.4s cubic-bezier(.2, .8, .2, 1) forwards; animation-delay: calc(.35s + var(--i) * 45ms); }
.line { height: 1px; width: min(420px, 70vw); margin: 0 auto; background: linear-gradient(90deg, transparent, var(--gold), transparent); transform: scaleX(0); animation: line 1.6s .1s cubic-bezier(.2, .8, .2, 1) forwards; }
@keyframes letter { from { opacity: 0; transform: translateY(26px) scale(.9); filter: blur(10px); letter-spacing: .3em; } to { opacity: 1; transform: none; filter: none; } }
@keyframes line { to { transform: scaleX(1); } }
@keyframes fade-in { to { opacity: 1; } }
.chapter-enter-active { transition: opacity .6s ease; }
.chapter-leave-active { transition: opacity 1.1s ease, filter 1.1s ease; }
.chapter-enter-from, .chapter-leave-to { opacity: 0; }
.chapter-leave-to { filter: blur(12px); }
</style>
