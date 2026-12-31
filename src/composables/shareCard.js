// ═══════════════════════════════════════════════════════════════════
//  Картичка за споделяне на финала: рисува се в canvas (1080×1350,
//  формат за Instagram/Facebook) с шрифтовете и цвета на финала.
//  На телефон - системното меню „Сподели“; иначе - изтегляне на PNG.
// ═══════════════════════════════════════════════════════════════════

const W = 1080
const H = 1350

// Предвидим „случаен“ генератор, за да са звездите еднакви при всяко рисуване
function rand (seed) {
  let s = seed >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}

function wrap (ctx, text, maxW) {
  const words = String(text).split(/\s+/)
  const lines = []
  let line = ''
  for (const w of words) {
    const test = line ? line + ' ' + w : w
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w } else line = test
  }
  if (line) lines.push(line)
  return lines
}

function spaced (ctx, px) {
  // разредени букви за малките надписи (където браузърът го поддържа)
  try { ctx.letterSpacing = px + 'px' } catch (e) { /* по-стари браузъри - без разреждане */ }
}

function hexA (hex, a) {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
}

export async function renderEndingCard ({ title, tone, epigraph, icon, color, kicker, stats, footer, seed = 7 }) {
  const fonts = [
    `600 110px "Cormorant Garamond"`, `italic 500 46px "Cormorant Garamond"`,
    `700 26px "Manrope"`, `600 22px "Manrope"`, `160px "Material Symbols Rounded"`
  ]
  try { await Promise.all(fonts.map(f => document.fonts.load(f, f.includes('Symbols') ? icon : title))) } catch (e) { /* рисуваме с наличното */ }

  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')

  // фон: дълбока нощ + сиянието на финала
  ctx.fillStyle = '#05070c'
  ctx.fillRect(0, 0, W, H)
  let g = ctx.createRadialGradient(W / 2, 400, 20, W / 2, 400, 820)
  g.addColorStop(0, hexA(color, 0.42)); g.addColorStop(0.45, hexA(color, 0.1)); g.addColorStop(1, 'rgba(5,7,12,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  g = ctx.createLinearGradient(0, H * 0.55, 0, H)
  g.addColorStop(0, 'rgba(5,7,12,0)'); g.addColorStop(1, 'rgba(12,14,24,0.9)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)

  // звезди
  const r = rand(seed)
  for (let i = 0; i < 170; i++) {
    const x = r() * W; const y = r() * H * 0.8; const s = r() * 1.8 + 0.3
    ctx.fillStyle = `rgba(255, 246, 225, ${0.15 + r() * 0.55})`
    ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill()
  }

  // двойна златна рамка
  ctx.strokeStyle = 'rgba(227, 181, 90, 0.45)'; ctx.lineWidth = 2
  ctx.strokeRect(40, 40, W - 80, H - 80)
  ctx.strokeStyle = 'rgba(227, 181, 90, 0.18)'; ctx.lineWidth = 1
  ctx.strokeRect(54, 54, W - 108, H - 108)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  // горен надпис
  ctx.font = '700 26px "Manrope", sans-serif'
  spaced(ctx, 9)
  ctx.fillStyle = 'rgba(227, 181, 90, 0.9)'
  ctx.fillText(kicker.toUpperCase(), W / 2, 128)

  // емблема на финала (иконка) със светене
  ctx.font = '160px "Material Symbols Rounded"'
  spaced(ctx, 0)
  ctx.shadowColor = hexA(color, 0.9); ctx.shadowBlur = 60
  ctx.fillStyle = color
  ctx.fillText(icon, W / 2, 400)
  ctx.shadowBlur = 0

  // тон
  ctx.font = '700 28px "Manrope", sans-serif'
  spaced(ctx, 8)
  ctx.fillStyle = hexA(color, 0.95)
  ctx.fillText(tone.toUpperCase(), W / 2, 490)

  // заглавие (до два-три реда)
  spaced(ctx, 0)
  let size = 112
  let lines
  do {
    ctx.font = `600 ${size}px "Cormorant Garamond", serif`
    lines = wrap(ctx, title, 880)
    size -= 6
  } while (lines.length > 2 && size > 70)
  ctx.fillStyle = '#fbf3e2'
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24
  let y = 610
  for (const l of lines) { ctx.fillText(l, W / 2, y); y += size * 1.02 }
  ctx.shadowBlur = 0

  // разделител
  y += 10
  ctx.strokeStyle = 'rgba(227, 181, 90, 0.5)'; ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.moveTo(W / 2 - 120, y); ctx.lineTo(W / 2 - 16, y); ctx.moveTo(W / 2 + 16, y); ctx.lineTo(W / 2 + 120, y); ctx.stroke()
  ctx.fillStyle = 'rgba(227, 181, 90, 0.8)'
  ctx.beginPath(); ctx.moveTo(W / 2, y - 7); ctx.lineTo(W / 2 + 7, y); ctx.lineTo(W / 2, y + 7); ctx.lineTo(W / 2 - 7, y); ctx.fill()

  // епиграф
  ctx.font = 'italic 500 46px "Cormorant Garamond", serif'
  ctx.fillStyle = 'rgba(240, 230, 210, 0.86)'
  y += 80
  for (const l of wrap(ctx, epigraph, 820).slice(0, 4)) { ctx.fillText(l, W / 2, y); y += 58 }

  // статистика
  const sy = 1110
  const colW = (W - 160) / stats.length
  stats.forEach((s, i) => {
    const x = 80 + colW * i + colW / 2
    ctx.font = '600 64px "Cormorant Garamond", serif'
    spaced(ctx, 0)
    ctx.fillStyle = '#fbf3e2'
    ctx.fillText(String(s.value), x, sy)
    ctx.font = '700 19px "Manrope", sans-serif'
    spaced(ctx, 4)
    ctx.fillStyle = 'rgba(200, 192, 176, 0.75)'
    ctx.fillText(s.label.toUpperCase(), x, sy + 40)
  })

  // долен надпис
  if (footer) {
    ctx.font = '600 22px "Manrope", sans-serif'
    spaced(ctx, 3)
    ctx.fillStyle = 'rgba(227, 181, 90, 0.7)'
    ctx.fillText(footer, W / 2, H - 84)
  }

  return new Promise(resolve => c.toBlob(b => resolve(b), 'image/png'))
}

// Адресът за картичката: каноничният (в хъба) или няма
export function shareUrl () {
  const link = document.querySelector('link[rel="canonical"]')
  return link ? link.href : ''
}

export async function shareEndingCard (opts, { title, text }) {
  const blob = await renderEndingCard(opts)
  if (!blob) return 'error'
  const file = new File([blob], 'citadels-of-the-wind.png', { type: 'image/png' })
  const url = shareUrl()
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title, text: url ? text + ' ' + url : text })
      return 'shared'
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return 'cancelled'
  }
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = href; a.download = file.name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 5000)
  return 'saved'
}
