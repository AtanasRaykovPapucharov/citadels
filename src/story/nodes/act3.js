// ЧАСТ III — Хоралът
import { t } from '../t'
const f = (s, k) => !!s.flags[k]
const has = (s, i) => s.items.includes(i)

export default {
  c_heart_view: {
    act: 3, scene: 'heart', art: 'chorus', title: t('Хоралът', 'The Choir'), sfxEnter: 'choir', noEvent: true,
    chapter: { num: t('Част III', 'Part III'), title: t('Хоралът', 'The Choir') },
    text: [
      t('Сърцето на Аурелия е катедрала.', 'Aurelia’s heart is a cathedral.'),
      t('Куполът ѝ е от жива плът, тънка като коприна, и през нея се виждат светкавиците на Равноденствието. Пространството е пълно с нишки, които се сплитат в огромна светеща решетка, и в нея, като ноти на нотен лист, висят двеста деца. Пеят със затворени очи.',
        'Its dome is living flesh, thin as silk, and through it flash the Equinox lightnings. The space is filled with threads braided into a vast glowing lattice, and in it, like notes on a stave, hang two hundred children. They sing with their eyes closed.'),
      t('В центъра, на най-високото място, виси Тео.', 'In the centre, at the very top, hangs Theo.'),
      t('Под него, на кристален амвон, стои Матрона Ксера с вдигнати ръце. Тя дирижира. При всеки неин жест Хоралът се извисява, а Цитаделата под краката ти простенва и тръгва нагоре — през бурята.',
        'Beneath him, on a crystal pulpit, Matron Xera stands with raised arms. She is conducting. With every gesture the Choir swells, and the Citadel beneath your feet groans and begins to climb — through the storm.'),
      [s => has(s, 'tuning'), t('Камертонът в джоба ти вибрира в такт с нея.', 'The fork in your pocket vibrates in time with her.')],
      [s => has(s, 'beacon'), t('Фарът на ръждивите тежи в чантата ти като камък.', 'The Rustfolk beacon weighs in your bag like a stone.')],
      [s => has(s, 'seed'), t('Семето в шепата ти свети все по-силно, колкото по-нагоре се издигате.', 'The seed in your palm glows brighter the higher you rise.')],
      [s => s.echoes >= 3, t('Трите ехота в джоба ти звънят едно в друго — тихо, нетърпеливо, като камбанки преди празник.', 'The three echoes in your pocket chime against each other — softly, impatiently, like bells before a feast.')],
      [s => f(s, 'strings_cut'), t('Половината решетка е тъмна — струните, които преряза, висят като скъсани паяжини. Ксера още не е разбрала. Или се прави, че не е.', 'Half the lattice is dark — the strings you cut hang like torn cobwebs. Xera hasn’t noticed yet. Or pretends not to.')],
      [s => f(s, 'orin_trust') && !f(s, 'orin_gone'), t('Някъде в тъмното над решетката мярваш бялата превръзка на Орин. Той кима.', 'Somewhere in the dark above the lattice you glimpse Orin’s white blindfold. He nods.')]
    ],
    fx: { codex: ['chorus'] },
    compass: t('Стрелката сочи Тео. Неподвижна като пирон. Както в онази сутрин на кулата.', 'The needle points at Theo. Still as a nail. Just like that morning on the tower.'),
    choices: [
      { text: t('Покатери се по решетката до Тео', 'Climb the lattice to Theo'), icon: 'hiking',
        check: { stat: 'dah', dc: 10, label: t('Решетката', 'The Lattice'), pass: 'h_reach', fail: 'h_reach', failFx: { dah: -2, set: { slipped: true } } } },
      { text: t('Изправи се срещу Ксера', 'Confront Xera'), to: 'h_confront', icon: 'record_voice_over' },
      { text: t('Запали фара на ръждивите', 'Light the Rustfolk beacon'), icon: 'local_fire_department', sfx: 'flare',
        req: { label: t('Изисква: Гнездо-фар', 'Requires: Nest Beacon'), test: s => has(s, 'beacon') }, to: 'h_beacon' },
      { text: t('Посади семето в плътта на сърцето', 'Plant the seed in the flesh of the heart'), icon: 'spa',
        req: { label: t('Изисква: Семето на мъглата', 'Requires: Seed of the Fog'), test: s => has(s, 'seed') }, to: 'h_seed' },
      { text: t('Върни се при струните и ги прережи', 'Go back to the strings and cut them'), icon: 'content_cut', if: s => !f(s, 'strings_cut'),
        req: { label: t('Трябва да си намерила залата със струните', 'You must have found the hall of strings'), test: s => f(s, 'seen_strings') }, to: 'h_veins' }
    ]
  },

  h_reach: {
    act: 3, scene: 'heart', art: 'chorus', title: t('Тео', 'Theo'), sfxEnter: 'snap', noEvent: true,
    text: [
      [s => f(s, 'slipped'), t('Подхлъзваш се два пъти. Вторият път нишка разрязва дланта ти до кост. Продължаваш.', 'You slip twice. The second time a thread cuts your palm to the bone. You keep going.')],
      t('Решетката е топла и пее под ръцете ти. Колкото по-нагоре се катериш, толкова повече гласове чуваш в главата си — двеста деца, всяко със своя сън. Едно сънува море. Едно — майка си. Едно — нищо, само бяло.',
        'The lattice is warm and sings under your hands. The higher you climb, the more voices you hear in your head — two hundred children, each with its own dream. One dreams of the sea. One of its mother. One of nothing, only white.'),
      t('Стигаш Тео. Очите му са отворени, но не те вижда. — Тео. Тео, аз съм.', 'You reach Theo. His eyes are open but he doesn’t see you. “Theo. Theo, it’s me.”'),
      t('Вадиш го от нишките една по една. Всяка се къса с тон, като струна. Последната се скъсва с вик — и Цитаделата се разтърсва до основи.',
        'You pull him free of the threads one by one. Each breaks with a note, like a string. The last snaps with a cry — and the Citadel shakes to its foundations.'),
      t('Ксера се обръща. Вижда те. И за първи път изглежда истински уплашена.', 'Xera turns. She sees you. And for the first time she looks truly afraid.')
    ],
    fx: { set: { theo_free: true }, quest: { q_theo: 'done' } },
    choices: [{ text: t('Дръж го здраво', 'Hold him tight'), to: 'h_storm', icon: 'favorite', sfx: 'thunder' }]
  },

  h_confront: {
    act: 3, scene: 'heart', art: 'xera', title: t('Двата гласа', 'Two Voices'), noEvent: true,
    text: [
      t('— Пусни го.', '“Let him go.”'),
      t('Ксера не спира да дирижира.', 'Xera does not stop conducting.'),
      [s => f(s, 'pact_xera') || f(s, 'pact_false'), t('— Дойде навреме — казва тя. — Застани до мен. Пей.', '“You came in time,” she says. “Stand beside me. Sing.”')],
      [s => !(f(s, 'pact_xera') || f(s, 'pact_false')), t('— Ирис също стоеше там — казва тя. — Точно там. Със същото лице.', '“Iris stood there too,” she says. “Right there. With the same face.”')],
      [s => f(s, 'orin_son_known'), t('— Орин ти е казал, нали? Че ми е син. — Усмивката ѝ е ужасна. — А каза ли ти, че сам поиска да се върне в Хорала, след като го извадих? Той не иска да спаси децата, Вела. Иска да заеме мястото им.',
        '“Orin told you, didn’t he? That he’s my son.” Her smile is terrible. “Did he tell you he begged to go back into the Choir after I took him out? He doesn’t want to save the children, Vela. He wants to take their place.”')],
      [s => !f(s, 'orin_son_known') && f(s, 'orin_met'), t('— Синът ми ти помага, нали? Орин. Седем години е бил в Хорала. Не му вярвай — той е пристрастен към песента, както пияницата към виното.',
        '“My son is helping you, isn’t he? Orin. Seven years in the Choir. Don’t trust him — he craves the song the way a drunk craves wine.”')],
      t('Бурята удря купола. Хоралът изпуска фалшив тон. Ксера стиска зъби. — Нямаме време за това. Или пей с мен, или ме спри. Ако можеш.',
        'The storm strikes the dome. The Choir lets slip a false note. Xera clenches her teeth. “We have no time for this. Either sing with me or stop me. If you can.”')
    ],
    fx: { set: { orin_son_known: true }, quest: { q_orin: 'done' } },
    compass: t('Стрелката сочи гърлото ти. Ако загубиш този дуел, ще загубиш гласа си.', 'The needle points at your throat. Lose this duel and you lose your voice.'),
    choices: [
      { text: t('Пей срещу нея. Дуел на гласове.', 'Sing against her. A duel of voices.'), icon: 'graphic_eq', sfx: 'song',
        battle: { enemy: 'xera', win: 'h_duel_win', lose: 'h_duel_lose' } },
      { text: t('Извади нейния камертон и удари контраритъм', 'Draw her own fork and strike a counter-rhythm'), icon: 'tune', sfx: 'chime',
        req: { label: t('Изисква: Диригентския камертон', 'Requires: The Conductor’s Fork'), test: s => has(s, 'tuning') }, to: 'h_duel_win' },
      { text: t('Застани до нея. Пей с нея.', 'Stand beside her. Sing with her.'), to: 'h_sing_with', icon: 'group', sfx: 'song' }
    ]
  },

  h_duel_win: {
    act: 3, scene: 'heart_bright', art: 'chorus', title: t('Пукнатините', 'The Cracks'), sfxEnter: 'triumph', noEvent: true,
    text: [
      t('Два гласа се сблъскват в катедралата като две вълни. Нейният — тежък, обучаван сто години, съвършен. Твоят — дрезгав, млад, пукнат. Но в пукнатините има нещо, което тя отдавна е изгубила.',
        'Two voices collide in the cathedral like two waves. Hers — heavy, trained for a hundred years, perfect. Yours — hoarse, young, cracked. But in the cracks there is something she lost long ago.'),
      t('Децата в решетката обръщат лица към теб. Едно по едно спират да пеят нейната песен и подхващат твоята.', 'The children in the lattice turn their faces toward you. One by one they stop singing her song and take up yours.'),
      t('Ксера пада на колене. Не от болка, а от тишина. За първи път от сто години не чува Цитаделата си.', 'Xera falls to her knees. Not from pain, but from silence. For the first time in a hundred years she cannot hear her Citadel.'),
      t('Тео отваря очи. Пуска се от решетката — и пада право в ръцете ти.', 'Theo opens his eyes. He lets go of the lattice — and falls straight into your arms.')
    ],
    fx: { glas: 1, set: { theo_free: true, xera_broken: true }, quest: { q_theo: 'done' } },
    choices: [{ text: t('Бурята', 'The storm'), to: 'h_storm', icon: 'thunderstorm', sfx: 'thunder' }]
  },

  h_duel_lose: {
    act: 3, scene: 'heart', art: 'xera', title: t('Тежестта', 'The Weight'), sfxEnter: 'impact', noEvent: true,
    text: [
      t('Гласът ѝ те смазва. Не като звук, а като тежест, като вода, която пълни дробовете. Коленете ти се подгъват. Устата ти е пълна с кръв. Опитваш се да изпееш още един тон и не излиза нищо.',
        'Her voice crushes you. Not as sound, but as weight, like water filling your lungs. Your knees buckle. Your mouth is full of blood. You try to sing one more note and nothing comes.'),
      t('Нищо.', 'Nothing.'),
      t('— Съжалявам — казва Ксера и изглежда, че го мисли. — Ирис също не можа.', '“I’m sorry,” says Xera, and she seems to mean it. “Iris couldn’t either.”')
    ],
    fx: { glas: -1, dah: -1 },
    redirect: [{ if: s => s.glas <= 0, to: 'end_silence' }],
    choices: [{ text: t('Стани', 'Stand up'), to: 'h_storm', icon: 'accessibility_new', sfx: 'thunder' }]
  },

  h_sing_with: {
    act: 3, scene: 'ascent', art: 'score', title: t('Подемът', 'The Rising'), sfxEnter: 'swell', noEvent: true,
    text: [
      t('Заставаш до нея на амвона и пееш. Песента на подема.', 'You stand beside her on the pulpit and sing. The Rising Song.'),
      [s => f(s, 'song_rise'), t('Знаеш я до последния тон.', 'You know it to the last note.')],
      [s => !f(s, 'song_rise'), t('Не я знаеш — но тя я знае, а Цитаделата те учи в движение.', 'You don’t know it — but she does, and the Citadel teaches you as you go.')],
      t('Гласът ти се вплита в нейния и Цитаделата отговаря — с рев, с тръпка, с порив, от който ушите ти пукат. Аурелия се изстрелва нагоре през бурята. Светкавици се разбиват в камбаната ѝ като вълни в скала.',
        'Your voice weaves into hers and the Citadel answers — with a roar, a shudder, a surge that pops your ears. Aurelia shoots upward through the storm. Lightning breaks against her bell like waves on a rock.'),
      t('— Да! — вика Ксера. — Да, Вела, ДА!', '“Yes!” Xera cries. “Yes, Vela, YES!”'),
      t('Под вас мъглата, облаците, кулите — целият свят — се смаляват.', 'Beneath you the fog, the clouds, the towers — the whole world — shrink away.')
    ],
    fx: { set: { ascending: true } },
    choices: [{ text: t('Нагоре', 'Upward'), to: 'z_ascent', icon: 'rocket_launch' }]
  },

  h_beacon: {
    act: 3, scene: 'heart_red', art: 'storm', title: t('Котвата', 'The Anchor'), sfxEnter: 'impact', noEvent: true,
    text: [
      t('Фарът пламва в ръцете ти — мръсночервен, съскащ, като звезда, затворена в буркан. За миг всички в катедралата се обръщат към теб. Ксера, Певците, децата в сънищата си.',
        'The beacon flares in your hands — dirty red, hissing, like a star in a jar. For an instant everyone in the cathedral turns toward you. Xera, the Singers, the children in their dreams.'),
      t('Навън, в бурята, ръждивите виждат сигнала.', 'Outside, in the storm, the Rustfolk see the signal.'),
      t('Ударът идва след седем удара на сърцето. Котвата пробива камбаната на Аурелия долу вляво и цялата катедрала се накланя. Нишки се късат. Деца падат от решетката и се люлеят на последните си струни. Цитаделата крещи — звук, който ще чуваш до края на живота си.',
        'The blow comes seven heartbeats later. The Anchor pierces Aurelia’s bell low on the left and the whole cathedral tilts. Threads snap. Children drop from the lattice and swing on their last strings. The Citadel screams — a sound you will hear for the rest of your life.')
    ],
    fx: { remove: ['beacon'], set: { harpooned: true }, quest: { q_rust: 'done' } },
    choices: [{ text: t('Хвани се за нещо!', 'Grab hold of something!'), to: 'h_storm', icon: 'pan_tool', sfx: 'thunder' }]
  },

  h_seed: {
    act: 3, scene: 'heart_green', art: 'mycel', title: t('Споменът', 'The Memory'), sfxEnter: 'wonder', noEvent: true,
    text: [
      t('Притискаш семето в топлата плът на пода. То потъва като капка в пясък.', 'You press the seed into the warm flesh of the floor. It sinks like a drop into sand.'),
      t('За миг — нищо. После по пода се разлива зелена светлина, първо бавно, после бързо, като пълзяща мълния. Нишките на Хорала побеляват и омекват. Децата въздъхват всички наведнъж, като едно дете.',
        'For a moment — nothing. Then green light spreads across the floor, slowly at first, then fast, like crawling lightning. The Choir’s threads whiten and soften. The children sigh all at once, like a single child.'),
      t('Ксера изкрещява: — Какво направи?!', 'Xera screams: “What have you done?!”'),
      t('Аурелия спира да се изкачва. Остава неподвижна в бурята, сякаш се ослушва. И после, много бавно, се обръща — надолу. Към дома.', 'Aurelia stops climbing. She hangs motionless in the storm, as if listening. And then, very slowly, she turns — downward. Toward home.')
    ],
    fx: { remove: ['seed'], syanka: 1, set: { seeded: true } },
    choices: [{ text: t('Бурята', 'The storm'), to: 'h_storm', icon: 'thunderstorm', sfx: 'thunder' }]
  },

  h_veins: {
    act: 3, scene: 'veins', art: 'veins', title: t('Последната струна', 'The Last String'), noEvent: true,
    text: [
      t('Тичаш обратно през вените до залата със струните. Те трептят като обезумели — бурята ги дърпа, Ксера ги дърпа, Цитаделата ги дърпа.',
        'You run back through the veins to the hall of strings. They quiver madly — the storm pulls them, Xera pulls them, the Citadel pulls them.'),
      t('Режеш. Първата струна се къса с тон, висок като птичи вик. Втората. Десетата. Стотната. С всяка една някое дете горе спира да пее и се събужда.',
        'You cut. The first string snaps with a note as high as a birdcall. The second. The tenth. The hundredth. With each one, a child above stops singing and wakes.'),
      t('Остава последната — най-дебелата. Тази на Тео. Прережеш ли я, той ще падне от решетката — и трябва да си под него, когато падне.',
        'The last remains — the thickest. Theo’s. Cut it and he falls from the lattice — and you must be beneath him when he does.')
    ],
    fx: { set: { strings_cut: true } },
    choices: [
      { text: t('Режи — и хвани брат си', 'Cut — and catch your brother'), icon: 'sports_handball', sfx: 'snap',
        puzzle: { type: 'timing', label: t('Хвани Тео', 'Catch Theo'), zone: 0.2, speed: 1.25, bonus: s => (s.dah >= 6 ? 0.04 : 0),
          pass: 'h_storm', fail: 'h_storm', passFx: { set: { theo_free: true }, quest: { q_theo: 'done' } }, failFx: { dah: -3, set: { theo_free: true }, quest: { q_theo: 'done' } } } }
    ]
  },

  h_storm: {
    act: 3, scene: 'climax', art: 'storm', title: t('Равноденствието', 'The Equinox'), sfxEnter: 'thunder', noEvent: true,
    text: [
      t('Равноденствието е в разгара си. Аурелия се люлее в бурята като кораб в ураган; мълнии се разбиват в купола, а светлината вътре мига от синьо в червено.',
        'The Equinox is at its height. Aurelia rolls in the storm like a ship in a hurricane; lightning shatters against the dome and the light inside flickers from blue to red.'),
      [s => f(s, 'theo_free'), t('Тео е в ръцете ти — студен, треперещ, жив. Държи се за врата ти и не казва нищо.', 'Theo is in your arms — cold, trembling, alive. He clings to your neck and says nothing.')],
      [s => !f(s, 'theo_free'), t('Тео е още в решетката, високо горе, и пее с всички сили. Цитаделата го изпива.', 'Theo is still in the lattice, high above, singing with all his strength. The Citadel is drinking him.')],
      [s => f(s, 'harpooned'), t('Котвата на ръждивите е забита в хълбока ѝ, а въжето, дебело колкото дъб, тегли надолу. Чуваш как „Вдовицата“ вие с всичките си парни свирки.', 'The Rustfolk Anchor is buried in her flank, and the rope, thick as an oak, drags downward. You hear the Widow howling with all her steam whistles.')],
      [s => f(s, 'seeded'), t('Зелената светлина се разлива по стените. Аурелия се спуска, бавно и неумолимо, към мъглата, която се надига да я посрещне.', 'Green light spreads over the walls. Aurelia descends, slow and relentless, toward the fog rising to meet her.')],
      [s => f(s, 'strings_cut'), t('Хоралът е безмълвен. Децата се будят, плачат, викат майките си. Цитаделата е свободна — и не знае какво да прави със свободата си.', 'The Choir is silent. The children wake, weep, call for their mothers. The Citadel is free — and does not know what to do with its freedom.')],
      [s => f(s, 'xera_broken'), t('Ксера седи на амвона неподвижна, със сребърни очи, вперени в нищото.', 'Xera sits motionless on the pulpit, silver eyes fixed on nothing.')],
      [s => f(s, 'lisa_free'), t('Лиса е събрала будните деца при изхода към пристаните и ги брои на глас, отново и отново.', 'Lisa has gathered the waking children by the exit to the docks and counts them aloud, again and again.')],
      [s => s.echoes >= 3, t('Трите ехота в джоба ти вече не звънят. Пеят. На три гласа. И някъде далеч, отвъд бурята, нещо им отговаря.', 'The three echoes in your pocket no longer chime. They sing. In three voices. And somewhere far away, beyond the storm, something answers them.')],
      [s => f(s, 'orin_trust') && !f(s, 'orin_gone'), t('Орин изниква от тъмното до теб, с кръв по лицето и с усмивка. — Е, Вела — казва той. — Какво ще правим със света?', 'Orin appears from the dark beside you, blood on his face, smiling. “Well, Vela,” he says. “What shall we do with the world?”')],
      t('Сега, тук, ти решаваш как ще свърши всичко.', 'Now, here, you decide how it all ends.')
    ],
    compass: t('Стрелката спира да се върти. Сочи теб. Каквото и да избереш, нещо ще изгубиш. Това е цената на всеки край.', 'The needle stops spinning. It points at you. Whatever you choose, you will lose something. That is the price of every ending.'),
    choices: [
      { text: t('Изпей Песента на трите ехота. Събуди цялото небе.', 'Sing the Song of the Three Echoes. Wake the whole sky.'), icon: 'public', sfx: 'song',
        req: { label: t('Нужни са три ехота и свободен Тео', 'Requires three echoes and Theo free'), test: s => s.echoes >= 3 && f(s, 'theo_free') }, to: 'end_chorus' },
      { text: t('Изпей Песента на подема. Нагоре, през бурята, към Зенита.', 'Sing the Rising Song. Upward, through the storm, to the Zenith.'), icon: 'rocket_launch', sfx: 'song',
        req: { label: t('Нужна е Песента на подема или Глас 7+', 'Requires the Rising Song or Voice 7+'), test: s => f(s, 'song_rise') || s.glas >= 7 }, to: 'z_ascent' },
      { text: t('Пусни я да се прибере. Пей ѝ надолу, към мъглата.', 'Let her go home. Sing her down, toward the fog.'), icon: 'south', sfx: 'song',
        req: { label: t('Нужно е Семето или Сянка 5+', 'Requires the Seed or Shadow 5+'), test: s => f(s, 'seeded') || s.syanka >= 5 }, to: 'end_root' },
      { text: t('Освободи я. Нека последната връзка се скъса и тя полети.', 'Free her. Let the last bond break and let her fly.'), icon: 'air',
        req: { label: t('Струните трябва да са прерязани, а Тео — свободен', 'The strings must be cut and Theo free'), test: s => f(s, 'strings_cut') && f(s, 'theo_free') }, to: 'end_freewind' },
      { text: t('Вземи камертона. Хоралът има нужда от диригент.', 'Take the fork. The Choir needs a conductor.'), icon: 'tune',
        req: { label: t('Изисква камертона или сломена Ксера', 'Requires the fork or a broken Xera'), test: s => has(s, 'tuning') || f(s, 'xera_broken') }, to: 'end_matron' },
      { text: t('Хвани Тео и скочи с Орин в скифа', 'Take Theo and leap into the skiff with Orin'), icon: 'sailing',
        req: { label: t('Нужни са доверието на Орин и свободен Тео', 'Requires Orin’s trust and Theo free'), test: s => f(s, 'orin_trust') && !f(s, 'orin_gone') && f(s, 'theo_free') }, to: 'end_beneath' },
      { text: t('Остави ръждивите да я свалят', 'Let the Rustfolk bring her down'), icon: 'anchor', if: s => f(s, 'harpooned'), to: 'end_fall' },
      { text: t('Грабни Тео и скочи в бурята', 'Grab Theo and leap into the storm'), icon: 'paragliding', hint: t('Само вятърът знае', 'Only the wind knows'), if: s => f(s, 'theo_free'),
        random: [{ w: s => (f(s, 'saw_green') ? 3 : 1), to: 'end_beneath' }, { w: s => (f(s, 'harpooned') ? 2 : 1), to: 'end_fall' }, { w: 1, to: 'end_lost' }] },
      { text: t('Изкатери се до Тео — каквото и да струва', 'Climb to Theo — whatever it costs'), icon: 'hiking', if: s => !f(s, 'theo_free'),
        check: { stat: 'dah', dc: 10, label: t('Последното изкачване', 'The Last Climb'), pass: 'h_storm', fail: 'end_lost', passFx: { set: { theo_free: true }, quest: { q_theo: 'done' } } } }
    ]
  },

  z_ascent: {
    act: 3, scene: 'zenith', art: 'zenith', title: t('Над бурята', 'Above the Storm'), sfxEnter: 'swell', noEvent: true,
    text: [
      t('Пробивате бурята.', 'You break through the storm.'),
      t('Изведнъж — тишина. Под вас бурята е бял килим, осветен отвътре от мълнии. Над вас небето е тъмносиньо, после виолетово, после черно. Звезди. Повече звезди, отколкото си мислила, че има.',
        'Suddenly — silence. Beneath you the storm is a white carpet lit from within by lightning. Above you the sky is deep blue, then violet, then black. Stars. More stars than you thought there were.'),
      t('Аурелия се задъхва. Камбаната ѝ се издува и пука, газът свисти навън. Пашкулите в трюма замръзват.', 'Aurelia gasps. Her bell swells and splits, the gas hissing out. The cocoons in the hold freeze.'),
      t('А горе, съвсем близо, виси Зенитът — огромно сребърно колело, изоставено преди триста години. Огледалата му още улавят слънцето. Старите са отгледали Цитаделите оттам.',
        'And above, very near, hangs the Zenith — a vast silver wheel abandoned three hundred years ago. Its mirrors still catch the sun. The Old Ones grew the Citadels there.'),
      [s => !f(s, 'xera_broken') && f(s, 'ascending'), t('— Още малко! — вика Ксера до теб. — Още един тон и сме там!', '“A little more!” cries Xera beside you. “One more note and we’re there!”')],
      [s => f(s, 'xera_broken'), t('Ксера пълзи до ръба на амвона и гледа нагоре. По лицето ѝ текат сълзи. — Значи е истински — шепне тя.', 'Xera crawls to the edge of the pulpit and looks up. Tears run down her face. “So it’s real,” she whispers.')],
      t('Последният тон е най-трудният. Седем ноти в разреден въздух, без грешка.', 'The last note is the hardest. Seven notes in thin air, without a mistake.')
    ],
    fx: { codex: ['zenith'] },
    compass: t('Стрелката сочи Земята под вас. Цялата. Това е, което можеш да изгубиш.', 'The needle points at the Earth below. All of it. That is what you could lose.'),
    choices: [
      { text: t('Изпей последния тон. Стигни Зенита.', 'Sing the last note. Reach the Zenith.'), icon: 'star', sfx: 'song',
        puzzle: { type: 'song', length: 7, label: t('Последният акорд', 'The Last Chord'), pass: 'end_zenith', fail: 'end_root', failFx: { set: { zenith_failed: true } } } },
      { text: t('Не. Стига. Пей ѝ надолу, преди да е умряла.', 'No. Enough. Sing her down before she dies.'), to: 'end_root', icon: 'south', sfx: 'song' }
    ]
  }
}
