<template>
  <q-dialog :model-value="modelValue" position="bottom" @update:model-value="$emit('update:modelValue', $event)">
    <div class="sheet glass">
      <div class="grab" />
      <div class="tabs">
        <button :class="{ on: tab === 'path' }" @click="tab = 'path'">Пътят ти</button>
        <button :class="{ on: tab === 'codex' }" @click="tab = 'codex'">Кодекс · {{ meta.codex.length }}/{{ total }}</button>
      </div>
      <div v-if="tab === 'path'" class="path">
        <div v-if="!game.history.length" class="empty f-body">Историята едва започва.</div>
        <div v-for="(h, i) in game.history" :key="i" class="step">
          <div class="dot" :class="h.check ? (h.check.success ? 'ok' : 'bad') : ''" />
          <div>
            <div class="t f-display">{{ h.title }}</div>
            <div class="c f-body">{{ h.choice }}</div>
            <div v-if="h.check" class="r">зар {{ h.check.roll }} → {{ h.check.total }} / {{ h.check.dc }} · {{ h.check.success ? 'успех' : 'провал' }}</div>
          </div>
        </div>
      </div>
      <div v-else class="codex">
        <div v-for="id in meta.codex" :key="id" class="entry">
          <q-icon :name="CODEX[id].icon" size="22px" class="ci" />
          <div>
            <div class="t f-display">{{ CODEX[id].title }}</div>
            <div class="c f-body">{{ CODEX[id].text }}</div>
          </div>
        </div>
      </div>
    </div>
  </q-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { useGameStore } from 'stores/game'
import { useMetaStore } from 'stores/meta'
import { CODEX } from 'src/story/lore'
defineProps({ modelValue: Boolean })
defineEmits(['update:modelValue'])
const game = useGameStore()
const meta = useMetaStore()
const tab = ref('path')
const total = Object.keys(CODEX).length
</script>

<style lang="scss" scoped>
.sheet { width: min(680px, 100vw); height: min(78dvh, 720px); overflow: auto; border-radius: 22px 22px 0 0; padding: 12px 22px calc(26px + var(--safe-bottom)); }
.grab { width: 42px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.2); margin: 0 auto 12px; }
.tabs { display: flex; gap: 6px; justify-content: center; margin-bottom: 18px; }
.tabs button { font: 700 12px var(--f-ui); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); background: transparent; border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 20px; padding: 8px 16px; cursor: pointer; }
.tabs button.on { color: #1a1208; background: var(--gold); border-color: var(--gold); }
.empty { text-align: center; color: var(--muted); font-style: italic; }
.step { display: flex; gap: 14px; padding: 0 0 16px 4px; position: relative; }
.step::before { content: ''; position: absolute; left: 9px; top: 14px; bottom: 0; width: 1px; background: rgba(227, 181, 90, 0.2); }
.dot { flex: none; width: 11px; height: 11px; border-radius: 50%; margin-top: 7px; background: var(--gold); box-shadow: 0 0 10px var(--gold); }
.dot.ok { background: #9dffcb; box-shadow: 0 0 10px #9dffcb; }
.dot.bad { background: #ff8a7a; box-shadow: 0 0 10px #ff8a7a; }
.t { font-size: 20px; font-weight: 600; color: var(--gold-hi); }
.c { font-size: 14.5px; line-height: 1.5; color: #d8d2c6; }
.r { font: 600 11px var(--f-ui); color: var(--muted); margin-top: 2px; letter-spacing: .05em; }
.entry { display: flex; gap: 14px; padding: 12px; margin-bottom: 10px; border-radius: 14px; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.06); }
.ci { color: var(--teal); margin-top: 3px; }
</style>
