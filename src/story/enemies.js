// ═══════════════════════════════════════════════════════════════════
//  Врагове за походовите битки.
//  moves: kind = attack | heavy (обявява се предварително) | drain | heal | shadow | guard
//  pattern: редът на ходовете (с ~20% случайно отклонение)
// ═══════════════════════════════════════════════════════════════════
import { t } from './t'

export const ENEMIES = {
  tentacle: {
    name: t('Пипалото на Аурелия', 'Aurelia’s Tentacle'), art: 'tendril', hp: 6,
    strikeDc: 8, songDc: 11, strikeDmg: 2,
    intro: t('Пипалото се увива около Тео и тегли нагоре. Имаш нож. Имаш секунди.', 'The tentacle coils around Theo and pulls upward. You have a knife. You have seconds.'),
    moves: {
      squeeze: { kind: 'attack', dmg: 1, label: t('Стиска', 'Squeeze') },
      lift: { kind: 'heavy', dmg: 2, label: t('Издърпване', 'Yank'), telegraph: t('Опъва се за рязко издърпване!', 'Tenses for a violent yank!') },
      numb: { kind: 'drain', stat: 'glas', n: 1, label: t('Пее през Тео', 'Sings through Theo') }
    },
    pattern: ['squeeze', 'numb', 'lift']
  },
  swarm: {
    name: t('Ятото сърпокрили', 'Sickle-wing Swarm'), art: 'sickle', hp: 9,
    strikeDc: 9, songDc: 8, songDmg: 3, songStun: true,
    intro: t('Пет прозрачни остриета кръжат около скифа. Ловуват по слух.', 'Five transparent blades circle the skiff. They hunt by sound.'),
    moves: {
      claw: { kind: 'attack', dmg: 1, label: t('Нокти', 'Talons') },
      dive: { kind: 'heavy', dmg: 3, label: t('Гмуркане', 'Dive'), telegraph: t('Свиват криле за гмуркане!', 'They fold their wings to dive!') },
      circle: { kind: 'guard', label: t('Кръжат', 'Circling') }
    },
    pattern: ['claw', 'circle', 'dive', 'claw']
  },
  scouts: {
    name: t('Сърпокрили-съгледвачи', 'Sickle-wing Scouts'), art: 'sickle', hp: 5,
    strikeDc: 8, songDc: 7, songDmg: 3, songStun: true, fleeDc: 9,
    intro: t('Три съгледвача се отделят от облака и те усещат.', 'Three scouts peel away from the cloud and sense you.'),
    moves: {
      claw: { kind: 'attack', dmg: 1, label: t('Нокти', 'Talons') },
      dive: { kind: 'heavy', dmg: 2, label: t('Гмуркане', 'Dive'), telegraph: t('Свиват криле!', 'Wings folding!') }
    },
    pattern: ['claw', 'dive']
  },
  janek: {
    name: t('Железния Янек', 'Iron Janek'), art: 'champion', hp: 8,
    strikeDc: 10, songDc: 12, strikeDmg: 2,
    intro: t('Янек е широк колкото врата, с ръце, покрити с белези от харпуни. Ухилва се. Ръждивите вият.', 'Janek is as wide as a door, arms scarred by harpoon ropes. He grins. The Rustfolk howl.'),
    moves: {
      punch: { kind: 'attack', dmg: 1, label: t('Юмрук', 'Punch') },
      slam: { kind: 'heavy', dmg: 3, label: t('Тръшване', 'Slam'), telegraph: t('Хваща те за колана — ще те тръшне!', 'He grabs your belt — he’s going to slam you!') },
      taunt: { kind: 'guard', label: t('Перчи се', 'Shows off') }
    },
    pattern: ['punch', 'taunt', 'slam', 'punch']
  },
  fogeater: {
    name: t('Мъглоядът', 'The Fog-eater'), art: 'fogeater', hp: 12,
    strikeDc: 11, songDc: 9, songDmg: 3,
    intro: t('Празнотата се надига над релсите. Въздухът тече към нея като вода към отток.', 'The emptiness rises above the rails. Air flows into it like water into a drain.'),
    moves: {
      suck: { kind: 'attack', dmg: 1, label: t('Всмукване', 'Inhale') },
      swallow: { kind: 'heavy', dmg: 3, label: t('Поглъщане', 'Swallow'), telegraph: t('Отваря се целият — ще погълне вагона!', 'It opens wide — it will swallow the car!') },
      haze: { kind: 'shadow', n: 1, label: t('Бяла мъгла', 'White haze') }
    },
    pattern: ['suck', 'haze', 'swallow']
  },
  guard: {
    name: t('Пазачът на струните', 'Warden of the Strings'), art: 'singer', hp: 8,
    strikeDc: 9, songDc: 12, strikeDmg: 2,
    intro: t('От сянката излиза Певец с копие от кост. Превръзката му е бяла и чиста. Чул те е отдавна.', 'A Singer steps out of the shadow with a bone spear. His blindfold is white and clean. He heard you long ago.'),
    moves: {
      spear: { kind: 'attack', dmg: 2, label: t('Копие', 'Spear') },
      shriek: { kind: 'drain', stat: 'glas', n: 1, label: t('Пронизителен тон', 'Piercing tone') },
      lunge: { kind: 'heavy', dmg: 3, label: t('Скок', 'Lunge'), telegraph: t('Снишава копието за скок!', 'Lowers the spear for a lunge!') }
    },
    pattern: ['spear', 'shriek', 'lunge']
  },
  patrol: {
    name: t('Патрул на Певците', 'Singer Patrol'), art: 'singer', hp: 6,
    strikeDc: 8, songDc: 11, fleeDc: 9,
    intro: t('Двама Певци. Слепи. Чуват дишането ти.', 'Two Singers. Blind. They hear your breath.'),
    moves: {
      spear: { kind: 'attack', dmg: 1, label: t('Копие', 'Spear') },
      shriek: { kind: 'drain', stat: 'glas', n: 1, label: t('Тон', 'Tone') }
    },
    pattern: ['spear', 'shriek']
  },
  vultures: {
    name: t('Мъгливите лешояди', 'Fog Vultures'), art: 'sickle', hp: 6,
    strikeDc: 8, songDc: 9, songDmg: 2, fleeDc: 8,
    intro: t('Голоши птици с размах на крилете колкото вагон. Миришат на гнило.', 'Bald birds with wingspans the length of a carriage. They smell of rot.'),
    moves: {
      peck: { kind: 'attack', dmg: 1, label: t('Кълване', 'Peck') },
      snatch: { kind: 'heavy', dmg: 2, label: t('Грабване', 'Snatch'), telegraph: t('Насочват се към торбата ти!', 'They go for your pack!') }
    },
    pattern: ['peck', 'peck', 'snatch']
  },
  beast: {
    name: t('Корнорогът', 'The Hornroot'), art: 'beast', hp: 9,
    strikeDc: 10, songDc: 9, songDmg: 2, songStun: true, fleeDc: 10,
    intro: t('Звярът е покрит с мъх, а от главата му растат клони. Не е зъл. Просто е у дома си — а ти не си.', 'The beast is draped in moss, branches growing from its skull. It isn’t evil. It is home — and you are not.'),
    moves: {
      horn: { kind: 'attack', dmg: 2, label: t('Рогове', 'Horns') },
      charge: { kind: 'heavy', dmg: 4, label: t('Атака', 'Charge'), telegraph: t('Рие с копито — ще атакува!', 'It paws the ground — it will charge!') },
      roar: { kind: 'guard', label: t('Рев', 'Roar') }
    },
    pattern: ['roar', 'horn', 'charge']
  },
  xera: {
    name: t('Матрона Ксера', 'Matron Xera'), art: 'xera', hp: 8,
    strikeDc: 99, songDc: 10, songDmg: 2, immune: ['strike'], glasLoses: true,
    intro: t('Ксера разперва ръце и Хоралът запява с нея. Това не е разговор. Това е дуел на гласове.', 'Xera spreads her arms and the Choir sings with her. This is not a conversation. It is a duel of voices.'),
    moves: {
      weight: { kind: 'drain', stat: 'glas', n: 1, label: t('Тежестта', 'The Weight') },
      crush: { kind: 'heavy', dmg: 2, stat: 'glas', label: t('Сто години', 'A Hundred Years'), telegraph: t('Хоралът се надига зад нея — ще те смаже!', 'The Choir swells behind her — she will crush you!') },
      choir: { kind: 'heal', n: 2, label: t('Хорът', 'The Choir') },
      silver: { kind: 'attack', dmg: 1, label: t('Сребърен поглед', 'Silver Gaze') }
    },
    pattern: ['weight', 'silver', 'crush', 'choir']
  }
}
