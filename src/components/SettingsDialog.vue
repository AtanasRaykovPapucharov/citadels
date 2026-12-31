<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <div class="box glass">
      <h3 class="f-display">{{ $t('settings.title') }}</h3>
      <div class="lbl">{{ $t('settings.language') }}</div>
      <div class="seg">
        <button :class="{ on: s.locale === 'bg' }" @click="s.locale = 'bg'">Български</button>
        <button :class="{ on: s.locale === 'en' }" @click="s.locale = 'en'">English</button>
      </div>
      <div class="row-s">
        <q-icon name="music_note" /> <span>{{ $t('settings.music') }}</span>
        <q-slider v-model="s.music" :min="0" :max="1" :step="0.05" color="primary" class="sl" @update:model-value="apply" />
      </div>
      <div class="row-s">
        <q-icon name="graphic_eq" /> <span>{{ $t('settings.sfx') }}</span>
        <q-slider v-model="s.sfx" :min="0" :max="1" :step="0.05" color="primary" class="sl" @update:model-value="apply" />
      </div>
      <div class="row-s">
        <q-icon :name="s.muted ? 'volume_off' : 'volume_up'" /> <span>{{ $t('settings.mute') }}</span>
        <q-toggle v-model="s.muted" color="primary" @update:model-value="apply" />
      </div>
      <div class="lbl">{{ $t('settings.textSpeed') }}</div>
      <div class="seg">
        <button v-for="(o, i) in speeds" :key="o" :class="{ on: s.textSpeed === o }" @click="s.textSpeed = o; save()">{{ lab('settings.speeds', i) }}</button>
      </div>
      <div class="lbl">{{ $t('settings.textSize') }}</div>
      <div class="seg">
        <button v-for="(o, i) in sizes" :key="o" :class="{ on: (s.textScale || 1) === o }" @click="s.textScale = o; save()">{{ lab('settings.sizes', i) }}</button>
      </div>
      <div class="lbl">{{ $t('settings.graphics') }}</div>
      <div class="seg">
        <button v-for="(o, i) in qualities" :key="o" :class="{ on: s.quality === o }" @click="s.quality = o; save()">{{ lab('settings.qualities', i) }}</button>
      </div>
      <div class="row-s">
        <q-icon name="motion_photos_off" /> <span>{{ $t('settings.motion') }}</span>
        <q-toggle v-model="s.reducedMotion" color="primary" @update:model-value="save" />
      </div>
      <div class="row-s">
        <q-icon name="hourglass_disabled" /> <span>{{ $t('settings.relaxed') }}</span>
        <q-toggle v-model="s.relaxed" color="primary" @update:model-value="save" />
      </div>
      <div v-if="canVibrate" class="row-s">
        <q-icon name="vibration" /> <span>{{ $t('settings.haptics') }}</span>
        <q-toggle v-model="s.haptics" color="primary" @update:model-value="apply" />
      </div>
      <div class="actions">
        <button v-if="inGame" class="btn-epic ghost" @click="$emit('exit')">{{ $t('settings.toTitle') }}</button>
        <button class="btn-epic" @click="$emit('update:modelValue', false)">{{ $t('settings.done') }}</button>
      </div>
    </div>
  </q-dialog>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useMetaStore } from 'stores/meta'
import { audio } from 'src/audio/AudioEngine'
defineProps({ modelValue: Boolean, inGame: Boolean })
defineEmits(['update:modelValue', 'exit'])
const { tm, rt } = useI18n()
const lab = (key, i) => { const m = tm(key)[i]; return m ? rt(m) : '' }
const meta = useMetaStore()
const s = meta.settings
const speeds = ['slow', 'normal', 'fast', 'instant']
const sizes = [0.9, 1, 1.14]
const qualities = ['low', 'medium', 'high']
// вибрацията има смисъл само там, където я има (Android); iOS Safari не я поддържа
const canVibrate = typeof navigator !== 'undefined' && 'vibrate' in navigator
function save () { meta.persist() }
function apply () { audio.setVolumes({ music: s.music, sfx: s.sfx, muted: s.muted, haptics: s.haptics }); save() }
</script>

<style lang="scss" scoped>
.box { width: min(460px, 92vw); max-height: 90dvh; overflow-y: auto; border-radius: 20px; padding: 22px 24px; }
h3 { margin: 0 0 6px; font-size: 32px; font-weight: 600; color: var(--gold-hi); text-align: center; }
.row-s { display: flex; align-items: center; gap: 12px; margin: 8px 0; font: 600 14px var(--f-ui); color: var(--ink); }
.row-s > span { flex: 1; min-width: 0; }
.row-s .q-icon { color: var(--gold); font-size: 20px; }
.sl { flex: 1.3; }
.lbl { font: 700 11px var(--f-ui); letter-spacing: .2em; text-transform: uppercase; color: var(--muted); margin: 14px 0 8px; }
.seg { display: flex; gap: 4px; background: rgba(255, 255, 255, 0.04); border-radius: 12px; padding: 4px; }
.seg button { flex: 1; font: 600 12.5px var(--f-ui); color: var(--muted); background: transparent; border: 0; border-radius: 9px; padding: 9px 4px; cursor: pointer; transition: all .2s; }
.seg button.on { background: rgba(227, 181, 90, 0.2); color: var(--gold-hi); }
.actions { display: flex; gap: 10px; justify-content: center; margin-top: 22px; flex-wrap: wrap; }
.actions .btn-epic { font-size: .95rem; padding: 11px 20px; }
</style>
