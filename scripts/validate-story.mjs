// Проверка на историята: липсващи връзки, преводи, достижимост и баланс на битките.
// Употреба: npm run validate [-- smart]
import { build } from 'esbuild'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const out = mkdtempSync(join(tmpdir(), 'citadels-'))
await build({ entryPoints: ['src/story/story.js', 'src/story/battle.js', 'src/story/lore.js', 'src/story/achievements.js'], bundle: true, format: 'esm', outdir: out, logLevel: 'warning' })
const { NODES, START, EVENT_ZONES, sceneZone } = await import(join(out, 'story.js'))
const { createBattle, act } = await import(join(out, 'battle.js'))
const { QUESTS, ITEMS, CODEX, ENDINGS, ENDING_HINTS } = await import(join(out, 'lore.js'))
const { ACHIEVEMENTS } = await import(join(out, 'achievements.js'))
const ICONS = new Set(JSON.parse(readFileSync('src/css/fonts/icons.json', 'utf8')))
const ids = new Set(Object.keys(NODES)); const errs = []
const tg = c => [c.to, c.check?.pass, c.check?.fail, ...(c.random || []).map(r => r.to), c.battle?.win, c.battle?.lose, c.battle?.flee, c.puzzle?.pass, c.puzzle?.fail].filter(Boolean)
let wbg = 0, wen = 0
for (const [id, n] of Object.entries(NODES)) {
  if (!n.ending && !n.choices?.length) errs.push('no choices ' + id)
  for (const c of n.choices || []) {
    for (const x of tg(c)) if (x !== '@after' && !ids.has(x)) errs.push(`${id} -> ${x}`)
    if (!c.text?.en) errs.push('choice no en ' + id)
    if (c.req && !c.req.label?.en) errs.push('req en ' + id)
    if (c.fx?.quest) for (const q of Object.keys(c.fx.quest)) if (!QUESTS[q]) errs.push('quest ' + q)
  }
  if (n.timer && n.timer.to !== '@after' && !ids.has(n.timer.to)) errs.push('timer ' + id)
  if (!n.title?.en) errs.push('title en ' + id)
  for (const p of n.text) { const v = Array.isArray(p) ? p[1] : p.oneOf ? p.oneOf[0] : p; if (!v?.en || !v?.bg) errs.push('para lang ' + id); else { wbg += v.bg.split(/\s+/).length; wen += v.en.split(/\s+/).length } }
  if (n.fx?.quest) for (const q of Object.keys(n.fx.quest)) if (!QUESTS[q]) errs.push('quest ' + q)
}
for (const z of Object.values(EVENT_ZONES)) for (const e of z) if (!ids.has(e)) errs.push('event ' + e)
// всяка иконка трябва да е в изрязания шрифт (иначе: npm run icons)
const icon = (where, name) => { if (name && !ICONS.has(name)) errs.push(`icon "${name}" (${where}) не е в шрифта - пусни npm run icons`) }
for (const [id, n] of Object.entries(NODES)) for (const c of n.choices || []) icon(id, c.icon)
for (const [k, v] of Object.entries({ ...ITEMS, ...CODEX, ...QUESTS, ...ENDINGS, ...ACHIEVEMENTS })) icon(k, v.icon)
for (const k of Object.keys(ENDINGS)) if (!ENDING_HINTS[k]?.en || !ENDING_HINTS[k]?.bg) errs.push('hint ' + k)
for (const [k, a] of Object.entries(ACHIEVEMENTS)) if (!a.title?.en || !a.desc?.bg || typeof a.test !== 'function') errs.push('achievement ' + k)
console.log('nodes', ids.size, 'errors', errs.slice(0, 20), 'words bg', wbg, 'en', wen)

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
function mk () {
  const s = { dah: 6, glas: 3, syanka: 0, orin: 0, echoes: 0, items: [], flags: {}, quests: {}, after: null, seen: [], lastEv: 0, turn: 0 }
  s.applyFx = (f) => { if (!f) return; for (const k of ['dah', 'glas', 'syanka']) if (f[k]) s[k] = clamp(s[k] + f[k], 0, 10); for (const a of f.add || []) if (!s.items.includes(a)) s.items.push(a); for (const r of f.remove || []) s.items = s.items.filter(x => x !== r); Object.assign(s.flags, f.set || {}); if (f.echo) s.echoes += f.echo }
  return s
}
const strat = process.argv[2] || 'random'
const ends = {}, visited = {}, battles = {}; let stuck = 0; const lens = []; let evCount = 0
for (let g = 0; g < 5000; g++) {
  const s = mk(); let id = START, steps = 0
  const enter = (nid) => { if (nid === '@after') nid = s.after; const n = NODES[nid]; if (!n) { console.log('BAD', nid); return } if (!n.event) s.after = null; id = nid; s.turn++; visited[nid] = (visited[nid] || 0) + 1; s.applyFx(n.fx); (n.redirectFx || []).forEach(r => { if (r.if(s)) s.applyFx(r.fx) }); if (n.redirect) { const r = n.redirect.find(x => x.if(s)); if (r) return enter(r.to) } if (s.dah <= 0 && !n.ending) return enter('end_lost') }
  const maybeEv = (to) => { if (to === '@after') to = s.after; const t = NODES[to], cur = NODES[id]; if (!t || t.ending || t.chapter || t.noEvent || t.event || cur.event) return to; if (s.turn < 4 || s.turn - s.lastEv < 4) return to; const pool = (EVENT_ZONES[t.zone || sceneZone(t.scene)] || []).filter(e => !s.seen.includes(e) && (!NODES[e].eventIf || NODES[e].eventIf(s))); if (!pool.length || Math.random() > 0.24) return to; const e = pool[Math.floor(Math.random() * pool.length)]; s.after = to; s.seen.push(e); s.lastEv = s.turn; evCount++; return e }
  enter(START)
  while (!NODES[id].ending && steps < 300) {
    steps++; const n = NODES[id]
    const ch = n.choices.filter(c => !c.if || c.if(s)).filter(c => !c.req || c.req.test(s))
    if (!ch.length) { stuck++; console.log('STUCK', id); break }
    let to, f; const c = ch[Math.floor(Math.random() * ch.length)]
    if (n.timer && Math.random() < 0.1) { to = n.timer.to; f = n.timer.fx } else if (c.check) { const roll = 1 + Math.floor(Math.random() * 12); const tot = roll + s[c.check.stat] + (c.check.bonus ? c.check.bonus(s) : 0); let ok = tot >= c.check.dc; if (roll == 12) ok = true; if (roll == 1) ok = false; to = ok ? c.check.pass : c.check.fail; f = ok ? c.check.passFx : c.check.failFx } else if (c.random) { const o = c.random.map(r => ({ ...r, w: typeof r.w === 'function' ? r.w(s) : r.w })); let r = Math.random() * o.reduce((a, b) => a + b.w, 0); let p = o[o.length - 1]; for (const x of o) { r -= x.w; if (r <= 0) { p = x; break } } to = p.to; f = p.fx } else if (c.battle) {
      const b = createBattle(c.battle.enemy); let k = 0
      while (!b.over && k < 60) {
        k++
        let a
        if (strat === 'smart') {
          const mv = b.def.moves[b.intent]
          if (mv && mv.kind === 'heavy') a = 'dodge'
          else if (b.def.immune?.includes('strike')) a = 'song'
          else a = (s.glas + 1 >= b.def.songDc - 6 && b.def.songDc <= b.def.strikeDc) ? 'song' : 'strike'
        } else { const acts = ['strike', 'song', 'dodge']; a = b.def.immune?.includes('strike') ? 'song' : acts[Math.floor(Math.random() * acts.length)] }
        act(b, s, a)
      }
      battles[c.battle.enemy] = battles[c.battle.enemy] || { win: 0, lose: 0, flee: 0, rounds: 0 }; battles[c.battle.enemy][b.over || 'lose']++; battles[c.battle.enemy].rounds += b.round
      const r = b.over || 'lose'; to = r === 'win' ? c.battle.win : r === 'flee' ? c.battle.flee : c.battle.lose; f = r === 'win' ? c.battle.winFx : r === 'flee' ? c.battle.fleeFx : c.battle.loseFx
      if (r === 'lose' && to !== 'end_lost' && s.dah <= 0) s.dah = 1
    } else if (c.puzzle) { const ok = Math.random() < 0.6; to = ok ? c.puzzle.pass : c.puzzle.fail; f = ok ? c.puzzle.passFx : c.puzzle.failFx } else to = c.to
    s.applyFx(c.fx); s.applyFx(f); enter(maybeEv(to))
  }
  ends[NODES[id].ending] = (ends[NODES[id].ending] || 0) + 1; lens.push(steps)
}
console.log(ends); console.log('stuck', stuck, 'unvisited', [...ids].filter(i => !visited[i]), 'events/game', (evCount / 5000).toFixed(2))
for (const [k, v] of Object.entries(battles)) { const tot = v.win + v.lose + v.flee; console.log(k.padEnd(9), 'win%', Math.round(v.win / tot * 100), 'avgRounds', (v.rounds / tot).toFixed(1)) }
lens.sort((a, b) => a - b); console.log('steps median', lens[lens.length >> 1], 'max', lens[lens.length - 1])
