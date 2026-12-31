import { defineBoot } from '#q-app/wrappers'
import { audio } from 'src/audio/AudioEngine'
import { useMetaStore } from 'stores/meta'

// Браузърите позволяват звук едва след първия жест - отключваме го тогава.
export default defineBoot(() => {
  const meta = useMetaStore()
  audio.setVolumes({ music: meta.settings.music, sfx: meta.settings.sfx, muted: meta.settings.muted, haptics: meta.settings.haptics })
  const unlock = () => {
    audio.unlock()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  if (location.search.includes('debug')) window.__audio = audio
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
})
