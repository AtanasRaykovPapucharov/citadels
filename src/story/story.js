// ═══════════════════════════════════════════════════════════════════
//  ЦИТАДЕЛИ НА ВЯТЪРА — сглобяване на историята
//  Всеки текст е двуезичен: t('български', 'English')
//  Абзац:   t(...) | [s => условие, t(...)] | { oneOf: [t(...), t(...)] }
//  Избор:   { text, to | check | random | battle | puzzle, fx, if, req, icon, sfx, hint }
//  Възел:   { scene, art, title, text, fx, choices, timer, compass, chapter, redirect, ending, event }
// ═══════════════════════════════════════════════════════════════════
import { t } from './t'
import act1 from './nodes/act1'
import orin from './nodes/orin'
import rust from './nodes/rust'
import fog from './nodes/fog'
import citadel from './nodes/citadel'
import act3 from './nodes/act3'
import endings from './nodes/endings'
import events, { EVENT_ZONES } from './nodes/events'

export const has = (s, item) => s.items.includes(item)
export const START = 'prolog'
export { EVENT_ZONES }

export const NODES = { ...act1, ...orin, ...rust, ...fog, ...citadel, ...act3, ...endings, ...events }

const ZONE = {
  sky_flight: 'sky', night_flight: 'sky', storm_night: 'sky', storm: 'sky', underbelly: 'sky',
  fog_deep: 'fog', fog_mother: 'fog', green_world: 'fog', fog_rise: 'fog',
  inside: 'citadel', inside_alarm: 'citadel', veins: 'citadel', garden: 'citadel', garden_night: 'citadel', archive: 'citadel',
  rust_rail: 'rust', green_peek: 'rust'
}
export const sceneZone = (scene) => ZONE[scene] || 'none'

export const COMPASS_GENERIC = [
  t('Стрелката сочи теб. Неприятно е.', 'The needle points at you. It’s unpleasant.'),
  t('Стрелката се върти бавно, като часовник, който брои нещо, което не е време.', 'The needle turns slowly, like a clock counting something that isn’t time.'),
  t('Стрелката сочи там, откъдето дойде. Може би си изгубила нещо по пътя.', 'The needle points back the way you came. Perhaps you lost something on the road.'),
  t('Стрелката сочи нагоре. Винаги нагоре, когато Тео е наблизо.', 'The needle points up. Always up, when Theo is near.'),
  t('Стрелката трепери. Компасът се страхува — значи и ти трябва.', 'The needle trembles. The compass is afraid — so you should be too.')
]
export const COMPASS_LIES = [
  t('Стрелката сочи наляво. Уверено. Твърде уверено.', 'The needle points left. Confidently. Too confidently.'),
  t('Стрелката сочи право напред. Звучи като покана. Звучи като капан.', 'The needle points straight ahead. It feels like an invitation. It feels like a trap.'),
  t('Стрелката сочи надолу и се усмихва. Компасите не се усмихват.', 'The needle points down and smiles. Compasses don’t smile.')
]
