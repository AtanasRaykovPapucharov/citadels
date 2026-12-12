import { defineBoot } from '#q-app/wrappers'
import { createI18n } from 'vue-i18n'
import { watch } from 'vue'
import { Quasar } from 'quasar'
import messages from 'src/i18n'
import { useMetaStore } from 'stores/meta'

export let i18n = null

async function applyQuasarLang (loc) {
  try {
    const pack = loc === 'bg' ? await import('quasar/lang/bg.js') : await import('quasar/lang/en-US.js')
    Quasar.lang.set(pack.default)
  } catch (e) { /* не е критично */ }
  document.documentElement.lang = loc
}

export default defineBoot(({ app }) => {
  const meta = useMetaStore()
  const locale = meta.settings.locale
  i18n = createI18n({ legacy: false, globalInjection: true, locale, fallbackLocale: 'bg', messages })
  app.use(i18n)
  applyQuasarLang(locale)
  watch(() => meta.settings.locale, (l) => {
    i18n.global.locale.value = l
    applyQuasarLang(l)
    meta.persist()
  })
})
