<template>
  <div class="sky-wrap" :class="{ ready }">
    <canvas ref="canvas" class="sky-canvas" />
    <div class="sky-vignette" />
    <div class="sky-grain" />
    <div v-if="failed" class="sky-fallback" />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { skyRef, takePending, takeFrame } from 'src/composables/sky'
import { useMetaStore } from 'stores/meta'
import { audio } from 'src/audio/AudioEngine'

const canvas = ref(null)
const ready = ref(false)
const failed = ref(false)
const meta = useMetaStore()
let engine = null

function onPointer (e) {
  if (!engine) return
  const x = (e.clientX / window.innerWidth) * 2 - 1
  const y = -((e.clientY / window.innerHeight) * 2 - 1)
  engine.setPointer(x, y)
}
function onTilt (e) {
  if (!engine || e.gamma == null) return
  engine.setPointer(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 45) / 40)))
}

onMounted(async () => {
  try {
    const { SkyEngine } = await import('src/engine/SkyEngine')
    engine = new SkyEngine(canvas.value, { quality: meta.settings.quality, reducedMotion: meta.settings.reducedMotion })
    const p = takePending()
    engine.setPreset(p.name, true)
    const fr = takeFrame(); engine.setFrame(fr[0], fr[1], true)
    engine.onThunder = (i, d) => audio.thunder(i, d)
    engine.onQualityDrop = (q) => { meta.settings.quality = q; meta.persist() }
    engine.start()
    skyRef.value = engine
    requestAnimationFrame(() => { ready.value = true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('deviceorientation', onTilt, { passive: true })
    if (import.meta.env.DEV || location.search.includes('debug')) window.__sky = engine
  } catch (e) {
    console.error('WebGL не е наличен', e)
    failed.value = true
    ready.value = true
  }
})

watch(() => meta.settings.quality, q => engine && engine.setQuality(q))
watch(() => meta.settings.reducedMotion, v => { if (engine) engine.reducedMotion = v })

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onPointer)
  window.removeEventListener('deviceorientation', onTilt)
  if (engine) engine.dispose()
  skyRef.value = null
})
</script>

<style lang="scss" scoped>
.sky-wrap { position: fixed; inset: 0; z-index: 0; opacity: 0; transition: opacity 2.5s ease; background: #05070c; }
.sky-wrap.ready { opacity: 1; }
.sky-canvas { width: 100%; height: 100%; display: block; }
.sky-vignette {
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(2, 3, 8, 0.75) 100%);
}
.sky-grain {
  position: absolute; inset: -50%; pointer-events: none; opacity: .07; mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
  animation: grain 1.2s steps(6) infinite;
}
.sky-fallback {
  position: absolute; inset: 0;
  background: radial-gradient(80% 60% at 50% 30%, #3a2c58 0%, #0b1230 55%, #05070c 100%);
}
@keyframes grain {
  0% { transform: translate(0, 0); } 20% { transform: translate(-3%, 2%); } 40% { transform: translate(2%, -3%); }
  60% { transform: translate(-2%, -1%); } 80% { transform: translate(3%, 3%); } 100% { transform: translate(0, 0); }
}
</style>
