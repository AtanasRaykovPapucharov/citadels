// ═══════════════════════════════════════════════════════════════════
//  AudioEngine - изцяло синтезиран звук (Web Audio API), без файлове.
//  Фон: вятър + бавни акорди според настроението + редки камбанки.
//  Ефекти: камбана, песен, гръм, зарове, сърце, хор…
// ═══════════════════════════════════════════════════════════════════

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12)
// MIDI номера
const MOODS = {
  title: { notes: [38, 45, 52, 54, 61], wind: 0.25, cutoff: 900, sparkle: [74, 76, 78, 81, 85], type: 'triangle' },
  dawn: { notes: [38, 45, 53, 64], wind: 0.32, cutoff: 800, sparkle: [69, 72, 76, 77], type: 'triangle' },
  tension: { notes: [34, 40, 46, 53], wind: 0.38, cutoff: 500, sparkle: [70, 76], type: 'sawtooth' },
  flight: { notes: [43, 50, 57, 59, 66], wind: 0.55, cutoff: 1400, sparkle: [74, 79, 83, 86], type: 'triangle' },
  night: { notes: [37, 44, 52, 56], wind: 0.35, cutoff: 700, sparkle: [68, 71, 75, 80], type: 'triangle' },
  storm: { notes: [24, 31, 37, 43], wind: 0.85, cutoff: 380, sparkle: [], type: 'sawtooth' },
  cave: { notes: [33, 40, 48, 52], wind: 0.12, cutoff: 420, sparkle: [69, 72, 76], type: 'sine' },
  fog: { notes: [52, 59, 66, 68, 71], wind: 0.18, cutoff: 1600, sparkle: [76, 80, 83, 88], type: 'sine' },
  green: { notes: [41, 48, 57, 64, 67], wind: 0.2, cutoff: 1500, sparkle: [72, 76, 79, 84], type: 'triangle' },
  rust: { notes: [33, 40, 43, 47], wind: 0.45, cutoff: 600, sparkle: [64, 67], type: 'sawtooth' },
  heart: { notes: [38, 45, 50, 54, 57], wind: 0.1, cutoff: 700, sparkle: [74, 78, 81], type: 'sawtooth', choir: true },
  garden: { notes: [40, 47, 56, 59, 63], wind: 0.25, cutoff: 1100, sparkle: [75, 78, 83], type: 'triangle' },
  cosmic: { notes: [36, 43, 50, 52, 59, 71], wind: 0.04, cutoff: 1800, sparkle: [79, 83, 86, 88, 91], type: 'sine' },
  dark: { notes: [34, 41, 49, 52], wind: 0.25, cutoff: 500, sparkle: [70, 73], type: 'sawtooth', choir: true },
  bright: { notes: [38, 45, 50, 57, 62, 66], wind: 0.2, cutoff: 2000, sparkle: [74, 78, 81, 86, 90], type: 'triangle' },
  sad: { notes: [33, 40, 48, 55], wind: 0.3, cutoff: 600, sparkle: [69, 72], type: 'triangle' }
}

export const SCENE_MOOD = {
  title: 'title', title_low: 'title', tower_dawn: 'dawn', citadel_approach: 'tension', cistern: 'cave',
  sky_flight: 'flight', falling: 'fog', fog_hand: 'tension', night_flight: 'night', storm_night: 'storm', storm: 'storm',
  inside: 'cave', inside_alarm: 'dark', underbelly: 'night', rust_rail: 'rust', green_peek: 'green',
  fog_deep: 'fog', fog_mother: 'fog', fog_rise: 'storm', green_world: 'green', veins: 'cave', garden: 'garden',
  garden_night: 'night', archive: 'cave', heart: 'heart', heart_bright: 'bright', heart_red: 'dark', heart_green: 'green',
  climax: 'storm', ascent: 'cosmic', zenith: 'cosmic',
  end_chorus: 'bright', end_freewind: 'bright', end_root: 'green', end_zenith: 'cosmic', end_beneath: 'green', end_matron: 'dark',
  end_fall: 'dark', end_silence: 'sad', end_mother: 'fog', end_lost: 'sad'
}

class AudioEngine {
  constructor () {
    this.ctx = null
    this.ready = false
    this.musicVol = 0.6
    this.sfxVol = 0.8
    this.muted = false
    this.haptics = true
    this.mood = null
    this.voices = []
    this.sparkleTimer = null
  }

