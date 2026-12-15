<template>
  <div class="sky-wrap" :class="{ ready }">
    <canvas ref="canvas" class="sky-canvas" />
    <div class="sky-vignette" />
    <div class="sky-grain" :style="grainStyle" />
    <div :key="veilKey" class="sky-veil" :class="{ on: veilKey > 0 }" :style="{ '--vc': veilColor, '--vd': veilMs + 'ms' }" />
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
const veilKey = ref(0)
const veilColor = ref('#fff')
const veilMs = ref(1300)
const meta = useMetaStore()
let engine = null

// Зърното се рисува веднъж в малка текстура - без SVG филтър, без смесване и без анимация,
// за да не се прекомпозира целият екран всеки кадър над WebGL.
const grainStyle = ref({})
function makeGrain () {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d'); const img = g.createImageData(128, 128)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255
    }
    g.putImageData(img, 0, 0)
    grainStyle.value = { backgroundImage: `url(${c.toDataURL('image/png')})` }
  } catch (e) {}
}
function applyFxClass (q) { document.documentElement.classList.toggle('fx-lite', q !== 'high') }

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
  makeGrain()
  applyFxClass(meta.settings.quality)
  try {
    const { SkyEngine } = await import('src/engine/SkyEngine')
    engine = new SkyEngine(canvas.value, { quality: meta.settings.quality, reducedMotion: meta.settings.reducedMotion })
    const p = takePending()
    engine.setPreset(p.name, true)
    const fr = takeFrame(); engine.setFrame(fr[0], fr[1], true)
    engine.onThunder = (i, d) => audio.thunder(i, d)
    engine.onVeil = (color, ms) => {
      veilColor.value = color; veilMs.value = ms; veilKey.value++
      audio.play('whoosh')
    }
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

watch(() => meta.settings.quality, q => { applyFxClass(q); if (engine) engine.setQuality(q) })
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
  position: absolute; inset: 0; pointer-events: none; opacity: .035; background-size: 128px 128px;
}
/* кинематографичен воал при големи скокове между световете */
.sky-veil { position: absolute; inset: 0; pointer-events: none; opacity: 0; background: radial-gradient(120% 100% at 50% 45%, var(--vc) 40%, color-mix(in srgb, var(--vc) 70%, #000) 100%); }
.sky-veil.on { animation: veil var(--vd) cubic-bezier(.45, 0, .2, 1) forwards; }
@keyframes veil { 0% { opacity: 0; transform: scale(1.15); } 36% { opacity: 1; transform: scale(1); } 52% { opacity: 1; } 100% { opacity: 0; transform: scale(.98); } }
.sky-fallback {
  position: absolute; inset: 0;
  background: radial-gradient(80% 60% at 50% 30%, #3a2c58 0%, #0b1230 55%, #05070c 100%);
}

</style>
