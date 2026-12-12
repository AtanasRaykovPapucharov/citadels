// ЧАСТ II — пътят на Орин
import { t } from '../t'
const f = (s, k) => !!s.flags[k]

export default {
  a2_orin_skiff: {
    act: 2, scene: 'night_flight', art: 'skiff', title: t('„Нощна пеперуда“', 'The Night Moth'),
    chapter: { num: t('Част II', 'Part II'), title: t('Пътища през вятъра', 'Roads Through the Wind') },
    text: [
      t('Скифът на Орин се казва „Нощна пеперуда“: кожен мехур, пълен с газ от мъртва медуза, и лодка от кости под него. Отлепвате от кулата по здрач. Тео се е сгушил на дъното и брои звездите.',
        'Orin’s skiff is called the Night Moth: a leather bladder full of gas from a dead jellyfish, and a boat of bones slung beneath it. You cast off from the tower at dusk. Theo curls in the bottom, counting stars.'),
      t('Орин управлява без очи: слуша вятъра, опипва въжетата, пее тихо на мехура и мехурът му отговаря.',
        'Orin steers without eyes: he listens to the wind, feels the ropes, sings softly to the bladder, and the bladder answers.'),
      t('— Аурелия е най-старата Цитадела — казва той. — Умира от сто години. Ксера я държи жива с Хорала: двеста деца, които спят в камбаната и пеят. Вечно. На Равноденствието, след три нощи, тя ще направи Великия десятък. Всички деца от всички кули.',
        '“Aurelia is the oldest Citadel,” he says. “She has been dying for a hundred years. Xera keeps her alive with the Choir: two hundred children who sleep in the bell and sing. Forever. At the Equinox, three nights from now, she’ll take the Great Tithe. Every child from every tower.”'),
      t('Изведнъж Тео се изправя. Пее — високо, ясно, неудържимо, сякаш някой друг пее през него. А някъде в тъмното, огромна и невидима, Аурелия обръща глава.',
        'Suddenly Theo stands. He sings — high, clear, unstoppable, as if someone else were singing through him. And somewhere in the dark, vast and invisible, Aurelia turns her head.')
    ],
    fx: { set: { plan_known: true, orin_met: true }, codex: ['chorus'], quest: { q_orin: 'active' } },
    compass: t('Стрелката сочи Тео. После — нагоре, в мрака. Значи там ще го изгубиш.', 'The needle points at Theo. Then up, into the dark. So that is where you’ll lose him.'),
    choices: [
      { text: t('Дай на Орин компаса. Нека той кара. Довери му се.', 'Give Orin the compass. Let him steer. Trust him.'), to: 'o_sickle', icon: 'handshake', fx: { orin: 2, set: { orin_trust: true } } },
      { text: t('Вържи ръцете му. Кормилото е твое.', 'Bind his hands. The tiller is yours.'), to: 'o_sickle', icon: 'lock', fx: { orin: -2 } }
    ]
  },

  o_sickle: {
    act: 2, scene: 'storm_night', art: 'sickle', title: t('Сърпокрилите', 'The Sickle-wings'), sfxEnter: 'screech', noEvent: true,
    text: [
      t('Идват от облаците без звук: сърпокрилите, ловните кучета на Аурелия. Тънки като ножове, с прозрачни криле и светещ мехур на мястото на очите. Първият разкъсва мехура на скифа. Вторият грабва Тео за яката и го понася нагоре, към светлините на Цитаделата — като сокол, който отнася врабче.',
        'They come out of the clouds without a sound: the sickle-wings, Aurelia’s hunting hounds. Thin as knives, with clear wings and a glowing bladder where their eyes should be. The first slashes the skiff’s bladder. The second seizes Theo by the collar and carries him up toward the Citadel’s lights — a falcon bearing off a sparrow.'),
      [s => f(s, 'orin_trust'), t('Орин вече е на кърмата с харпун в ръка. — Наляво! — крещи той и ти разбираш, че не вижда врага, а го чува.',
        'Orin is already at the stern, harpoon in hand. “Left!” he shouts, and you realise he doesn’t see the enemy — he hears it.')],
      [s => !f(s, 'orin_trust'), t('Орин се мята във въжетата, с които си го вързала. — Развържи ме, глупачке! — реве той. — Оттук не мога да ги чуя!',
        'Orin thrashes in the ropes you bound him with. “Untie me, you fool!” he roars. “I can’t hear them from here!”')],
      t('Останалите кръжат около скифа. Пет. Шест. Ловуват по слух.', 'The rest circle the skiff. Five. Six. They hunt by sound.')
    ],
    fx: { codex: ['sickle'] },
    choices: [
      { text: t('Бий се! Тук, на палубата, сега!', 'Fight! Here, on the deck, now!'), icon: 'swords',
        battle: { enemy: 'swarm', win: 'o_dock', lose: 'o_crash', winFx: { add: ['feather'] } } },
      { text: t('Развържи Орин и се бийте заедно', 'Untie Orin and fight together'), icon: 'group', if: s => !f(s, 'orin_trust'),
        battle: { enemy: 'swarm', win: 'o_dock', lose: 'o_crash', winFx: { add: ['feather'], orin: 2, set: { orin_trust: true } } } },
      { text: t('Гмурни се в буреносния облак', 'Dive into the storm cloud'), icon: 'thunderstorm', hint: t('Бурята не избира страна', 'The storm takes no sides'),
        random: [{ w: 1, to: 'o_dock', fx: { dah: -1 } }, { w: 1, to: 'o_crash' }] }
    ]
  },

  o_crash: {
    act: 2, scene: 'inside', art: 'tendril', title: t('Пипалото прибира', 'The Tentacle Gathers'), sfxEnter: 'impact',
    text: [
      t('Мехурът се спуква с въздишка. „Нощната пеперуда“ пада като лист — завърта се, удря се в нещо меко и огромно и спира. Пипало. Висите, заплетени в пипалото на Аурелия, сред хиляди светещи власинки, и то бавно ви прибира нагоре.',
        'The bladder bursts with a sigh. The Night Moth falls like a leaf — spins, strikes something soft and enormous, and stops. A tentacle. You hang tangled in Aurelia’s tentacle among a thousand glowing filaments, and it slowly gathers you upward.'),
      [s => f(s, 'orin_trust'), t('Орин се смее с кръв по устните. — Е — казва. — Това също е начин да влезеш.', 'Orin laughs with blood on his lips. “Well,” he says. “That’s one way in.”')],
      [s => !f(s, 'orin_trust'), t('Орин го няма. Въжетата, с които го върза, висят празни и прерязани.', 'Orin is gone. The ropes you tied him with hang empty and cut.')]
    ],
    fx: { dah: -1 },
    redirectFx: [{ if: s => !f(s, 'orin_trust'), fx: { set: { orin_gone: true } } }],
    choices: [{ text: t('Нагоре, в трюма', 'Up, into the hold'), to: 'c_hold', icon: 'north' }]
  },

  o_dock: {
    act: 2, scene: 'underbelly', art: 'citadel', title: t('Бялото ухо', 'The White Ear'),
    text: [
      t('Орин те приземява в „Бялото ухо“ — забравен пристан под долната камбана, където някога акостирали търговски скифове. Плътта на Цитаделата тук е топла и тупти като под ухото на заспал звяр.',
        'Orin lands you in the White Ear — a forgotten dock beneath the lower bell where trading skiffs once moored. The Citadel’s flesh is warm here and throbs like the ear of a sleeping beast.'),
      t('Между ребрата на стар разбит скиф нещо свети. Кристал, голям колкото палец, пее тихо, щом го докоснеш — ехо от песен, застинала преди години.',
        'Something glows between the ribs of an old wrecked skiff. A crystal the size of a thumb sings softly at your touch — an echo of a song frozen years ago.'),
      t('— Тео е в Хорала — казва Орин. — Сърпокрилите носят всичко право там. Имаме една нощ, преди Ксера да го вплете в мрежата. Вплете ли го, ще пее, докато умре.',
        '“Theo is in the Choir,” Orin says. “The sickle-wings take everything straight there. We have one night before Xera weaves him into the lattice. Once she does, he’ll sing until he dies.”'),
      t('Той опипва стената, намира шев и го разтваря с нож. Отвътре лъха на озон и сол. — Тук са вените. Ще те отведат до сърцето.',
        'He feels along the wall, finds a seam and opens it with a knife. Ozone and salt breathe out. “These are the veins. They’ll take you to the heart.”'),
      t('После спира. — Още нещо, Вела. Каквото и да ти каже Ксера за мен… — Не довършва.', 'Then he pauses. “One more thing, Vela. Whatever Xera tells you about me…” He doesn’t finish.')
    ],
    fx: { echo: 1, codex: ['citadels'] },
    compass: t('Стрелката сочи Орин и трепери. Той крие нещо, което ще ти струва скъпо.', 'The needle points at Orin and trembles. He’s hiding something that will cost you dearly.'),
    choices: [
      { text: t('Влез във вените', 'Enter the veins'), to: 'c_vents', icon: 'login' },
      { text: t('„Каквото и да ми каже — какво?“', '“Whatever she tells me — what?”'), to: 'o_secret', icon: 'help' }
    ]
  },

  o_secret: {
    act: 2, scene: 'underbelly', art: 'singer', title: t('Синът', 'The Son'),
    text: [
      t('Орин мълчи дълго.', 'Orin is silent a long while.'),
      t('— Че съм неин син. — Обръща празните си очи към теб. — Пях в Хорала седем години. Тя ме извади, защото съм ѝ син. Другите не извади.',
        '“That I’m her son.” He turns his empty eyes toward you. “I sang in the Choir for seven years. She pulled me out because I’m her son. She didn’t pull out the others.”'),
      t('Вятърът свири в шева на стената.', 'The wind whistles in the seam of the wall.'),
      t('— Това е всичко. Сега върви.', '“That’s all. Now go.”')
    ],
    fx: { orin: 1, set: { orin_son_known: true }, quest: { q_orin: 'done' } },
    choices: [{ text: t('Влез във вените', 'Enter the veins'), to: 'c_vents', icon: 'login' }]
  }
}