  // Извиква се при първия жест на потребителя
  unlock () {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume()
      return
    }
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    const ctx = new AC()
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = this.muted ? 0 : 1
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3
    this.master.connect(comp).connect(ctx.destination)

    this.music = ctx.createGain(); this.music.gain.value = this.musicVol * 0.55
    this.sfx = ctx.createGain(); this.sfx.gain.value = this.sfxVol
    this.reverb = ctx.createConvolver(); this.reverb.buffer = this._impulse(4.2, 2.6)
    this.revGain = ctx.createGain(); this.revGain.gain.value = 0.55
    this.reverb.connect(this.revGain).connect(this.master)
    this.music.connect(this.master)
    this.sfx.connect(this.master)

    this.noise = this._noiseBuffer(4)
    this._startWind()
    this.ready = true
    if (this.pendingMood) { const m = this.pendingMood; this.pendingMood = null; this.setMood(m) }
  }

  setVolumes ({ music, sfx, muted, haptics }) {
    if (haptics !== undefined) this.haptics = haptics
    if (music !== undefined) this.musicVol = music
    if (sfx !== undefined) this.sfxVol = sfx
    if (muted !== undefined) this.muted = muted
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.music.gain.setTargetAtTime(this.musicVol * 0.55, t, 0.2)
    this.sfx.gain.setTargetAtTime(this.sfxVol, t, 0.1)
    this.master.gain.setTargetAtTime(this.muted ? 0 : 1, t, 0.15)
  }

  // ───────────────────────── фон ─────────────────────────
  setMoodForScene (scene) { this.setMood(SCENE_MOOD[scene] || 'dawn') }

  setMood (name) {
    if (!this.ready) { this.pendingMood = name; return }
    if (name === this.mood) return
    this.mood = name
    const M = MOODS[name] || MOODS.dawn
    const ctx = this.ctx; const t = ctx.currentTime
    // загасяме старите гласове
    for (const v of this.voices) {
      v.gain.gain.cancelScheduledValues(t)
      v.gain.gain.setTargetAtTime(0, t, 1.2)
      v.oscs.forEach(o => o.stop(t + 6))
    }
    this.voices = []
    // нов акорд
    M.notes.forEach((n, i) => {
      const g = ctx.createGain(); g.gain.value = 0
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = M.cutoff; f.Q.value = 0.7
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05 + Math.random() * 0.08
      const lfoG = ctx.createGain(); lfoG.gain.value = M.cutoff * 0.35
      lfo.connect(lfoG).connect(f.frequency)
      const oscs = [lfo]
      for (const det of [-5, 5]) {
        const o = ctx.createOscillator()
        o.type = (i === 0 && M.type === 'sawtooth') ? 'triangle' : M.type
        o.frequency.value = NOTE(n)
        o.detune.value = det + (Math.random() - 0.5) * 3
        o.connect(f)
        oscs.push(o)
      }
      const level = (i === 0 ? 0.12 : 0.07) * (M.type === 'sawtooth' ? 0.45 : 1) * (M.type === 'sine' ? 1.2 : 1)
      f.connect(g)
      g.connect(this.music)
      const send = ctx.createGain(); send.gain.value = 0.5; g.connect(send).connect(this.reverb)
      g.gain.setTargetAtTime(level, t + 0.2 + i * 0.35, 1.6)
      oscs.forEach(o => o.start(t))
      this.voices.push({ gain: g, oscs })
    })
    // хор (формантен) за сърцето
    if (M.choir) {
      const g = ctx.createGain(); g.gain.value = 0
      const oscs = []
      const vowelF = [700, 1150, 2800]
      const sum = ctx.createGain(); sum.gain.value = 1
      for (const n of [M.notes[1] + 12, M.notes[2] + 12]) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = NOTE(n)
        const vib = ctx.createOscillator(); vib.frequency.value = 5 + Math.random(); const vg = ctx.createGain(); vg.gain.value = 3
        vib.connect(vg).connect(o.detune)
        o.connect(sum); oscs.push(o, vib)
      }
      vowelF.forEach((ff, k) => {
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = 9
        const bg = ctx.createGain(); bg.gain.value = [1, 0.5, 0.18][k]
        sum.connect(bp).connect(bg).connect(g)
      })
      g.connect(this.music); g.connect(this.reverb)
      g.gain.setTargetAtTime(0.09, t + 1, 2.5)
      oscs.forEach(o => o.start(t))
      this.voices.push({ gain: g, oscs })
    }
    // вятър
    if (this.windGain) this.windGain.gain.setTargetAtTime(M.wind * 0.22, t, 2)
    if (this.windFilter) this.windFilter.Q.value = name === 'storm' ? 0.6 : 1.4
    // камбанки
    clearTimeout(this.sparkleTimer)
    if (M.sparkle.length) this._sparkleLoop(M)
  }

  _sparkleLoop (M) {
    const next = 3500 + Math.random() * 6500
    this.sparkleTimer = setTimeout(() => {
      if (!this.ctx || MOODS[this.mood] !== M) return
      const n = M.sparkle[Math.floor(Math.random() * M.sparkle.length)]
      this._bell(NOTE(n), 0.035, 3.5, this.music, 0.8)
      if (Math.random() < 0.35) setTimeout(() => this._bell(NOTE(n + (Math.random() < 0.5 ? 7 : 5)), 0.025, 3, this.music, 0.8), 380)
      this._sparkleLoop(M)
    }, next)
  }

  _startWind () {
    const ctx = this.ctx
    const src = ctx.createBufferSource(); src.buffer = this.noise; src.loop = true
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 1.4
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07
    const lg = ctx.createGain(); lg.gain.value = 320
    lfo.connect(lg).connect(f.frequency)
    const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.13
    const g = ctx.createGain(); g.gain.value = 0
    const lg2 = ctx.createGain(); lg2.gain.value = 0.03
    lfo2.connect(lg2).connect(g.gain)
    src.connect(f).connect(g).connect(this.music)
    src.start(); lfo.start(); lfo2.start()
    this.windGain = g; this.windFilter = f
  }

  // ───────────────────────── помощни ─────────────────────────
  _noiseBuffer (sec) {
    const ctx = this.ctx
    const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate)
    const d = b.getChannelData(0)
    let last = 0
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = w * 0.5 + last * 3 }
    return b
  }

  _impulse (sec, decay) {
    const ctx = this.ctx
    const len = ctx.sampleRate * sec
    const b = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay)
    }
    return b
  }

  _env (g, t, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(peak, t + a)
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec)
  }

  _bell (freq, vol = 0.2, dec = 2.5, bus = this.sfx, rev = 0.6, when = 0) {
    const ctx = this.ctx; const t = ctx.currentTime + when
    const g = ctx.createGain()
    const partials = [[1, 1], [2.76, 0.35], [5.4, 0.12], [0.5, 0.25]]
    partials.forEach(([r, a]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq * r
      const pg = ctx.createGain(); pg.gain.value = a
      o.connect(pg).connect(g); o.start(t); o.stop(t + dec + 0.2)
    })
    this._env(g, t, 0.005, vol, dec)
    g.connect(bus)
    const s = ctx.createGain(); s.gain.value = rev; g.connect(s).connect(this.reverb)
  }

  _noise (dur, { type = 'lowpass', f0 = 800, f1 = null, q = 1, vol = 0.3, a = 0.01, when = 0, rev = 0.3 } = {}) {
    const ctx = this.ctx; const t = ctx.currentTime + when
    const src = ctx.createBufferSource(); src.buffer = this.noise
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, t); f.Q.value = q
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur)
    const g = ctx.createGain(); this._env(g, t, a, vol, dur)
    src.connect(f).connect(g).connect(this.sfx)
    const s = ctx.createGain(); s.gain.value = rev; g.connect(s).connect(this.reverb)
    src.start(t, Math.random() * 2); src.stop(t + a + dur + 0.1)
  }

  _tone (freq, dur, { type = 'sine', vol = 0.2, a = 0.01, when = 0, glide = null, rev = 0.3 } = {}) {
    const ctx = this.ctx; const t = ctx.currentTime + when
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t)
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur)
    const g = ctx.createGain(); this._env(g, t, a, vol, dur)
    o.connect(g).connect(this.sfx)
    const s = ctx.createGain(); s.gain.value = rev; g.connect(s).connect(this.reverb)
    o.start(t); o.stop(t + a + dur + 0.1)
  }

  // ───────────────────────── ефекти ─────────────────────────
  play (name, opt = {}) {
    if (this.haptics && HAPTIC[name] !== undefined) this.vibrate(HAPTIC[name])
    if (!this.ready || this.muted) return
    const fx = this.FX[name]
    if (fx) fx.call(this, opt)
  }

  thunder (intensity = 1, delay = 0.5) {
    if (!this.ready || this.muted) return
    if (intensity > 0.7) this._noise(0.25, { type: 'highpass', f0: 2000, vol: 0.12 * intensity, when: delay * 0.3 })
    this._noise(3.5, { type: 'lowpass', f0: 380, f1: 90, vol: 0.5 * intensity, a: 0.06, when: delay, rev: 0.6 })
    this._noise(2.2, { type: 'lowpass', f0: 160, vol: 0.35 * intensity, a: 0.2, when: delay + 0.3, rev: 0.4 })
  }

  vibrate (pattern) {
    // само след жест на потребителя (иначе браузърът я блокира и пише предупреждение)
    if (!this.ready) return
    try { if (navigator.vibrate) navigator.vibrate(pattern) } catch (e) { /* няма значение */ }
  }
}

