<template>
  <div class="art-plate" :class="{ reduced }">
    <svg :key="artKey" class="art-svg" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id="artGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g v-html="markup" />
    </svg>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { renderArt } from './art/arts'

const props = defineProps({ name: { type: String, default: 'citadel' }, seed: { type: Number, default: 7 }, reduced: Boolean })
const artKey = computed(() => props.name + ':' + props.seed)
const markup = computed(() => renderArt(props.name, props.seed))
</script>

<style lang="scss" scoped>
.art-plate { width: 100%; height: 100%; }
</style>
