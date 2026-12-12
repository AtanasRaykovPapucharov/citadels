<template>
  <q-dialog :model-value="modelValue" position="bottom" @update:model-value="$emit('update:modelValue', $event)">
    <div class="sheet glass">
      <div class="grab" />
      <h3 class="f-display">Торбата</h3>
      <div v-if="!game.items.length" class="empty f-body">Празно е. Само прах и надежда.</div>
      <div class="grid">
        <div v-for="id in game.items" :key="id" class="item">
          <div class="ic"><q-icon :name="ITEMS[id].icon" size="26px" /></div>
          <div>
            <div class="n f-display">{{ ITEMS[id].name }}</div>
            <div class="d">{{ ITEMS[id].desc }}</div>
            <div v-if="id === 'compass'" class="d extra">Можеш да го попиташ още {{ game.compassLeft }} пъти.</div>
          </div>
        </div>
      </div>
    </div>
  </q-dialog>
</template>

<script setup>
import { useGameStore } from 'stores/game'
import { ITEMS } from 'src/story/lore'
defineProps({ modelValue: Boolean })
defineEmits(['update:modelValue'])
const game = useGameStore()
</script>

<style lang="scss" scoped>
.sheet { width: min(640px, 100vw); max-height: 80dvh; overflow: auto; border-radius: 22px 22px 0 0; padding: 12px 22px calc(26px + var(--safe-bottom)); }
.grab { width: 42px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.2); margin: 0 auto 8px; }
h3 { margin: 4px 0 16px; font-size: 32px; color: var(--gold-hi); text-align: center; font-weight: 600; }
.empty { text-align: center; color: var(--muted); font-style: italic; padding: 20px; }
.grid { display: grid; gap: 12px; }
.item { display: flex; gap: 14px; align-items: flex-start; padding: 12px; border-radius: 14px; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.06); }
.ic { flex: none; width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: var(--gold-hi); background: radial-gradient(circle at 50% 30%, rgba(227, 181, 90, 0.25), rgba(227, 181, 90, 0.03)); border: 1px solid rgba(227, 181, 90, 0.3); }
.n { font-size: 21px; font-weight: 600; color: var(--ink); }
.d { font: 400 14px/1.5 var(--f-body); color: var(--muted); }
.extra { color: var(--teal); margin-top: 4px; }
</style>
