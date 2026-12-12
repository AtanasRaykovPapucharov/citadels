<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <div class="box glass">
      <h3 class="f-display">Настройки</h3>
      <div class="row-s">
        <q-icon name="music_note" /> <span>Атмосфера</span>
        <q-slider v-model="s.music" :min="0" :max="1" :step="0.05" color="primary" class="sl" @update:model-value="apply" />
      </div>
      <div class="row-s">
        <q-icon name="graphic_eq" /> <span>Ефекти</span>
        <q-slider v-model="s.sfx" :min="0" :max="1" :step="0.05" color="primary" class="sl" @update:model-value="apply" />
      </div>
      <div class="row-s">
        <q-icon :name="s.muted ? 'volume_off' : 'volume_up'" /> <span>Без звук</span>
        <q-toggle v-model="s.muted" color="primary" @update:model-value="apply" />
      </div>
      <div class="lbl">Скорост на текста</div>
      <div class="seg">
        <button v-for="o in speeds" :key="o.v" :class="{ on: s.textSpeed === o.v }" @click="s.textSpeed = o.v; save()">{{ o.l }}</button>
      </div>
      <div class="lbl">Размер на текста</div>
      <div class="seg">
        <button v-for="o in sizes" :key="o.v" :class="{ on: (s.textScale || 1) === o.v }" @click="s.textScale = o.v; save()">{{ o.l }}</button>
      </div>
      <div class="lbl">Графика</div>
      <div class="seg">
        <button v-for="o in qualities" :key="o.v" :class="{ on: s.quality === o.v }" @click="s.quality = o.v; save()">{{ o.l }}</button>
      </div>
      <div class="row-s">
        <q-icon name="motion_photos_off" /> <span>По-малко движение</span>
        <q-toggle v-model="s.reducedMotion" color="primary" @update:model-value="save" />
      </div>
      <div class="actions">
        <button v-if="inGame" class="btn-epic ghost" @click="$emit('exit')">Към началото</button>
        <button class="btn-epic" @click="$emit('update:modelValue', false)">Готово</button>
      </div>
    </div>
  </q-dialog>
</template>

<script setup>
import { useMetaStore } from 'stores/meta'
import { audio } from 'src/audio/AudioEngine'
defineProps({ modelValue: Boolean, inGame: Boolean })
defineEmits(['update:modelValue', 'exit'])
const meta = useMetaStore()
const s = meta.settings
const speeds = [{ v: 'slow', l: 'Бавно' }, { v: 'normal', l: 'Нормално' }, { v: 'fast', l: 'Бързо' }, { v: 'instant', l: 'Веднага' }]
const sizes = [{ v: 0.9, l: 'Малък' }, { v: 1, l: 'Нормален' }, { v: 1.14, l: 'Голям' }]
const qualities = [{ v: 'low', l: 'Ниска' }, { v: 'medium', l: 'Средна' }, { v: 'high', l: 'Висока' }]
function save () { meta.persist() }
function apply () { audio.setVolumes({ music: s.music, sfx: s.sfx, muted: s.muted }); save() }
</script>

<style lang="scss" scoped>
.box { width: min(460px, 92vw); border-radius: 20px; padding: 22px 24px; }
h3 { margin: 0 0 14px; font-size: 32px; font-weight: 600; color: var(--gold-hi); text-align: center; }
.row-s { display: flex; align-items: center; gap: 12px; margin: 8px 0; font: 600 14px var(--f-ui); color: var(--ink); }
.row-s > span { flex: none; width: 140px; }
.row-s .q-icon { color: var(--gold); font-size: 20px; }
.sl { flex: 1; }
.lbl { font: 700 11px var(--f-ui); letter-spacing: .2em; text-transform: uppercase; color: var(--muted); margin: 16px 0 8px; }
.seg { display: flex; gap: 4px; background: rgba(255, 255, 255, 0.04); border-radius: 12px; padding: 4px; }
.seg button { flex: 1; font: 600 12.5px var(--f-ui); color: var(--muted); background: transparent; border: 0; border-radius: 9px; padding: 9px 4px; cursor: pointer; transition: all .2s; }
.seg button.on { background: rgba(227, 181, 90, 0.2); color: var(--gold-hi); }
.actions { display: flex; gap: 10px; justify-content: center; margin-top: 22px; flex-wrap: wrap; }
.actions .btn-epic { font-size: .95rem; padding: 11px 20px; }
</style>
