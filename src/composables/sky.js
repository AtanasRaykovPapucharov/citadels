// Единствен общ 3D свят за цялото приложение
import { shallowRef } from 'vue'
import { audio } from 'src/audio/AudioEngine'

export const skyRef = shallowRef(null)
let pending = { name: 'title', instant: true }

export function setScene (name, instant = false) {
  pending = { name, instant }
  if (skyRef.value) skyRef.value.setPreset(name, instant)
  audio.setMoodForScene(name)
}
export function takePending () { return pending }
export function skyPulse (s = 1) { if (skyRef.value) skyRef.value.pulse(s) }

let pendingFrame = [0, 0]
export function setFrame (x, y) {
  pendingFrame = [x, y]
  if (skyRef.value) skyRef.value.setFrame(x, y)
}
export function takeFrame () { return pendingFrame }
export function skyNudge (a = 1) { if (skyRef.value) skyRef.value.nudge(a) }
