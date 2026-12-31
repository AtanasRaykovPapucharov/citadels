// СЛУЧАЙНИ СЪБИТИЯ - прекъсват пътя и после продължават към '@after'
import { t } from '../t'
const has = (s, i) => s.items.includes(i)
const EV = { event: true, act: 2, noEvent: true }
const GO = t('Продължи', 'Continue')

export default {
  // ───── небе ─────
  ev_scouts: {
    ...EV, zone: 'sky', scene: 'storm_night', art: 'sickle', title: t('Съгледвачите', 'The Scouts'), sfxEnter: 'screech',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [t('Изневиделица три сърпокрила се отделят от облака. Не са дошли за Тео. Дошли са за теб.', 'Out of nowhere three sickle-wings peel away from the cloud. They haven’t come for Theo. They’ve come for you.')],
    choices: [
      { text: t('Бий се', 'Fight'), icon: 'swords', battle: { enemy: 'scouts', win: '@after', lose: '@after', flee: '@after', winFx: { add: ['feather'] }, loseFx: { dah: 1 } } },
      { text: t('Изпей фалшив тон и се скрий в облака', 'Sing a false note and hide in the cloud'), icon: 'graphic_eq', sfx: 'song',
        check: { stat: 'glas', dc: 9, label: t('Фалшив тон', 'False Note'), pass: '@after', fail: '@after', failFx: { dah: -2 } } }
    ]
  },
  ev_star: {
    ...EV, zone: 'sky', scene: 'night_flight', art: 'zenith', title: t('Падаща звезда', 'A Falling Star'), sfxEnter: 'wonder',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [
      t('През облаците пада звезда, не точка, а цяло огнено перо, което оставя след себе си звън. Казват, че ако си пожелаеш нещо, докато звъни, Литанията те чува.',
        'A star falls through the clouds, not a point but a whole feather of fire that leaves a ringing in its wake. They say if you wish while it rings, the Litany hears you.')
    ],
    choices: [
      { text: t('Пожелай си сила', 'Wish for strength'), icon: 'air', to: '@after', fx: { dah: 2 } },
      { text: t('Пожелай си глас', 'Wish for a voice'), icon: 'graphic_eq', to: '@after', fx: { glas: 1 } },
      { text: t('Пожелай си Тео да те чуе', 'Wish that Theo could hear you'), icon: 'favorite', to: '@after', fx: { syanka: 1, compass: 1 } }
    ]
  },
  ev_airpocket: {
    ...EV, zone: 'sky', scene: 'sky_flight', art: 'kite', title: t('Въздушна яма', 'Air Pocket'), sfxEnter: 'whoosh',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [t('Въздухът под теб изчезва. Пропадаш, десет метра, двадесет, и въжето се изплъзва от ръцете ти.', 'The air beneath you vanishes. You drop, ten metres, twenty, and the rope slips through your hands.')],
    choices: [
      { text: t('Хвани въжето!', 'Grab the rope!'), icon: 'pan_tool',
        puzzle: { type: 'timing', label: t('Въжето', 'The Rope'), zone: 0.22, speed: 1.1, pass: '@after', fail: '@after', failFx: { dah: -2 } } }
    ]
  },

  // ───── мъгла ─────
  ev_spores: {
    ...EV, zone: 'fog', scene: 'fog_deep', art: 'mycel', title: t('Буря от спори', 'Spore Storm'), sfxEnter: 'swell',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [t('Нишките наоколо се свиват и после изригват, облак от светещи спори, гъст като брашно, те обгръща от всички страни.', 'The threads around you contract and then erupt, a cloud of glowing spores, thick as flour, engulfs you from every side.')],
    timer: { sec: 6, to: '@after', fx: { syanka: 2, dah: -1 }, msg: t('Вдишваш. Светът се разлива в зелено.', 'You breathe in. The world spills into green.') },
    choices: [
      { text: t('Сложи споровата маска', 'Put on the spore mask'), icon: 'masks', req: { label: t('Изисква: Спорова маска', 'Requires: Spore Mask'), test: s => has(s, 'mask') }, to: '@after' },
      { text: t('Задръж дъх и бягай', 'Hold your breath and run'), icon: 'directions_run', to: '@after', fx: { dah: -1 } },
      { text: t('Вдишай дълбоко. Нека мъглата види през теб.', 'Breathe deep. Let the fog see through you.'), icon: 'blur_on', to: '@after', fx: { syanka: 2, glas: 1 } }
    ]
  },
  ev_whisper: {
    ...EV, zone: 'fog', scene: 'fog_mother', art: 'compass', title: t('Блуждаещ глас', 'A Wandering Voice'), sfxEnter: 'whisper',
    kicker: t('Вихрово събитие', 'Whirlwind event'), eventIf: s => has(s, 'compass'),
    text: [t('Компасът започва да пее сам. Стрелката се върти, после спира, и в стъклото му за миг се отразява лице, което не е твоето.', 'The compass begins to sing on its own. The needle spins, then stops, and for a moment a face that is not yours is reflected in its glass.')],
    choices: [
      { text: t('Вслушай се', 'Listen'), icon: 'hearing', to: '@after', fx: { compass: 1, syanka: 1 } },
      { text: t('Затвори капака', 'Close the lid'), icon: 'block', to: '@after' }
    ]
  },

  // ───── цитадела ─────
  ev_patrol: {
    ...EV, zone: 'citadel', scene: 'inside_alarm', art: 'singer', title: t('Патрулът', 'The Patrol'), sfxEnter: 'heartbeat',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [t('Иззад завоя, двама Певци. Спират. Накланят глави. Чуват дишането ти.', 'Around the bend, two Singers. They stop. They tilt their heads. They hear your breath.')],
    timer: { sec: 7, to: '@after', fx: { dah: -2 }, msg: t('Колебаеш се. Копието те одрасква, преди да успееш да избягаш.', 'You hesitate. A spear grazes you before you can get away.') },
    choices: [
      { text: t('Бий се', 'Fight'), icon: 'swords', battle: { enemy: 'patrol', win: '@after', lose: '@after', flee: '@after', loseFx: { dah: 1 } } },
      { text: t('Затаи дъх и се слей със стената', 'Hold your breath and melt into the wall'), icon: 'visibility_off', random: [{ w: 2, to: '@after' }, { w: 1, to: '@after', fx: { dah: -2 } }] },
      { text: t('„Матроната ме вика.“ (с чужд глас)', '“The Matron is calling me.” (in a borrowed voice)'), icon: 'theater_comedy',
        check: { stat: 'glas', dc: 10, label: t('Блъф', 'Bluff'), pass: '@after', fail: '@after', failFx: { dah: -2 } } }
    ]
  },
  ev_child: {
    ...EV, zone: 'citadel', scene: 'inside', art: 'hold', title: t('Изгубеното дете', 'The Lost Child'),
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [t('В една ниша седи момченце на шест, с пижама от Кулата Ибис и бели от сън мигли. Изпаднало е от пашкула си. Гледа те и не плаче, още не знае как.', 'In an alcove sits a six-year-old boy in Ibis Tower pyjamas, eyelashes white with sleep. He has fallen from his cocoon. He watches you and doesn’t cry, he doesn’t know how yet.')],
    choices: [
      { text: t('Вземи го на гръб, макар и да е тежко', 'Carry him on your back, heavy as he is'), icon: 'child_care', to: '@after', fx: { dah: -1, echo: 1, set: { saved_child: true } } },
      { text: t('Покажи му пътя към трюма и продължи', 'Show him the way to the hold and move on'), icon: 'follow_the_signs', to: '@after', fx: { glas: 1 } }
    ]
  },
  ev_vein: {
    ...EV, zone: 'citadel', scene: 'veins', art: 'veins', title: t('Пукнатата вена', 'A Burst Vein'), sfxEnter: 'impact',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [t('Вената пред теб се издува, издува, и се пука. Струя светещ газ изригва към лицето ти.', 'The vein ahead swells, swells, and bursts. A jet of glowing gas erupts toward your face.')],
    choices: [
      { text: t('Отскочи в точния момент', 'Dodge at the exact moment'), icon: 'directions_run',
        puzzle: { type: 'timing', label: t('Отскок', 'Dodge'), zone: 0.2, speed: 1.35, pass: '@after', fail: '@after', failFx: { dah: -2, syanka: 1 } } }
    ]
  },

  // ───── ръжда ─────
  ev_vultures: {
    ...EV, zone: 'rust', scene: 'rust_rail', art: 'sickle', title: t('Лешоядите', 'The Vultures'), sfxEnter: 'screech',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [t('Мъгливи лешояди се спускат над влака на ято. Ръждивите стрелят, но един се насочва право към теб.', 'Fog vultures descend on the train in a flock. The Rustfolk open fire, but one dives straight for you.')],
    choices: [
      { text: t('Бий се', 'Fight'), icon: 'swords', battle: { enemy: 'vultures', win: '@after', lose: '@after', flee: '@after', winFx: { set: { rust_respect: true } }, loseFx: { dah: 1 } } },
      { text: t('Скрий се под брезента', 'Hide under the tarpaulin'), icon: 'visibility_off', random: [{ w: 1, to: '@after' }, { w: 1, to: '@after', fx: { dah: -1 } }] }
    ]
  },
  ev_dice: {
    ...EV, zone: 'rust', scene: 'rust_rail', art: 'champion', title: t('Заровете на Янек', 'Janek’s Dice'),
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [t('Нощем край котела Железния Янек хвърля зарове. - Играеш ли, малката? Залагаш дъх. Печелиш - нещо от торбата ми.', 'At night by the boiler Iron Janek throws dice. “You playing, little one? Bet your breath. Win, and something from my sack is yours.”')],
    choices: [
      { text: t('Хвърли', 'Roll'), icon: 'casino',
        check: { stat: 'dah', dc: 11, label: t('Заровете на Янек', 'Janek’s Dice'), pass: '@after', fail: '@after', passFx: { add: ['mask'], echo: 1 }, failFx: { dah: -1 } } },
      { text: t('„Не играя с измамници.“', '“I don’t play with cheats.”'), icon: 'block', to: '@after', fx: { set: { rust_respect: true } } }
    ]
  },
  // ───── нови събития ─────
  ev_wreck: {
    ...EV, zone: 'sky', scene: 'sky_flight', art: 'kite', title: t('Мъртвото хвърчило', 'The Dead Kite'), sfxEnter: 'wonder',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [
      t('Във въздушното течение се носи разкъсано хвърчило на ръждив съгледвач. Пилотът още е вързан за рамката. Отдавна не е жив, но торбата на кръста му е непокътната.',
        'A torn Rustfolk scout-kite drifts on the air current. The pilot is still strapped to the frame. He has not been alive for a long time, but the satchel at his waist is untouched.')
    ],
    choices: [
      { text: t('Претърси торбата', 'Search the satchel'), icon: 'backpack', hint: t('Вятърът дава и взема', 'The wind gives and takes'),
        random: [{ w: 2, to: '@after', fx: { dah: 2 } }, { w: 1, to: '@after', fx: { dah: -1 } }] },
      { text: t('Изпей му погребалната песен на кулите', 'Sing him the towers’ funeral song'), icon: 'music_note', sfx: 'song', to: '@after', fx: { glas: 1 } },
      { text: t('Остави го на вятъра', 'Leave him to the wind'), icon: 'air', to: '@after' }
    ]
  },
  ev_wisps: {
    ...EV, zone: 'fog', scene: 'fog_deep', art: 'fog', title: t('Блуждаещите светлини', 'The Wisps'), sfxEnter: 'whisper',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [
      t('В мъглата пред теб пламват светлини, топли и жълти като прозорци у дома. Някой те вика по име. С гласа на Тео.',
        'Lights flare in the fog ahead, warm and yellow like the windows of home. Someone calls your name. In Theo’s voice.')
    ],
    fx: { codex: ['wisps'] },
    choices: [
      { text: t('Погледни ги със сянката си', 'Look at them with your shadow'), icon: 'visibility',
        check: { stat: 'syanka', dc: 8, label: t('Да видиш истината', 'Seeing True'), pass: '@after', fail: '@after', passFx: { echo: 1 }, failFx: { dah: -2 } } },
      { text: t('Затвори очи и се дръж за въжето', 'Close your eyes and hold on to the rope'), icon: 'visibility_off', to: '@after' },
      { text: t('Тръгни след светлините', 'Follow the lights'), icon: 'directions_run', hint: t('Само мъглата знае', 'Only the fog knows'),
        random: [{ w: 1, to: '@after', fx: { syanka: 2 } }, { w: 2, to: '@after', fx: { dah: -2, syanka: 1 } }] }
    ]
  },
  ev_fisher: {
    ...EV, zone: 'fog', scene: 'fog_rise', art: 'skiff', title: t('Слепият рибар', 'The Blind Fisher'), sfxEnter: 'swell',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [
      t('Върху плаваща платформа седи старец с въдица. Кордата потъва в бялото. - Ловя гласове - казва той, без да се обърне. - Изгубените пеят най-хубаво. Ще ми дадеш ли един твой?',
        'On a drifting platform sits an old man with a fishing rod. The line sinks into the white. “I fish for voices,” he says without turning. “The lost ones sing the sweetest. Will you give me one of yours?”')
    ],
    fx: { codex: ['fisher'] },
    choices: [
      { text: t('Дай му един тон срещу камертона в кутията му', 'Give him a note in exchange for the fork in his box'), icon: 'tune', if: s => !has(s, 'tuning'),
        to: '@after', fx: { glas: -1, add: ['tuning'] } },
      { text: t('Попитай го за Тео', 'Ask him about Theo'), icon: 'help', to: '@after', fx: { syanka: 1, compass: 1 } },
      { text: t('Хвани кордата и я издърпай', 'Seize the line and pull it up'), icon: 'phishing',
        check: { stat: 'dah', dc: 10, label: t('Кордата', 'The Line'), pass: '@after', fail: '@after', passFx: { echo: 1 }, failFx: { dah: -2 } } }
    ]
  },
  ev_combs: {
    ...EV, zone: 'citadel', scene: 'archive', art: 'chorus', title: t('Залата на сотите', 'The Hall of Combs'), sfxEnter: 'choir',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [
      t('Коридорът се разширява в кухина, чиито стени са покрити с восъчни соти. Всяка пази по един изпят тон. Когато минаваш, те отговарят. И изведнъж чуваш собствения си глас отпреди години: пееш на Тео приспивна.',
        'The corridor widens into a hollow whose walls are covered with waxen combs. Each one keeps a single sung note. As you pass, they answer. And suddenly you hear your own voice from years ago, singing Theo a lullaby.')
    ],
    choices: [
      { text: t('Изпей с тях', 'Sing along with them'), icon: 'queue_music', sfx: 'song',
        puzzle: { type: 'song', length: 4, label: t('Ехото на сотите', 'Echo of the Combs'), pass: '@after', fail: '@after', passFx: { echo: 1, glas: 1 }, failFx: { dah: -1 } } },
      { text: t('Запуши уши и мини бързо', 'Cover your ears and hurry past'), icon: 'hearing', to: '@after' }
    ]
  },
  ev_duststorm: {
    ...EV, zone: 'rust', scene: 'storm', art: 'train', title: t('Ръждивата буря', 'The Rust Storm'), sfxEnter: 'rumble',
    kicker: t('Вихрово събитие', 'Whirlwind event'),
    text: [
      t('Вятърът се обръща. Небето почернява и буря от прах и мълнии връхлита влака. Брезентът над товара се откъсва и плющи като крило.',
        'The wind turns. The sky goes black, and a storm of dust and lightning slams into the train. The tarpaulin over the cargo tears loose and cracks like a wing.')
    ],
    timer: { sec: 8, to: '@after', fx: { dah: -1 }, msg: t('Стоиш като вкаменена. Парче ламарина те удря в рамото.', 'You stand frozen. A sheet of tin strikes your shoulder.') },
    choices: [
      { text: t('Помогни на Ръждивите да вържат товара', 'Help the Rustfolk tie down the cargo'), icon: 'handshake',
        check: { stat: 'dah', dc: 9, label: t('Въжетата', 'The Ropes'), pass: '@after', fail: '@after', passFx: { set: { rust_respect: true } }, failFx: { dah: -2 } } },
      { text: t('Качи се на покрива и удари сребърното езиче', 'Climb onto the roof and strike the silver clapper'), icon: 'notifications', sfx: 'bell',
        req: { label: t('Изисква: Сребърното езиче', 'Requires: The Silver Clapper'), test: s => has(s, 'bell') }, to: '@after', fx: { glas: 1, set: { rust_respect: true } } },
      { text: t('Скрий се в котелното', 'Hide in the boiler room'), icon: 'visibility_off', to: '@after' }
    ]
  }
}

// Кои събития могат да се появят в коя зона
export const EVENT_ZONES = {
  sky: ['ev_scouts', 'ev_star', 'ev_airpocket', 'ev_wreck'],
  fog: ['ev_spores', 'ev_whisper', 'ev_wisps', 'ev_fisher'],
  citadel: ['ev_patrol', 'ev_child', 'ev_vein', 'ev_combs'],
  rust: ['ev_vultures', 'ev_dice', 'ev_star', 'ev_duststorm']
}