// Тактилен отговор (вибрация) за някои звуци - работи и при изключен звук
const HAPTIC = {
  heartbeat: [60, 160, 60],
  success: 30,
  fail: [90, 60, 120],
  impact: 160,
  battle_start: 60,
  hurt: 70,
  defeat: [100, 80, 160],
  dice: [8, 40, 8, 40, 8],
  victory: [30, 50, 30, 50, 90],
  song_hit: 20,
  stat_down: 25
}

AudioEngine.prototype.FX = {
  choice () {
    this._bell(NOTE(79), 0.07, 1.4, this.sfx, 0.5)
    this._noise(0.35, { type: 'bandpass', f0: 2500, f1: 900, q: 0.8, vol: 0.05, rev: 0.1 })
  },
  tap () { this._tone(NOTE(84), 0.08, { vol: 0.04, rev: 0.1 }) },
  page () { this._noise(0.5, { type: 'bandpass', f0: 3000, f1: 600, q: 0.6, vol: 0.06, a: 0.04, rev: 0.15 }) },
  bell () {
    this._bell(NOTE(50), 0.35, 5, this.sfx, 0.9)
    this._bell(NOTE(50), 0.2, 4, this.sfx, 0.9, 0.45)
    this._bell(NOTE(50), 0.2, 4, this.sfx, 0.9, 0.9)
    this._bell(NOTE(45), 0.3, 6, this.sfx, 1, 1.5)
  },
  song () {
    const seq = [69, 72, 74, 76, 79, 76]
    seq.forEach((n, i) => {
      const t = i * 0.16
      this._tone(NOTE(n), 0.9, { type: 'sine', vol: 0.09, a: 0.06, when: t, rev: 1 })
      this._tone(NOTE(n + 12), 0.6, { type: 'triangle', vol: 0.025, a: 0.06, when: t, rev: 1 })
    })
  },
  whoosh () { this._noise(1.1, { type: 'bandpass', f0: 300, f1: 2400, q: 1.2, vol: 0.22, a: 0.3, rev: 0.3 }) },
  fall () {
    this._noise(3, { type: 'bandpass', f0: 2600, f1: 200, q: 1.5, vol: 0.25, a: 0.4, rev: 0.5 })
    this._tone(NOTE(62), 3, { type: 'sine', vol: 0.06, glide: NOTE(38), rev: 0.8 })
  },
  heartbeat () {
    for (let i = 0; i < 3; i++) {
      this._tone(70, 0.18, { vol: 0.35, glide: 40, when: i * 0.85, rev: 0.1 })
      this._tone(60, 0.22, { vol: 0.25, glide: 35, when: i * 0.85 + 0.22, rev: 0.1 })
    }
  },
  dice () {
    let t = 0
    for (let i = 0; i < 12; i++) {
      this._noise(0.04, { type: 'bandpass', f0: 1800 + Math.random() * 1500, q: 4, vol: 0.12, a: 0.002, when: t, rev: 0.1 })
      t += 0.05 + i * 0.012
    }
  },
  success () {
    [72, 79, 84, 88].forEach((n, i) => this._bell(NOTE(n), 0.1, 2.2, this.sfx, 0.7, i * 0.09))
  },
  fail () {
    this._tone(98, 0.9, { type: 'triangle', vol: 0.22, glide: 60, rev: 0.4 })
    this._tone(104, 0.9, { type: 'triangle', vol: 0.15, glide: 63, rev: 0.4 })
  },
  impact () {
    this._tone(80, 1.2, { vol: 0.45, glide: 30, rev: 0.5 })
    this._noise(0.9, { type: 'lowpass', f0: 600, f1: 100, vol: 0.35, rev: 0.4 })
  },
  screech () {
    this._noise(0.9, { type: 'bandpass', f0: 5000, f1: 1600, q: 8, vol: 0.12, a: 0.05, rev: 0.6 })
    this._noise(0.7, { type: 'bandpass', f0: 3600, f1: 5400, q: 10, vol: 0.08, a: 0.05, when: 0.5, rev: 0.6 })
  },
  rumble () { this._noise(3, { type: 'lowpass', f0: 140, vol: 0.4, a: 0.5, rev: 0.3 }) },
  wonder () {
    [76, 79, 83, 88, 91, 95].forEach((n, i) => this._bell(NOTE(n), 0.045, 3, this.sfx, 1, i * 0.22))
  },
  choir () {
    const ctx = this.ctx; const t = ctx.currentTime
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 1.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 5)
    const sum = ctx.createGain()
    ;[62, 66, 69, 74].forEach(n => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = NOTE(n)
      const v = ctx.createOscillator(); v.frequency.value = 5.2; const vg = ctx.createGain(); vg.gain.value = 4
      v.connect(vg).connect(o.detune); o.connect(sum); o.start(t); v.start(t); o.stop(t + 5.2); v.stop(t + 5.2)
    })
    ;[[650, 1], [1080, 0.5], [2650, 0.15]].forEach(([ff, a]) => {
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = 10
      const bg = ctx.createGain(); bg.gain.value = a
      sum.connect(bp).connect(bg).connect(g)
    })
    g.connect(this.sfx); const s = ctx.createGain(); s.gain.value = 1; g.connect(s).connect(this.reverb)
  },
  swell () {
    this._noise(2.6, { type: 'bandpass', f0: 200, f1: 1800, q: 0.8, vol: 0.2, a: 2, rev: 0.8 })
    this._tone(NOTE(45), 3, { type: 'triangle', vol: 0.1, a: 2, rev: 0.8 })
  },
  horns () {
    this._tone(NOTE(41), 1.6, { type: 'sawtooth', vol: 0.08, a: 0.25, rev: 0.7 })
    this._tone(NOTE(46), 1.8, { type: 'sawtooth', vol: 0.07, a: 0.25, when: 0.9, rev: 0.7 })
  },
  chime () { this._bell(NOTE(88), 0.08, 3, this.sfx, 1); this._bell(NOTE(95), 0.04, 3, this.sfx, 1, 0.12) },
  snap () {
    this._tone(NOTE(76), 0.6, { type: 'triangle', vol: 0.14, glide: NOTE(74), rev: 0.6 })
    this._noise(0.05, { type: 'highpass', f0: 3000, vol: 0.1, rev: 0.2 })
  },
  flare () { this._noise(1.8, { type: 'highpass', f0: 1800, vol: 0.12, a: 0.05, rev: 0.3 }) },
  whisper () { this._noise(2.2, { type: 'bandpass', f0: 1400, f1: 900, q: 5, vol: 0.06, a: 0.6, rev: 1 }) },
  triumph () { [62, 66, 69, 74, 78].forEach((n, i) => this._bell(NOTE(n), 0.09, 4, this.sfx, 1, i * 0.12)) },
  stat_up () { this._tone(NOTE(76), 0.25, { vol: 0.06 }); this._tone(NOTE(83), 0.35, { vol: 0.06, when: 0.09 }) },
  stat_down () { this._tone(NOTE(64), 0.3, { vol: 0.07, type: 'triangle' }); this._tone(NOTE(59), 0.4, { vol: 0.07, type: 'triangle', when: 0.1 }) },
  item () { [81, 88, 93].forEach((n, i) => this._bell(NOTE(n), 0.05, 1.8, this.sfx, 0.8, i * 0.07)) },
  codex () { this._bell(NOTE(74), 0.05, 2.5, this.sfx, 1); this._bell(NOTE(81), 0.04, 2.5, this.sfx, 1, 0.15) },
  compass () {
    for (let i = 0; i < 6; i++) this._noise(0.03, { type: 'bandpass', f0: 3500, q: 6, vol: 0.06, a: 0.002, when: i * 0.11, rev: 0.2 })
    this._tone(NOTE(43), 2.5, { type: 'sine', vol: 0.12, a: 0.6, when: 0.5, rev: 1 })
    this._bell(NOTE(83), 0.04, 3, this.sfx, 1, 0.9)
  },
  gong () {
    this._bell(NOTE(38), 0.3, 6, this.sfx, 1)
    this._tone(NOTE(26), 4, { vol: 0.15, a: 0.02, rev: 1 })
  },
  thunder () { this.thunder(0.9, 0.35) },
  // ── битки и пъзели ──
  rune (opt) {
    const scale = [62, 64, 67, 69, 71] // пентатоника
    const n = scale[(opt && opt.i) || 0]
    this._bell(NOTE(n + 12), 0.11, 1.6, this.sfx, 0.7)
    this._tone(NOTE(n), 0.8, { type: 'triangle', vol: 0.05, a: 0.02, rev: 0.6 })
  },
  tick () { this._noise(0.03, { type: 'bandpass', f0: 2600, q: 8, vol: 0.12, a: 0.002, rev: 0.05 }); this._tone(1320, 0.05, { vol: 0.04, rev: 0 }) },
  battle_start () {
    this._tone(NOTE(38), 1.2, { type: 'sawtooth', vol: 0.06, a: 0.05, rev: 0.6 })
    this._noise(0.6, { type: 'lowpass', f0: 300, vol: 0.3, rev: 0.4 })
    ;[50, 53, 57].forEach((n, i) => this._bell(NOTE(n), 0.06, 1.5, this.sfx, 0.6, i * 0.08))
  },
  hit () {
    this._noise(0.18, { type: 'bandpass', f0: 1800, f1: 400, q: 1.5, vol: 0.28, a: 0.002, rev: 0.2 })
    this._tone(160, 0.25, { type: 'triangle', vol: 0.2, glide: 60, rev: 0.2 })
  },
  song_hit () {
    ;[74, 79, 86].forEach((n, i) => this._tone(NOTE(n), 0.5, { type: 'sine', vol: 0.07, a: 0.01, when: i * 0.04, rev: 0.9 }))
    this._noise(0.4, { type: 'highpass', f0: 3000, vol: 0.06, rev: 0.6 })
  },
  miss () { this._noise(0.35, { type: 'bandpass', f0: 900, f1: 2400, q: 1, vol: 0.08, a: 0.02, rev: 0.2 }) },
  hurt () { this._tone(110, 0.3, { type: 'triangle', vol: 0.28, glide: 55, rev: 0.2 }); this._noise(0.2, { type: 'lowpass', f0: 800, vol: 0.2, rev: 0.1 }) },
  whoosh_small () { this._noise(0.4, { type: 'bandpass', f0: 600, f1: 2000, q: 1, vol: 0.09, a: 0.05, rev: 0.2 }) },
  bell_small () { this._bell(NOTE(76), 0.18, 2.5, this.sfx, 0.9); this._bell(NOTE(83), 0.08, 2, this.sfx, 0.9, 0.05) },
  victory () { [62, 66, 69, 74].forEach((n, i) => this._bell(NOTE(n), 0.1, 2.5, this.sfx, 1, i * 0.1)); this._tone(NOTE(50), 1.5, { type: 'triangle', vol: 0.08, a: 0.05, rev: 0.8 }) },
  defeat () { [57, 55, 52, 45].forEach((n, i) => this._tone(NOTE(n), 0.7, { type: 'triangle', vol: 0.08, a: 0.02, when: i * 0.22, rev: 0.8 })) },
  ending_bright () { [50, 57, 62, 66, 69, 74, 78, 81].forEach((n, i) => this._bell(NOTE(n), 0.07, 6, this.sfx, 1.2, i * 0.18)) },
  ending_warm () { [53, 60, 65, 69, 72, 77].forEach((n, i) => this._bell(NOTE(n), 0.07, 6, this.sfx, 1.2, i * 0.22)) },
  ending_cosmic () { [48, 55, 62, 64, 71, 76, 83, 88].forEach((n, i) => this._bell(NOTE(n), 0.06, 7, this.sfx, 1.3, i * 0.25)) },
  ending_dark () { [46, 53, 58, 61, 65].forEach((n, i) => this._bell(NOTE(n), 0.08, 6, this.sfx, 1.2, i * 0.3)); this._tone(NOTE(34), 5, { vol: 0.12, a: 1, rev: 1 }) },
  ending_sad () { [57, 60, 64, 62, 57].forEach((n, i) => this._bell(NOTE(n), 0.06, 4, this.sfx, 1.2, i * 0.5)) }
}

export const audio = new AudioEngine()
