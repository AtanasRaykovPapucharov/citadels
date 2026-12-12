<template>
  <q-dialog :model-value="modelValue" position="bottom" @update:model-value="$emit('update:modelValue', $event)">
    <div class="sheet glass">
      <div class="grab" />
      <h3 class="f-display">{{ $t('inv.title') }}</h3>
      <div v-if="!game.items.length && !game.echoes" class="empty f-body">{{ $t('inv.empty') }}</div>
      <div class="grid">
        <div v-if="game.echoes" class="item echo">
          <div class="ic"><q-icon name="diamond" size="26px" /></div>
          <div>
            <div class="n f-display">{{ $t('inv.echoes', { n: game.echoes }) }}</div>
            <div class="d">{{ $t('inv.echoDesc') }}</div>
          </div>
        </div>
        <div v-for="id in game.items" :key="id" class="item">
          <div class="ic"><q-icon :name="ITEMS[id].icon" size="26px" /></div>
          <div>
            <div class="n f-display">{{ L(ITEMS[id].name) }}</div>
            <div class="d">{{ L(ITEMS[id].desc) }}</div>
            <div v-if="id === 'compass'" class="d extra">{{ $t('inv.compassLeft', { n: game.compassLeft }) }}</div>
          </div>
        </div>
      </div>
    </div>
  </q-dialog>
</template>

<script setup>
import { useGameStore } from 'stores/game'
import { ITEMS } from 'src/story/lore'
import { useLoc } from 'src/composables/loc'
defineProps({ modelValue: Boolean })
defineEmits(['update:modelValue'])
const game = useGameStore()
const { L } = useLoc()
</script>

<style lang="scss" scoped>
.sheet { width: min(640px, 100vw); max-height: 80dvh; overflow: auto; border-radius: 22px 22px 0 0; padding: 12px 22px calc(26px + var(--safe-bottom)); }
.grab { width: 42px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.2); margin: 0 auto 8px; }
h3 { margin: 4px 0 16px; font-size: 32px; color: var(--gold-hi); text-align: center; font-weight: 600; }
.empty { text-align: center; color: var(--muted); font-style: italic; padding: 20px; }
.grid { display: grid; gap: 12px; }
.item { display: flex; gap: 14px; align-items: flex-start; padding: 12px; border-radius: 14px; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.06); }
.ic { flex: none; width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: var(--gold-hi); background: radial-gradient(circle at 50% 30%, rgba(227, 181, 90, 0.25), rgba(227, 181, 90, 0.03)); border: 1px solid rgba(227, 181, 90, 0.3); }
.echo .ic { color: #ffd1f0; border-color: rgba(255, 180, 230, 0.4); background: radial-gradient(circle at 50% 30%, rgba(255, 180, 230, 0.25), transparent); }
.n { font-size: 21px; font-weight: 600; color: var(--ink); }
.d { font: 400 14px/1.5 var(--f-body); color: var(--muted); }
.extra { color: var(--teal); margin-top: 4px; }
</style>
