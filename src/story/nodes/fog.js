// ЧАСТ II — пътят през мъглата
import { t } from '../t'
const f = (s, k) => !!s.flags[k]

export default {
  f1_mycel: {
    act: 2, scene: 'fog_deep', art: 'mycel', title: t('Мицелът', 'The Mycelium'), sfxEnter: 'wonder',
    chapter: { num: t('Част II', 'Part II'), title: t('Пътища през вятъра', 'Roads Through the Wind') },
    text: [
      t('Не умираш.', 'You do not die.'),
      t('Мъглата те поема като вода, после като пух, после като ръце. Отваряш очи в бяла тишина, в която висят нишки — милиарди светещи нишки, преплетени като нервите на огромен мозък. Можеш да дишаш. Въздухът е сладък и мирише на дъжд.',
        'The fog takes you like water, then like down, then like hands. You open your eyes in a white silence hung with threads — billions of glowing threads woven like the nerves of a vast brain. You can breathe. The air is sweet and smells of rain.'),
      t('Компасът е в дланта ти.', 'The compass is in your palm.'),
      [s => f(s, 'threw'), t('Не помниш да си го хващала. Мъглата ти го е върнала.', 'You don’t remember catching it. The fog gave it back.')],
      t('Свети в зелено. Стрелката се върти бавно, сякаш търси, и всеки път, когато мине покрай нишките, те се разгарят, сякаш разпознават нещо.',
        'It glows green. The needle turns slowly, searching, and each time it passes the threads they flare as if recognising something.'),
      t('Някъде далеч и в същото време съвсем наблизо някой казва името ти. С гласа на майка ти.', 'Somewhere far away and at the same time very near, someone says your name. In your mother’s voice.')
    ],
    fx: { syanka: 1, add: ['compass'], codex: ['litany'], quest: { q_mother: 'active' } },
    compass: t('Стрелката сочи всички посоки едновременно. Тук компасът е у дома си.', 'The needle points every direction at once. Here the compass is at home.'),
    choices: [
      { text: t('Тръгни към гласа', 'Follow the voice'), to: 'f2_mother', icon: 'hearing' },
      { text: t('Не. Мама е мъртва. Хвани се за най-дебелата нишка и се спусни до дъното.', 'No. Mother is dead. Grab the thickest thread and climb down to the bottom.'), to: 'f2_green', icon: 'south' },
      { text: t('Откъсни светещия възел пред теб, после се катери към светлината', 'Pluck the glowing knot before you, then climb toward the light'), to: 'f3_rise', icon: 'north', fx: { echo: 1, syanka: 1, codex: ['echoes'] } }
    ]
  },

  f2_green: {
    act: 2, scene: 'green_world', art: 'green', title: t('Зеленото', 'The Green'), sfxEnter: 'wonder',
    text: [
      t('Мъглата свършва внезапно, като таван.', 'The fog ends suddenly, like a ceiling.'),
      t('Под теб има гора. Истинска гора — не бялата скелетна пустош от разказите, а зелена, влажна и шумна, със стволове, по-дебели от Кулата Сирин. Река се вие през нея като разтопено сребро. Птици. Пеперуди, големи колкото длан.',
        'Beneath you is a forest. A real forest — not the white skeletal waste of the stories, but green, damp and loud, with trunks thicker than Sirin Tower. A river winds through it like molten silver. Birds. Butterflies the size of a palm.'),
      t('Литанията е излекувала света. Преди колко ли време? И никой горе не знае, защото никой горе не слиза.',
        'The Litany has healed the world. How long ago? And no one above knows, because no one above comes down.'),
      t('Стоиш на корен, широк като път, и плачеш, без да разбираш защо. После коренът под краката ти помръдва. Не е корен.',
        'You stand on a root as wide as a road and weep without knowing why. Then the root beneath your feet moves. It isn’t a root.')
    ],
    fx: { dah: 2, set: { saw_green: true }, codex: ['green'] },
    choices: [{ text: t('Обърни се бавно', 'Turn around slowly'), to: 'f2_beast', icon: 'visibility' }]
  },

  f2_beast: {
    act: 2, scene: 'green_world', art: 'beast', title: t('Корнорогът', 'The Hornroot'), sfxEnter: 'rumble', noEvent: true,
    text: [
      t('Звярът е висок колкото къща. Покрит е с мъх, от главата му растат клони, а очите му са тъмни и влажни като езера. Подушва те. Изпръхтява. Птиците наоколо замлъкват.',
        'The beast is as tall as a house. It is covered in moss, branches grow from its head, and its eyes are dark and wet as ponds. It smells you. It snorts. The birds around you fall silent.'),
      t('Не е чудовище. Просто е у дома си. А ти не си.', 'It isn’t a monster. It is simply home. And you are not.')
    ],
    timer: { sec: 9, to: 'f2_beast_calm', fx: { dah: -1 }, msg: t('Замръзваш. Звярът те бута с муцуна, подушва дълго — и решава, че не си заплаха.', 'You freeze. The beast nudges you with its muzzle, sniffs for a long time — and decides you are no threat.') },
    choices: [
      { text: t('Запей му тихо, като на кон', 'Sing to it softly, as to a horse'), icon: 'music_note', sfx: 'song',
        check: { stat: 'glas', dc: 9, label: t('Песен за звяра', 'Song for the Beast'), bonus: s => (s.syanka >= 3 ? 2 : 0), bonusLabel: t('Мъглата те познава', 'The fog knows you'), pass: 'f2_beast_calm', fail: 'f2_beast_fight' } },
      { text: t('Извади ножа. Ако ще атакува, нека е сега.', 'Draw your knife. If it’s going to charge, let it be now.'), icon: 'swords',
        battle: { enemy: 'beast', win: 'f2_beast_slain', lose: 'f2_mother', flee: 'f3_rise', loseFx: { dah: 1 } } }
    ]
  },

  f2_beast_fight: {
    act: 2, scene: 'green_world', art: 'beast', title: t('Рогата', 'Horns'), sfxEnter: 'impact', noEvent: true,
    text: [t('Гласът ти трепери и звярът чува страха в него. Навежда рогата.', 'Your voice trembles and the beast hears the fear in it. It lowers its horns.')],
    choices: [
      { text: t('Бий се', 'Fight'), icon: 'swords', battle: { enemy: 'beast', win: 'f2_beast_slain', lose: 'f2_mother', flee: 'f3_rise', loseFx: { dah: 1 } } },
      { text: t('Хвърли се в реката', 'Throw yourself into the river'), icon: 'water', random: [{ w: 2, to: 'f2_mother', fx: { dah: -1 } }, { w: 1, to: 'f3_rise' }] }
    ]
  },

  f2_beast_calm: {
    act: 2, scene: 'green_world', art: 'beast', title: t('Приятел', 'A Friend'), sfxEnter: 'wonder',
    text: [
      t('Звярът навежда глава и опира чело в твоето. Мирише на дъжд и смола. От клоните на рогата му пада нещо и тупва в тревата — кристал, обрасъл в мъх, който тихо пее.',
        'The beast lowers its head and rests its brow against yours. It smells of rain and resin. Something falls from the branches of its antlers and lands in the grass — a crystal overgrown with moss, softly singing.'),
      t('После Корнорогът се обръща и тръгва навътре в гората. На всеки десетина крачки спира и те чака.', 'Then the Hornroot turns and walks into the forest. Every dozen steps it stops and waits for you.')
    ],
    fx: { echo: 1, syanka: 1, set: { beast_friend: true }, codex: ['echoes'] },
    choices: [{ text: t('Последвай го', 'Follow it'), to: 'f2_mother', icon: 'forest' }]
  },

  f2_beast_slain: {
    act: 2, scene: 'green_world', art: 'beast', title: t('Тишината на гората', 'The Forest’s Silence'), sfxEnter: 'ending_sad',
    text: [
      t('Корнорогът пада бавно, като дърво. Мъхът по него посивява. Птиците не се връщат.', 'The Hornroot falls slowly, like a tree. The moss on it turns grey. The birds do not return.'),
      t('Над теб нишките на мъглата потрепват — всички едновременно, като кожа, която са ударили. Нещо огромно и невидимо те е видяло. И запомнило.',
        'Above you the threads of the fog shudder — all at once, like struck skin. Something vast and invisible has seen you. And remembered.')
    ],
    fx: { syanka: -2, set: { beast_slain: true } },
    choices: [{ text: t('Продължи сама', 'Go on alone'), to: 'f2_mother', icon: 'forest' }]
  },

  f2_mother: {
    act: 2, scene: 'fog_mother', art: 'mother', title: t('Ирис', 'Iris'), sfxEnter: 'choir',
    text: [
      t('Гласът идва от всички нишки едновременно.', 'The voice comes from every thread at once.'),
      [s => f(s, 'beast_slain'), t('— Уби го — казва тя тъжно. — Той щеше да те доведе при мен. Но все пак дойде.', '“You killed him,” she says sadly. “He would have brought you to me. But you came anyway.”')],
      t('— Вела. Пораснала си.', '“Vela. You’ve grown.”'),
      t('Нишките се сплитат пред теб във фигура — не съвсем тяло, не съвсем лице, но ти познаваш наклона на главата. Ирис. Майка ти. Или нещо, което помни майка ти много, много точно.',
        'The threads braid into a figure before you — not quite a body, not quite a face, but you know the tilt of that head. Iris. Your mother. Or something that remembers your mother very, very precisely.'),
      t('— Слязох да чуя какво пее мъглата — казва тя. — И останах. Тук нищо не умира, мила, само се преплита. Цитаделите са наши деца. Децата в Хорала са наши деца. Всичко горе е гладно, защото е откъснато.',
        '“I came down to hear what the fog sings,” she says. “And I stayed. Nothing dies here, love, it only intertwines. The Citadels are our children. The children in the Choir are our children. Everything above is hungry because it is torn away.”'),
      t('От гърдите ѝ се отделя светлинка — семе, малко като сълза. — Но първо… изпей ми обратно песента, която ти пеех. Ако още я помниш.',
        'A light separates from her chest — a seed, small as a tear. “But first… sing me back the song I used to sing you. If you still remember it.”')
    ],
    fx: { set: { mother_met: true }, codex: ['iris'], quest: { q_mother: 'done' } },
    compass: t('Стрелката сочи майка ти. За първи път от шест години компасът е спокоен.', 'The needle points at your mother. For the first time in six years the compass is calm.'),
    choices: [
      { text: t('Изпей ѝ я — тон по тон', 'Sing it back to her — note by note'), icon: 'music_note',
        puzzle: { type: 'song', length: 5, label: t('Приспивната на Ирис', 'Iris’s Lullaby'),
          pass: 'f2_mother_seed', fail: 'f2_mother_seed', passFx: { glas: 1, echo: 1, set: { song_perfect: true } }, failFx: { set: { song_broken: true } } } },
      { text: t('„Не ти вярвам. Ти не си тя.“', '“I don’t believe you. You aren’t her.”'), to: 'f3_rise', icon: 'heart_broken', fx: { syanka: -1, set: { doubt_mother: true } } },
      { text: t('„Не искам да се връщам. Искам да остана с теб.“', '“I don’t want to go back. I want to stay with you.”'), icon: 'all_inclusive',
        req: { label: t('Мъглата още не те познава (Сянка 4+)', 'The fog doesn’t know you yet (Shadow 4+)'), test: s => s.syanka >= 4 }, to: 'end_mother' }
    ]
  },

  f2_mother_seed: {
    act: 2, scene: 'fog_mother', art: 'mother', title: t('Семето', 'The Seed'),
    text: [
      [s => f(s, 'song_perfect'), t('Пееш и нишките пеят с теб. Последният тон увисва във въздуха и не изчезва — застива в кристал, който пада в шепата ти. Майка ти се смее, и смехът ѝ е като дъжд по листа.',
        'You sing and the threads sing with you. The last note hangs in the air and does not fade — it freezes into a crystal that drops into your palm. Your mother laughs, and her laughter is like rain on leaves.')],
      [s => f(s, 'song_broken'), t('Сбъркваш два тона. Майка ти не казва нищо — само довършва песента вместо теб, тихо, както когато беше на пет.',
        'You get two notes wrong. Your mother says nothing — she just finishes the song for you, softly, the way she did when you were five.')],
      t('— Занеси семето в сърцето на Аурелия — казва тя. — Тя ще си спомни откъде е дошла. И ще се прибере у дома.',
        '“Carry the seed to Aurelia’s heart,” she says. “She will remember where she came from. And she will come home.”')
    ],
    choices: [
      { text: t('Вземи семето', 'Take the seed'), to: 'f3_rise', icon: 'spa', fx: { add: ['seed'] } },
      { text: t('„Не ти вярвам. Ти не си тя.“', '“I don’t believe you. You aren’t her.”'), to: 'f3_rise', icon: 'heart_broken', fx: { syanka: -1, set: { doubt_mother: true } } },
      { text: t('„Искам да остана с теб.“', '“I want to stay with you.”'), icon: 'all_inclusive',
        req: { label: t('Мъглата още не те познава (Сянка 4+)', 'The fog doesn’t know you yet (Shadow 4+)'), test: s => s.syanka >= 4 }, to: 'end_mother' }
    ]
  },

  f3_rise: {
    act: 2, scene: 'fog_rise', art: 'fog', title: t('Колоната', 'The Column'), sfxEnter: 'swell', noEvent: true,
    text: [
      [s => f(s, 'doubt_mother'), t('— Добре — въздъхва нещото с гласа на майка ти. — Тогава иди и виж сама.', '“Very well,” sighs the thing with your mother’s voice. “Then go and see for yourself.”')],
      t('Мъглата се надига. Не като вълна, а като колона, като ствол на дърво, което расте с невъзможна скорост право към небето. Ти си вътре, носена нагоре от милиони нишки. Около теб бучи буря: Равноденствието е дошло.',
        'The fog rises. Not like a wave, but like a column, like the trunk of a tree growing impossibly fast straight up into the sky. You are inside it, carried upward by millions of threads. A storm roars around you: the Equinox has come.'),
      t('Над теб Аурелия виси сред мълниите като запален фенер, а мъглата се протяга към нея така, както майка протяга ръце към дете, изгубено на пазара.',
        'Above you Aurelia hangs among the lightning like a lit lantern, and the fog reaches for her the way a mother reaches for a child lost at the market.'),
      t('Пробиваш долната камбана през пукнатина в посивялата плът. Вътре е топло, червено и тупти.', 'You break through the lower bell by a crack in the greyed flesh. Inside it is warm, red and pulsing.')
    ],
    fx: { syanka: 1 },
    choices: [{ text: t('Навътре, към сърцето', 'Inward, to the heart'), to: 'c_heart_view', icon: 'favorite' }]
  }
}
