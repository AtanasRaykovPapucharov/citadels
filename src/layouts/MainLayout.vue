<template>
  <div class="app-root" :class="{ reduced: meta.settings.reducedMotion }" :style="{ '--text-scale': meta.settings.textScale || 1 }">
    <SkyCanvas />
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>

<script setup>
import SkyCanvas from 'components/SkyCanvas.vue'
import { useMetaStore } from 'stores/meta'
const meta = useMetaStore()
</script>

<style lang="scss">
.app-root { position: fixed; inset: 0; overflow: hidden; }
</style>
