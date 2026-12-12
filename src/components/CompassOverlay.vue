<template>
  <transition name="cmp">
    <div v-if="data" class="cmp" @click="$emit('close')">
      <div class="dial" :class="{ lie: data.lie }">
        <svg viewBox="0 0 200 200" class="rose">
          <defs>
            <radialGradient id="cg" cx="50%" cy="45%"><stop offset="0" stop-color="#2a2238" /><stop offset="1" stop-color="#0a0812" /></radialGradient>
            <filter id="cglow"><feGaussianBlur stdDeviation="2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          <circle cx="100" cy="100" r="96" fill="url(#cg)" stroke="#e3b55a" stroke-width="1.5" />
          <circle cx="100" cy="100" r="86" fill="none" stroke="#e3b55a" stroke-opacity=".4" />
          <g stroke="#e3b55a" stroke-opacity=".6">
            <line v-for="i in 48" :key="i" x1="100" y1="16" x2="100" :y2="i % 4 === 0 ? 28 : 22" :transform="`rotate(${i * 7.5} 100 100)`" />
          </g>
          <g class="needle" filter="url(#cglow)">
            <path d="M100 22 L108 100 L100 178 L92 100 Z" fill="#5fd4d0" fill-opacity=".25" stroke="#5fd4d0" />
            <path d="M100 22 L108 100 L92 100 Z" fill="#5fd4d0" />
          </g>
          <circle cx="100" cy="100" r="6" fill="#e3b55a" />
        </svg>
      </div>
      <p class="txt f-body">{{ data.text }}</p>
      <p v-if="data.whisper" class="whisper f-display">{{ data.whisper }}</p>
      <p class="cost">Компасът те свързва с мъглата · Сянка +1 · остават {{ left }}</p>
    </div>
  </transition>
</template>

<script setup>
defineProps({ data: Object, left: Number })
defineEmits(['close'])
</script>

<style lang="scss" scoped>
.cmp { position: fixed; inset: 0; z-index: 65; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; text-align: center; cursor: pointer; background: radial-gradient(60% 50% at 50% 40%, rgba(14, 30, 38, 0.82), rgba(2, 3, 6, 0.95)); }
.dial { width: min(240px, 60vw); aspect-ratio: 1; filter: drop-shadow(0 0 40px rgba(95, 212, 208, 0.35)); animation: dial-in 1.2s cubic-bezier(.2, .8, .2, 1); }
.rose { width: 100%; height: 100%; }
.needle { transform-origin: 100px 100px; animation: spin 2.6s cubic-bezier(.2, .9, .2, 1) forwards; }
.lie .needle { animation: spin-lie 2.6s cubic-bezier(.2, .9, .2, 1) forwards, jitter .12s 2.6s linear infinite; }
@keyframes spin { 0% { transform: rotate(0); } 60% { transform: rotate(1040deg); } 75% { transform: rotate(1060deg); } 100% { transform: rotate(1080deg); } }
@keyframes spin-lie { 0% { transform: rotate(0); } 100% { transform: rotate(-830deg); } }
@keyframes jitter { 50% { transform: rotate(-826deg); } }
@keyframes dial-in { from { opacity: 0; transform: scale(.6) rotate(-30deg); } }
.txt { max-width: 520px; margin: 26px 0 0; font-size: 19px; line-height: 1.6; font-style: italic; color: #dff7f4; opacity: 0; animation: up 1s 1.6s ease forwards; }
.whisper { margin: 14px 0 0; font-size: 22px; color: var(--violet); text-shadow: 0 0 20px rgba(185, 140, 255, 0.7); opacity: 0; animation: up 1.4s 2.4s ease forwards; }
.cost { margin-top: 18px; font: 600 11px var(--f-ui); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); opacity: 0; animation: up 1s 2.2s ease forwards; }
@keyframes up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
.cmp-enter-active, .cmp-leave-active { transition: opacity .5s ease; }
.cmp-enter-from, .cmp-leave-to { opacity: 0; }
</style>
