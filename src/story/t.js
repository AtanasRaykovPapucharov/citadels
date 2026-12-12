// Двуезичен текст: t('български', 'English')
export const t = (bg, en) => ({ bg, en })

// Връща текста на избрания език (с резервен вариант на български)
export function L (v, loc = 'bg') {
  if (v == null) return ''
  if (typeof v === 'string') return v
  if (typeof v === 'object' && ('bg' in v || 'en' in v)) return v[loc] ?? v.bg ?? v.en ?? ''
  return String(v)
}
