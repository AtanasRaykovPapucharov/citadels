<template>
  <q-dialog :model-value="modelValue" position="bottom" @update:model-value="$emit('update:modelValue', $event)" @before-show="tabL = tab">
    <div class="sheet glass">
      <div class="grab" />
      <div class="tabs">
        <button :class="{ on: tabL === 'path' }" @click="tabL = 'path'">{{ $t('journal.path') }}</button>
        <button :class="{ on: tabL === 'quests' }" @click="tabL = 'quests'">{{ $t('journal.quests') }} · {{ doneCount }}/{{ game.questList.length }}</button>
        <button :class="{ on: tabL === 'codex' }" @click="tabL = 'codex'">{{ $t('journal.codex') }} · {{ meta.codex.length }}/{{ total }}</button>
      </div>
      <div v-if="tabL === 'path'" class="path">
        <div v-if="!game.history.length" class="empty f-body">{{ $t('journal.emptyPath') }}</div>
        <div v-for="(h, i) in game.history" :key="i" class="step">
          <div class="dot" :class="dotCls(h)" />
          <div>
            <div class="t f-display">{{ h.title }}</div>
            <div class="c f-body">{{ h.choice }}</div>
            <div v-if="h.check" class="r">{{ $t('journal.roll', { r: h.check.roll, t: h.check.total, d: h.check.dc, res: h.check.success ? $t('journal.ok') : $t('journal.bad') }) }}</div>
            <div v-else-if="h.result" class="r">{{ resLabel(h.result) }}</div>
          </div>
        </div>
      </div>
      <div v-else-if="tabL === 'quests'" class="quests">
        <div v-if="!game.questList.length" class="empty f-body">{{ $t('journal.emptyQuests') }}</div>
        <div v-for="q in sortedQuests" :key="q.id" class="entry" :class="q.st">
          <q-icon :name="q.st === 'done' ? 'task_alt' : q.st === 'failed' ? 'cancel' : q.q.icon" size="24px" class="ci" />
          <div class="qb">
            <div class="qh">
              <span class="t f-display">{{ L(q.q.title) }}</span>
              <span class="st">{{ q.st === 'done' ? $t('journal.done') : q.st === 'failed' ? $t('journal.qfailed') : $t('journal.active') }}<template v-if="q.q.progress"> · {{ q.q.progress(game) }}</template></span>
            </div>
            <div class="c f-body">{{ L(q.q.desc) }}</div>
          </div>
        </div>
      </div>
      <div v-else class="codex">
        <div v-for="id in meta.codex" :key="id" class="entry">
          <q-icon :name="CODEX[id].icon" size="22px" class="ci" />
          <div>
            <div class="t f-display">{{ L(CODEX[id].title) }}</div>
            <div class="c f-body">{{ L(CODEX[id].text) }}</div>
          </div>
        </div>
      </div>
    </div>
  </q-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from 'stores/game'
import { useMetaStore } from 'stores/meta'
import { CODEX } from 'src/story/lore'
import { useLoc } from 'src/composables/loc'
const props = defineProps({ modelValue: Boolean, tab: { type: String, default: 'path' } })
defineEmits(['update:modelValue'])
const game = useGameStore()
const meta = useMetaStore()
const { t } = useI18n()
const { L } = useLoc()
const tabL = ref(props.tab)
const total = Object.keys(CODEX).length
const doneCount = computed(() => game.questList.filter(q => q.st === 'done').length)
const ORDER = { active: 0, done: 1, failed: 2 }
const sortedQuests = computed(() => [...game.questList].sort((a, b) => (ORDER[a.st] - ORDER[b.st]) || (b.q.main ? 1 : 0) - (a.q.main ? 1 : 0)))
function dotCls (h) {
  if (h.check) return h.check.success ? 'ok' : 'bad'
  if (h.result === 'win' || h.result === 'pass' || h.result === 'flee') return 'ok'
  if (h.result === 'lose' || h.result === 'fail' || h.result === 'timeout') return 'bad'
  return ''
}
function resLabel (r) { return { win: t('journal.won'), lose: t('journal.lostB'), flee: t('journal.fled'), pass: t('journal.passed'), fail: t('journal.failed'), timeout: t('story.timeout') }[r] || '' }
</script>

<style lang="scss" scoped>
.sheet { width: min(680px, 100vw); height: min(78dvh, 720px); overflow: auto; border-radius: 22px 22px 0 0; padding: 12px 22px calc(26px + var(--safe-bottom)); }
.grab { width: 42px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.2); margin: 0 auto 12px; }
.tabs { display: flex; gap: 6px; justify-content: center; margin-bottom: 18px; flex-wrap: wrap; }
.tabs button { font: 700 11.5px var(--f-ui); letter-spacing: .1em; text-transform: uppercase; color: var(--muted); background: transparent; border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 20px; padding: 8px 14px; cursor: pointer; }
.tabs button.on { color: #1a1208; background: var(--gold); border-color: var(--gold); }
.empty { text-align: center; color: var(--muted); font-style: italic; }
.step { display: flex; gap: 14px; padding: 0 0 16px 4px; position: relative; }
.step::before { content: ''; position: absolute; left: 9px; top: 14px; bottom: 0; width: 1px; background: rgba(227, 181, 90, 0.2); }
.dot { flex: none; width: 11px; height: 11px; border-radius: 50%; margin-top: 7px; background: var(--gold); box-shadow: 0 0 10px var(--gold); }
.dot.ok { background: #9dffcb; box-shadow: 0 0 10px #9dffcb; } .dot.bad { background: #ff8a7a; box-shadow: 0 0 10px #ff8a7a; }
.t { font-size: 20px; font-weight: 600; color: var(--gold-hi); }
.c { font-size: 14.5px; line-height: 1.5; color: #d8d2c6; }
.r { font: 600 11px var(--f-ui); color: var(--muted); margin-top: 2px; letter-spacing: .05em; }
.entry { display: flex; gap: 14px; padding: 12px; margin-bottom: 10px; border-radius: 14px; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.06); }
.ci { color: var(--teal); margin-top: 3px; }
.qb { flex: 1; min-width: 0; }
.qh { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; flex-wrap: wrap; }
.st { font: 700 10px var(--f-ui); letter-spacing: .16em; text-transform: uppercase; color: var(--gold); }
.entry.active { border-color: rgba(227, 181, 90, 0.3); .ci { color: var(--gold-hi); } }
.entry.done { .ci { color: #9dffcb; } .st { color: #9dffcb; } }
.entry.failed { opacity: .55; .ci { color: #ff8a7a; } .st { color: #ff8a7a; } }
</style>
