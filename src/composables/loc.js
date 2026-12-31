import { computed } from 'vue'
import { useMetaStore } from 'stores/meta'
import { L as Lraw } from 'src/story/t'

// Достъп до текущия език и превод на двуезични обекти t(bg, en)
export function useLoc () {
  const meta = useMetaStore()
  const loc = computed(() => meta.settings.locale || 'bg')
  const L = (v) => Lraw(v, loc.value)
  // цитат в кавичките на езика: „…“ на български, “…” на английски
  const Q = (v) => (loc.value === 'bg' ? '„' + L(v) + '“' : '“' + L(v) + '”')
  return { loc, L, Q }
}
