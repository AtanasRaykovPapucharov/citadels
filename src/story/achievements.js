// ═══════════════════════════════════════════════════════════════════
//  Постижения. Проверяват се при ключови моменти (trig):
//  'step' (всеки избор), 'roll' (data = хвърленото число), 'battle' (data = 'win'),
//  'puzzle' (data = { type, result }), 'compass_lie', 'ending' (data = id на финала),
//  'checkpoint' (продължаване след смърт).
//  ctx = { g: играта (store), m: мета (store), trig, data }
// ═══════════════════════════════════════════════════════════════════
import { t } from './t'
import { ENDINGS, CODEX } from './lore'

const goodEnd = (c) => c.trig === 'ending' && c.data !== 'lost'

export const ACHIEVEMENTS = {
  first_win: {
    icon: 'swords', title: t('Първа кръв', 'First Blood'),
    desc: t('Спечели първата си битка.', 'Win your first battle.'),
    test: c => c.trig === 'battle' && c.data === 'win'
  },
  warrior: {
    icon: 'military_tech', title: t('Буреносна', 'Stormborn'),
    desc: t('Спечели три битки в една игра.', 'Win three battles in a single run.'),
    test: c => c.g.battlesWon >= 3
  },
  unarmed: {
    icon: 'spa', title: t('Без оръжие', 'Unarmed'),
    desc: t('Стигни до финал, различен от смъртта, без да спечелиш нито една битка.', 'Reach an ending other than death without winning a single battle.'),
    test: c => goodEnd(c) && c.g.battlesWon === 0
  },
  twelve: {
    icon: 'casino', title: t('Дванайсет', 'Twelve'),
    desc: t('Хвърли 12 на зара.', 'Roll a 12.'),
    test: c => c.trig === 'roll' && c.data === 12
  },
  one: {
    icon: 'heart_broken', title: t('Единица', 'Snake Eye'),
    desc: t('Хвърли 1 на зара.', 'Roll a 1.'),
    test: c => c.trig === 'roll' && c.data === 1
  },
  reflex: {
    icon: 'bolt', title: t('Светкавица', 'Lightning Reflexes'),
    desc: t('Улучи точния момент.', 'Hit the exact moment.'),
    test: c => c.trig === 'puzzle' && c.data.type === 'timing' && c.data.result === 'pass'
  },
  pitch: {
    icon: 'music_note', title: t('Абсолютен слух', 'Perfect Pitch'),
    desc: t('Реши песенен пъзел.', 'Solve a song puzzle.'),
    test: c => c.trig === 'puzzle' && c.data.type === 'song' && c.data.result === 'pass'
  },
  echoes: {
    icon: 'diamond', title: t('Застинала песен', 'Frozen Song'),
    desc: t('Събери три ехота в една игра.', 'Gather three echoes in a single run.'),
    test: c => c.g.echoes >= 3
  },
  satchel: {
    icon: 'backpack', title: t('Пълна торба', 'Full Satchel'),
    desc: t('Носи пет предмета едновременно.', 'Carry five items at once.'),
    test: c => c.g.items.length >= 5
  },
  liar: {
    icon: 'explore', title: t('Лъжливата стрелка', 'The Lying Needle'),
    desc: t('Нека компасът те излъже.', 'Let the compass lie to you.'),
    test: c => c.trig === 'compass_lie'
  },
  brink: {
    icon: 'favorite', title: t('На косъм', 'By a Hair'),
    desc: t('Стигни до финал, различен от смъртта, след като Дъхът ти е падал до 1.', 'Reach an ending other than death after your Breath has fallen to 1.'),
    test: c => goodEnd(c) && c.g.minDah <= 1
  },
  untouched: {
    icon: 'shield', title: t('Недокосната', 'Untouched'),
    desc: t('Стигни до финал, без Дъхът ти да падне под 5.', 'Reach an ending without your Breath ever dropping below 5.'),
    test: c => goodEnd(c) && c.g.minDah >= 5
  },
  tailwind: {
    icon: 'flight', title: t('Попътен вятър', 'Tailwind'),
    desc: t('Стигни до финал, различен от смъртта, с не повече от 9 избора.', 'Reach an ending other than death in 9 choices or fewer.'),
    test: c => goodEnd(c) && c.g.history.length <= 9
  },
  wanderer: {
    icon: 'travel_explore', title: t('Скитница', 'Wanderer'),
    desc: t('Преживей 8 различни случайни събития, във всичките си игри.', 'Live through 8 different random events, across all your runs.'),
    test: c => (c.m.eventsSeen || []).length >= 8
  },
  phoenix: {
    icon: 'local_fire_department', title: t('Отново', 'Once More'),
    desc: t('Продължи от контролна точка след смърт.', 'Continue from a checkpoint after death.'),
    test: c => c.trig === 'checkpoint'
  },
  chronicler: {
    icon: 'menu_book', title: t('Летописец', 'Chronicler'),
    desc: t('Открий половината кодекс.', 'Discover half of the codex.'),
    test: c => c.m.codex.length >= Math.ceil(Object.keys(CODEX).length / 2)
  },
  keeper: {
    icon: 'auto_stories', title: t('Пазител на паметта', 'Keeper of Memory'),
    desc: t('Открий целия кодекс.', 'Discover the whole codex.'),
    test: c => Object.keys(CODEX).every(k => c.m.codex.includes(k))
  },
  three_roads: {
    icon: 'flare', title: t('Три пътя', 'Three Roads'),
    desc: t('Открий три финала.', 'Discover three endings.'),
    test: c => Object.keys(c.m.endings).filter(k => ENDINGS[k]).length >= 3
  },
  every_wind: {
    icon: 'all_inclusive', title: t('Всички ветрове', 'Every Wind'),
    desc: t('Открий всички финали.', 'Discover every ending.'),
    test: c => Object.keys(ENDINGS).every(k => c.m.endings[k])
  }
}
