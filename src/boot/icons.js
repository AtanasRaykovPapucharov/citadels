import { defineBoot } from '#q-app/wrappers'

// Всички икони без префикс се рисуват с Material Symbols Rounded
export default defineBoot(({ app }) => {
  const $q = app.config.globalProperties.$q
  $q.iconMapFn = (name) => {
    if (!name || name.includes(' ') || /^(sym_|mdi-|fa|img:|svguse:|ion-|eva-|ti-|bi-|la)/.test(name)) return
    return { cls: 'material-symbols-rounded', content: name }
  }
})
