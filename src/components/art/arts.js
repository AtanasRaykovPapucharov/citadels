// ═══════════════════════════════════════════════════════════════════
//  Гравюри — процедурни SVG илюстрации, които се „рисуват“ с мастило.
//  viewBox 0 0 400 220. Класове:
//   l  — златна линия (рисува се)      g — светеща синьо-зелена линия
//   v  — виолетова линия               f — запълване (появява се плавно)
//   sw — люлеене                        tw — трептене   pl — пулс
// ═══════════════════════════════════════════════════════════════════

function mulberry32 (a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0
    let t = Math.imul(a ^ a >>> 15, 1 | a)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

const W = 400
const H = 220
const r1 = (v) => Math.round(v * 10) / 10

function makeKit (seed) {
  const R = mulberry32(seed)
  let n = 0
  const rnd = (a = 0, b = 1) => a + R() * (b - a)
  const delay = () => Math.min(1.8, (n++) * 0.022).toFixed(3)
  const path = (d, cls = 'l', extra = '') => `<path pathLength="1" class="${cls}" style="--d:${delay()}s" d="${d}" ${extra}/>`
  const circle = (cx, cy, r, cls = 'l', extra = '') => `<circle pathLength="1" class="${cls}" style="--d:${delay()}s" cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" ${extra}/>`
  const ellipse = (cx, cy, rx, ry, cls = 'l', extra = '') => `<ellipse pathLength="1" class="${cls}" style="--d:${delay()}s" cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" ${extra}/>`
  const dot = (cx, cy, r, cls = 'dot') => `<circle class="${cls}" style="--d:${delay()}s;--t:${rnd(1.5, 4).toFixed(2)}s" cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}"/>`
  const group = (inner, cls = '', extra = '') => `<g class="${cls}" ${extra}>${inner}</g>`

  const waves = (y0, count, gap, amp, cls = 'l') => {
    let s = ''
    for (let i = 0; i < count; i++) {
      const y = y0 + i * gap
      const a = amp * (0.6 + R() * 0.8)
      const off = rnd(-40, 40)
      let d = `M${r1(-20 + off)},${r1(y)}`
      for (let x = -20 + off; x < W + 40; x += 60) d += ` q15,${r1(-a)} 30,0 t30,0`
      s += path(d, cls, `opacity="${(0.35 + 0.65 * (i / count)).toFixed(2)}"`)
    }
    return s
  }
  const dome = (cx, cy, r, h, cls = 'l') => {
    let s = path(`M${r1(cx - r)},${r1(cy)} C${r1(cx - r)},${r1(cy - h * 1.36)} ${r1(cx + r)},${r1(cy - h * 1.36)} ${r1(cx + r)},${r1(cy)}`, cls)
    // фестони по ръба
    const k = Math.max(6, Math.round(r / 14))
    let d = `M${r1(cx - r)},${r1(cy)}`
    for (let i = 0; i < k; i++) d += ` q${r1(r / k)},${r1(h * 0.12)} ${r1(2 * r / k)},0`
    s += path(d, cls)
    return s
  }
  const domeY = (cx, cy, r, h, x) => {
    // приблизителна височина на купола в точка x
    const u = (x - cx) / r
    return cy - h * Math.sqrt(Math.max(0, 1 - u * u)) * 1.02
  }
  const city = (cx, cy, r, h, count = 24) => {
    let s = ''
    for (let i = 0; i < count; i++) {
      const x = cx + rnd(-0.68, 0.68) * r
      const y = domeY(cx, cy, r, h, x) + 2
      const th = rnd(5, 28) * (1 - Math.abs(x - cx) / r * 0.6)
      s += path(`M${r1(x)},${r1(y)} L${r1(x)},${r1(y - th)} l2,-4 l2,4 L${r1(x + 4)},${r1(y)}`, 'l thin')
    }
    return s
  }
  const veinsIn = (cx, cy, r, h, count = 7, cls = 'g') => {
    let s = ''
    for (let i = 0; i < count; i++) {
      const x0 = cx + rnd(-0.7, 0.7) * r; const y0 = domeY(cx, cy, r, h, x0) + rnd(4, 12)
      s += path(`M${r1(x0)},${r1(y0)} C${r1(x0 + rnd(-30, 30))},${r1(y0 + rnd(10, 30))} ${r1(x0 + rnd(-30, 30))},${r1(cy - rnd(0, 15))} ${r1(x0 + rnd(-20, 20))},${r1(cy - 2)}`, cls + ' thin')
    }
    return s
  }
  const tentacles = (cx, cy, r, count, len, cls = 'g') => {
    let s = ''
    for (let i = 0; i < count; i++) {
      const x = cx - r * 0.9 + (2 * r * 0.9) * (i / (count - 1)) + rnd(-4, 4)
      const L = len * rnd(0.55, 1.1)
      const a = rnd(10, 26)
      s += path(`M${r1(x)},${r1(cy + 2)} c${r1(a)},${r1(L * 0.3)} ${r1(-a)},${r1(L * 0.6)} ${r1(rnd(-8, 8))},${r1(L)}`, cls + ' thin')
    }
    return group(s, 'sw')
  }
  const tower = (x, base, w, h, cls = 'l') => {
    let s = ''
    const seg = 6
    let y = base; let ww = w
    for (let i = 0; i < seg; i++) {
      const sh = h / (seg + 1.4)
      s += path(`M${r1(x - ww / 2)},${r1(y)} L${r1(x - ww * 0.46)},${r1(y - sh)} L${r1(x + ww * 0.46)},${r1(y - sh)} L${r1(x + ww / 2)},${r1(y)}`, cls)
      s += path(`M${r1(x - ww * 0.56)},${r1(y - sh)} L${r1(x + ww * 0.56)},${r1(y - sh)}`, cls + ' thin')
      if (R() < 0.7) s += dot(x + rnd(-ww * 0.3, ww * 0.3), y - sh * 0.5, 1.2, 'dot warm')
      y -= sh; ww *= 0.92
    }
    // камбанария
    s += path(`M${r1(x - ww * 0.4)},${r1(y)} L${r1(x - ww * 0.4)},${r1(y - 12)} M${r1(x + ww * 0.4)},${r1(y)} L${r1(x + ww * 0.4)},${r1(y - 12)}`, cls)
    s += path(`M${r1(x - ww * 0.65)},${r1(y - 12)} L${r1(x)},${r1(y - 30)} L${r1(x + ww * 0.65)},${r1(y - 12)} Z`, cls)
    s += path(`M${r1(x - 4)},${r1(y - 2)} q0,-9 4,-9 q4,0 4,9 Z`, 'l bell-glow')
    return s
  }
  const figure = (cx, base, h, cls = 'l', veil = true) => {
    let s = path(`M${r1(cx - h * 0.22)},${r1(base)} L${r1(cx - h * 0.07)},${r1(base - h * 0.74)} Q${r1(cx)},${r1(base - h * 0.82)} ${r1(cx + h * 0.07)},${r1(base - h * 0.74)} L${r1(cx + h * 0.22)},${r1(base)}`, cls)
    s += circle(cx, base - h * 0.86, h * 0.075, cls)
    if (veil) s += path(`M${r1(cx - h * 0.09)},${r1(base - h * 0.87)} L${r1(cx + h * 0.09)},${r1(base - h * 0.87)} l${r1(h * 0.05)},${r1(h * 0.1)}`, 'g')
    return s
  }
  const stars = (count, yMax = 120) => {
    let s = ''
    for (let i = 0; i < count; i++) s += dot(rnd(0, W), rnd(4, yMax), rnd(0.5, 1.5), 'dot tw')
    return s
  }
  const sun = (cx, cy, r, rays = 14) => {
    let s = circle(cx, cy, r, 'l')
    let d = ''
    for (let i = 0; i < rays; i++) {
      const a = Math.PI + (i / (rays - 1)) * Math.PI
      d += `M${r1(cx + Math.cos(a) * (r + 6))},${r1(cy + Math.sin(a) * (r + 6))} L${r1(cx + Math.cos(a) * (r + 18 + rnd(0, 26)))},${r1(cy + Math.sin(a) * (r + 18 + rnd(0, 26)))} `
    }
    s += path(d, 'l thin')
    return s
  }
  const branch = (x, y, ang, len, depth, cls) => {
    if (depth <= 0 || len < 3) return ''
    const x2 = x + Math.cos(ang) * len; const y2 = y + Math.sin(ang) * len
    const mx = (x + x2) / 2 + rnd(-6, 6); const my = (y + y2) / 2 + rnd(-6, 6)
    let s = path(`M${r1(x)},${r1(y)} Q${r1(mx)},${r1(my)} ${r1(x2)},${r1(y2)}`, cls + (depth < 3 ? ' thin' : ''))
    if (depth < 3 && R() < 0.4) s += dot(x2, y2, rnd(0.8, 2), 'dot glow')
    const k = R() < 0.6 ? 2 : 3
    for (let i = 0; i < k; i++) s += branch(x2, y2, ang + rnd(-0.9, 0.9), len * rnd(0.55, 0.8), depth - 1, cls)
    return s
  }
  const bolt = (x, y, len, cls = 'g bolt') => {
    let d = `M${r1(x)},${r1(y)}`
    let cx = x; let cy = y
    while (cy < y + len) { cx += rnd(-14, 14); cy += rnd(8, 18); d += ` L${r1(cx)},${r1(cy)}` }
    return path(d, cls)
  }
  return { R, rnd, path, circle, ellipse, dot, group, waves, dome, domeY, city, veinsIn, tentacles, tower, figure, stars, sun, branch, bolt }
}

// ───────────────────────────── композиции ─────────────────────────────
export const ARTS = {
  bell (k) {
    return k.sun(320, 150, 22) + k.dome(90, 56, 46, 26) + k.tentacles(90, 56, 46, 9, 50) +
      k.waves(150, 6, 12, 5) + k.tower(200, 214, 46, 190) +
      k.path('M223,92 q40,20 90,8 M222,128 q50,18 110,4', 'l thin') + k.stars(8, 60)
  },
  citadel (k) {
    return k.stars(14, 50) + k.dome(200, 128, 165, 92) + k.city(200, 128, 165, 92, 34) + k.veinsIn(200, 128, 165, 92, 10) +
      k.tentacles(200, 128, 160, 22, 90) + k.waves(186, 3, 12, 4) + k.tower(352, 220, 14, 70)
  },
  singer (k) {
    let s = k.dome(200, 18, 230, 30)
    s += k.path('M150,30 L120,214 M210,30 L250,214', 'g beam') + k.path('M70,30 L50,214 M120,30 L140,214', 'g beam') + k.path('M290,30 L270,214 M340,30 L360,214', 'g beam')
    s += k.figure(185, 205, 140) + k.figure(95, 208, 92) + k.figure(315, 208, 98)
    s += k.waves(200, 2, 9, 3)
    return s
  },
  tendril (k) {
    let s = k.dome(330, 18, 120, 40) + k.waves(178, 4, 11, 4) + k.tower(70, 220, 22, 100)
    s += k.path('M370,30 C320,80 360,120 260,140 C170,158 210,200 120,214', 'g thick')
    s += k.path('M382,36 C334,86 374,130 270,150 C182,168 222,206 140,220', 'g')
    for (let i = 0; i < 8; i++) { const t = i / 8; s += k.circle(360 - t * 230, 46 + t * 160 + Math.sin(t * 7) * 8, 3, 'g thin') }
    s += k.figure(246, 150, 22, 'l', false)
    return s
  },
  fog (k) {
    let s = k.circle(200, 34, 16, 'l') + k.stars(10, 70) + k.waves(110, 9, 12, 6)
    for (let i = 0; i < 4; i++) s += k.branch(k.rnd(40, 360), 214, -Math.PI / 2 + k.rnd(-0.5, 0.5), 30, 4, 'g')
    s += k.figure(200, 92, 26, 'l', false)
    return s
  },
  skiff (k) {
    let s = k.stars(30, 110) + k.circle(330, 40, 14, 'l') + k.dome(70, 60, 40, 18) + k.tentacles(70, 60, 40, 7, 30)
    s += k.ellipse(200, 78, 74, 40) + k.path('M126,78 Q200,40 274,78 M140,62 Q200,96 260,62 M200,38 L200,118', 'l thin')
    s += k.path('M146,104 L170,160 M254,104 L230,160 M200,118 L200,160', 'l thin')
    s += k.path('M150,160 Q200,186 250,160 Z', 'l') + k.figure(238, 160, 26) + k.waves(196, 2, 10, 3)
    return s
  },
  sickle (k) {
    let s = k.dome(200, 22, 200, 34) + k.waves(190, 3, 10, 4)
    for (let i = 0; i < 5; i++) {
      const x = k.rnd(40, 360); const y = k.rnd(60, 150); const sc = k.rnd(0.7, 1.4)
      s += k.path(`M${x},${y} q${18 * sc},${-30 * sc} ${52 * sc},${-34 * sc} q${-24 * sc},${14 * sc} ${-34 * sc},${42 * sc} q${-6 * sc},${-10 * sc} ${-18 * sc},${-8 * sc} Z`, 'l')
      s += k.dot(x + 22 * sc, y - 18 * sc, 2.2, 'dot glow')
    }
    s += k.bolt(320, 40, 80)
    return s
  },
  train (k) {
    let s = k.sun(80, 120, 26) + k.dome(320, 40, 50, 16) + k.waves(140, 6, 13, 4)
    for (let x = 20; x < 400; x += 56) s += k.path(`M${x},220 L${x},120 M${x - 10},120 L${x + 10},120`, 'l')
    s += k.path('M0,118 L400,118', 'l')
    for (let i = 0; i < 6; i++) {
      const x = 380 - i * 58
      s += k.path(`M${x},116 L${x},96 L${x - 50},96 L${x - 50},116`, 'l')
      s += k.path(`M${x - 14},96 l4,-12 l4,12 M${x - 34},96 l3,-9 l3,9`, 'l thin')
    }
    for (let i = 0; i < 4; i++) s += k.path(`M${380 - i * 7},96 q-14,-26 -28,0`, 'l thin')
    s += k.path('M330,80 L230,20', 'l thick')
    return s
  },
  mycel (k) {
    let s = ''
    for (let i = 0; i < 7; i++) s += k.branch(k.rnd(0, 400), k.rnd(0, 220), k.rnd(0, Math.PI * 2), 34, 5, 'g')
    for (let i = 0; i < 26; i++) s += k.dot(k.rnd(0, 400), k.rnd(0, 220), k.rnd(0.8, 2.4), 'dot glow tw')
    s += k.figure(200, 160, 40, 'l', false)
    return s
  },
  green (k) {
    let s = ''
    let d = 'M0,26'
    for (let x = 0; x <= 400; x += 40) d += ` Q${x + 20},${k.rnd(30, 44)} ${x + 40},26`
    s += k.path(d, 'l') + k.waves(4, 2, 9, 4)
    for (let i = 0; i < 5; i++) {
      const x = 40 + i * 80 + k.rnd(-20, 20); const w = k.rnd(10, 22)
      s += k.path(`M${x - w},220 C${x - w * 0.6},150 ${x - w * 0.4},90 ${x - w * 0.3},30 M${x + w},220 C${x + w * 0.6},150 ${x + w * 0.4},90 ${x + w * 0.3},30`, 'l')
      s += k.path(`M${x},120 q-30,-10 -50,-30 M${x},90 q26,-8 44,-26`, 'l thin')
    }
    s += k.path('M0,196 C90,170 160,214 240,190 S360,170 400,182', 'g') + k.path('M0,210 C100,186 170,222 250,204 S360,190 400,198', 'g thin')
    for (let i = 0; i < 4; i++) { const x = k.rnd(60, 340); s += k.path(`M${x},30 L${x - 30},200 M${x + 24},30 L${x + 10},200`, 'g beam') }
    s += k.stars(6, 120)
    return s
  },
  mother (k) {
    let s = ''
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2
      s += k.path(`M200,70 Q${200 + Math.cos(a) * 20},${70 + Math.sin(a) * 34} ${200 + Math.cos(a) * 34},${70 + Math.sin(a) * 40}`, 'v thin')
    }
    s += k.path('M200,104 C190,130 160,150 80,140 M200,104 C210,130 240,150 320,140', 'v')
    s += k.path('M200,104 C186,150 170,190 150,220 M200,104 C214,150 230,190 250,220', 'v')
    for (let i = 0; i < 18; i++) s += k.path(`M${k.rnd(160, 240)},${k.rnd(110, 150)} Q${k.rnd(100, 300)},${k.rnd(150, 200)} ${k.rnd(60, 340)},220`, 'v thin')
    s += k.circle(200, 128, 5, 'g pl') + k.dot(200, 128, 3, 'dot glow pl')
    for (let i = 0; i < 20; i++) s += k.dot(k.rnd(0, 400), k.rnd(0, 220), k.rnd(0.6, 1.8), 'dot violet tw')
    return s
  },
  hold (k) {
    let s = k.path('M0,14 Q200,-6 400,14', 'l')
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 43 + k.rnd(-6, 6); const y = k.rnd(70, 140)
      s += k.path(`M${x},10 L${x},${y - 26}`, 'g thin') + k.ellipse(x, y, 12, 26, 'g') + k.circle(x, y - 10, 4, 'l thin') + k.path(`M${x - 4},${y + 14} q4,-20 8,0`, 'l thin')
    }
    s += k.figure(200, 216, 44, 'l', false) + k.waves(200, 1, 8, 3, 'g')
    return s
  },
  veins (k) {
    let s = ''
    for (let i = 0; i < 5; i++) { const w = 380 - i * 66; const h = 210 - i * 34; s += k.path(`M${200 - w / 2},220 L${200 - w / 2},${220 - h * 0.6} Q200,${220 - h * 1.15} ${200 + w / 2},${220 - h * 0.6} L${200 + w / 2},220`, 'l') }
    for (let i = 0; i < 30; i++) { const x = k.rnd(40, 360); s += k.path(`M${x},${k.rnd(10, 50)} Q${x + k.rnd(-6, 6)},110 ${x + k.rnd(-3, 3)},${k.rnd(150, 210)}`, 'g thin') }
    for (let i = 0; i < 18; i++) s += k.dot(k.rnd(40, 360), k.rnd(30, 200), k.rnd(1, 2.2), 'dot glow tw')
    s += k.figure(200, 214, 30, 'l', false)
    return s
  },
  xera (k) {
    let s = ''
    for (let i = 0; i < 17; i++) {
      const a = Math.PI * (0.05 + 0.9 * i / 16)
      s += k.path(`M200,120 Q${200 - Math.cos(a) * 60},${120 - Math.sin(a) * 40} ${200 - Math.cos(a) * 130},${200 - Math.sin(a) * 160}`, 'l thin')
    }
    s += k.path('M168,220 L190,96 Q200,86 210,96 L232,220', 'l') + k.circle(200, 76, 14, 'l')
    s += k.path('M184,64 L188,44 L194,60 L200,36 L206,60 L212,44 L216,64', 'l')
    s += k.dot(195, 76, 2.2, 'dot silver pl') + k.dot(205, 76, 2.2, 'dot silver pl')
    for (let i = 0; i < 8; i++) { const x = i < 4 ? k.rnd(10, 110) : k.rnd(290, 390); s += k.path(`M${x},220 L${x + k.rnd(-8, 8)},${k.rnd(120, 170)} l6,10 M${x + 4},200 l14,-30`, 'g thin') }
    return s
  },
  tuning (k) {
    let s = k.path('M200,214 L200,130 M200,130 C178,130 178,110 178,40 M200,130 C222,130 222,110 222,40', 'l thick')
    for (let i = 1; i <= 5; i++) s += k.path(`M${170 - i * 18},${60 - i * 2} q-12,30 0,60 M${230 + i * 18},${60 - i * 2} q12,30 0,60`, 'g thin', `opacity="${1 - i * 0.15}"`)
    for (let i = 0; i < 12; i++) s += k.dot(k.rnd(20, 380), k.rnd(10, 210), k.rnd(0.7, 1.6), 'dot glow tw')
    return s
  },
  score (k) {
    let s = k.dome(200, 50, 150, 36)
    for (let i = 0; i < 5; i++) s += k.path(`M20,${120 + i * 12} Q200,${110 + i * 12} 380,${120 + i * 12}`, 'l thin')
    for (let i = 0; i < 7; i++) {
      const x = 60 + i * 44; const y = 166 - i * 7
      s += k.ellipse(x, y, 7, 5, 'g', `transform="rotate(-20 ${x} ${y})"`) + k.path(`M${x + 6},${y - 2} L${x + 6},${y - 34}`, 'g thin')
    }
    return s
  },
  compass (k) {
    let s = k.circle(200, 112, 96, 'l') + k.circle(200, 112, 84, 'l thin') + k.circle(200, 112, 30, 'g')
    let d = ''
    for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; const r0 = i % 8 === 0 ? 70 : 78; d += `M${r1(200 + Math.cos(a) * r0)},${r1(112 + Math.sin(a) * r0)} L${r1(200 + Math.cos(a) * 84)},${r1(112 + Math.sin(a) * 84)} ` }
    s += k.path(d, 'l thin')
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const L = i % 2 ? 40 : 66; s += k.path(`M200,112 L${r1(200 + Math.cos(a - 0.12) * 16)},${r1(112 + Math.sin(a - 0.12) * 16)} L${r1(200 + Math.cos(a) * L)},${r1(112 + Math.sin(a) * L)} L${r1(200 + Math.cos(a + 0.12) * 16)},${r1(112 + Math.sin(a + 0.12) * 16)} Z`, 'l thin') }
    s += k.group(k.path('M200,30 L208,112 L200,196 L192,112 Z', 'g thick'), 'needle')
    return s
  },
  archive (k) {
    let s = ''
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 43; const h = k.rnd(60, 150); const y = 210 - h
      s += k.path(`M${x - 12},210 L${x - 12},${y} L${x},${y - 14} L${x + 12},${y} L${x + 12},210`, i === 4 ? 'g' : 'l')
    }
    let d = 'M0,40'
    for (let x = 0; x <= 400; x += 10) d += ` L${x},${r1(40 + Math.sin(x * 0.08) * 12 * Math.sin(x * 0.012))}`
    s += k.path(d, 'g') + k.stars(10, 30)
    return s
  },
  chorus (k) {
    let s = ''
    const node = (i, j) => [40 + i * 40 + Math.sin(j) * 4, 26 + j * 30 + Math.cos(i * 0.7) * 6 - Math.sin(i / 8 * Math.PI) * 14]
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 5; j++) {
        const [x, y] = node(i, j)
        if (i < 8) { const [x2, y2] = node(i + 1, j); s += k.path(`M${r1(x)},${r1(y)} L${r1(x2)},${r1(y2)}`, 'l thin') }
        if (j < 4) { const [x2, y2] = node(i, j + 1); s += k.path(`M${r1(x)},${r1(y)} L${r1(x2)},${r1(y2)}`, 'l thin') }
        if (k.R() < 0.85) s += k.dot(x, y, 3, 'dot glow pl')
      }
    }
    s += k.circle(200, 10, 8, 'g pl') + k.dot(200, 10, 5, 'dot warm pl')
    s += k.path('M176,220 L190,186 L186,170 M224,220 L210,186 L214,170', 'l') + k.circle(200, 176, 9, 'l') + k.path('M190,180 L168,150 M210,180 L232,150', 'l')
    return s
  },
  storm (k) {
    let s = k.group(k.dome(200, 118, 140, 70) + k.city(200, 118, 140, 70, 22) + k.veinsIn(200, 118, 140, 70, 7) + k.tentacles(200, 118, 136, 16, 80), '', 'transform="rotate(8 200 118)"')
    s += k.bolt(80, 0, 150) + k.bolt(320, 0, 120) + k.bolt(250, 0, 60)
    for (let i = 0; i < 26; i++) { const x = k.rnd(0, 420); const y = k.rnd(0, 200); s += k.path(`M${r1(x)},${r1(y)} l-10,22`, 'l thin rain') }
    return s
  },
  kite (k) {
    let s = k.dome(300, 36, 110, 30) + k.tentacles(300, 36, 106, 12, 40)
    s += k.path('M150,70 L190,120 L150,190 L110,120 Z M150,70 L150,190 M110,120 L190,120', 'l')
    s += k.path('M150,190 q-20,16 0,30 q20,14 -4,20', 'g thin') + k.path('M150,120 L20,220', 'l thin')
    s += k.figure(150, 132, 22, 'l', false) + k.bolt(240, 60, 110) + k.waves(190, 3, 10, 4)
    return s
  },
  zenith (k) {
    let s = k.stars(46, 200)
    s += k.path('M-40,220 Q200,130 440,220', 'g thick') + k.path('M-40,226 Q200,142 440,226', 'l thin')
    s += k.ellipse(300, 56, 64, 20, 'l') + k.ellipse(300, 56, 72, 24, 'l thin') + k.path('M236,56 L364,56 M300,36 L300,76 M256,42 L344,70 M344,42 L256,70', 'l thin')
    s += k.circle(300, 56, 6, 'g pl')
    s += k.dome(140, 140, 50, 26) + k.tentacles(140, 140, 48, 8, 34)
    return s
  },
  champion (k) {
    let s = k.waves(196, 2, 10, 3) + k.path('M0,176 L400,176', 'l')
    for (let x = 30; x < 400; x += 90) s += k.path(`M${x},220 L${x},176`, 'l thin')
    // широка фигура с ръце, разперени за хватка
    s += k.path('M160,176 L170,120 Q200,98 230,120 L240,176', 'l thick') + k.circle(200, 92, 15, 'l')
    s += k.path('M172,124 Q140,118 120,140 L112,160 M228,124 Q260,118 280,140 L288,160', 'l thick')
    s += k.path('M186,88 L214,88', 'l thin') + k.path('M150,100 l-10,-12 M250,100 l10,-12', 'g thin')
    for (let i = 0; i < 10; i++) s += k.dot(k.rnd(20, 380), k.rnd(20, 80), k.rnd(0.6, 1.4), 'dot warm tw')
    return s
  },
  fogeater (k) {
    let s = ''
    for (let i = 0; i < 9; i++) {
      const r = 20 + i * 12
      s += k.path(`M${200 - r},${120} A${r},${r * 0.7} 0 1 1 ${200 + r},${120 + k.rnd(-6, 6)}`, i < 3 ? 'g' : 'l thin', `opacity="${(1 - i * 0.08).toFixed(2)}"`)
    }
    s += k.circle(200, 120, 14, 'v pl')
    for (let x = 0; x < 400; x += 60) s += k.path(`M${x},220 L${x + k.rnd(-10, 10)},180`, 'l thin')
    s += k.path('M0,180 L400,180', 'l') + k.waves(196, 2, 9, 4)
    return s
  },
  beast (k) {
    let s = k.path('M80,200 C90,150 140,120 200,122 C260,124 300,150 318,200', 'l thick')
    s += k.path('M110,200 L112,220 M150,206 L150,220 M260,206 L262,220 M296,200 L300,220', 'l')
    s += k.path('M300,150 Q330,130 336,108 Q330,96 318,100', 'l') + k.dot(326, 108, 2.2, 'dot glow pl')
    s += k.branch(330, 100, -1.9, 26, 4, 'g') + k.branch(320, 98, -1.3, 24, 4, 'g')
    for (let i = 0; i < 14; i++) { const x = k.rnd(110, 300); s += k.path(`M${x},${k.rnd(128, 140)} q4,10 -2,20`, 'g thin') }
    s += k.path('M0,206 C80,196 160,214 240,204 S360,198 400,204', 'l thin')
    for (let i = 0; i < 5; i++) { const x = k.rnd(10, 390); s += k.path(`M${x},206 C${x - 6},150 ${x + 4},80 ${x - 2},20`, 'l thin', 'opacity=".5"') }
    return s
  },
  freewind (k) {
    let s = k.sun(200, 220, 40, 22)
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.1 + 0.8 * i / 8)
      s += k.path(`M200,110 Q${r1(200 + Math.cos(a) * 40)},${r1(110 - Math.sin(a) * 70)} ${r1(200 + Math.cos(a) * 110)},${r1(110 - Math.sin(a) * 90)} Q${r1(200 + Math.cos(a) * 60)},${r1(110 - Math.sin(a) * 30)} 200,110`, 'l')
    }
    s += k.circle(200, 110, 10, 'g pl')
    for (let i = 0; i < 7; i++) { const x = k.rnd(30, 370); const y = k.rnd(20, 90); s += k.path(`M${r1(x)},${r1(y)} q6,-6 12,0 q6,-6 12,0`, 'l thin') }
    s += k.waves(170, 3, 12, 4, 'g')
    return s
  }
}

export function renderArt (name, seed = 7) {
  const fn = ARTS[name] || ARTS.citadel
  return fn(makeKit(seed))
}
export { W as ART_W, H as ART_H }
