// ЧАСТ II — вътре в Цитаделата и при Ксера
import { t } from '../t'
const f = (s, k) => !!s.flags[k]
const has = (s, i) => s.items.includes(i)

export default {
  c_hold: {
    act: 2, scene: 'inside', art: 'hold', title: t('Трюмът', 'The Hold'),
    chapter: { num: t('Част II', 'Part II'), title: t('Пътища през вятъра', 'Roads Through the Wind') },
    text: [
      t('Трюмът на Аурелия е пещера от полупрозрачна плът, осветена отвътре от бавни сини импулси. По стените висят пашкули — стотици — и във всеки спи дете. Не мъртво. Пеещо. Устните им се движат в съня и от всички тях заедно излиза звук, който не е песен, а нещо по-старо — като шума на прилив.',
        'Aurelia’s hold is a cavern of translucent flesh, lit from within by slow blue pulses. Cocoons hang from the walls — hundreds — and in each sleeps a child. Not dead. Singing. Their lips move in sleep, and together they make a sound that isn’t a song but something older — like the sound of a tide.'),
      t('Тео го няма тук.', 'Theo isn’t here.'),
      t('От най-близкия пашкул те гледа момиче с полуотворени очи. Казва се Лиса и е от Кулата Ибис — от онази, която вече я няма.',
        'From the nearest cocoon a girl watches you with half-open eyes. Her name is Lisa, and she is from Ibis Tower — the one that no longer exists.'),
      t('— Новите… ги носят… нагоре — шепне тя. — В Хорала. При нея. — Затваря очи. — Пусни ме.', '“The new ones… they carry them… up,” she whispers. “To the Choir. To her.” She closes her eyes. “Let me out.”'),
      t('Някъде отгоре се чуват стъпки. Певци.', 'Somewhere above — footsteps. Singers.')
    ],
    fx: { codex: ['chorus'], quest: { q_lisa: 'active' } },
    compass: t('Стрелката сочи нагоре, през тавана. Тео е там. И нещо друго, което ще ти вземе.', 'The needle points up, through the ceiling. Theo is there. And something else that will take from you.'),
    choices: [
      { text: t('Разрежи пашкула на Лиса', 'Cut open Lisa’s cocoon'), to: 'c_lisa', icon: 'content_cut' },
      { text: t('Пропълзи във вентилационния отвор', 'Crawl into the vent'), to: 'c_vents', icon: 'air', fx: { quest: { q_lisa: 'failed' } } },
      { text: t('Облечи бяла одежда от закачалката и се престори на прислужница', 'Put on a white robe from the hook and pose as a servant'), to: 'c_servant', icon: 'checkroom', fx: { quest: { q_lisa: 'failed' } } },
      { text: t('Запей високо. Събуди ги всички.', 'Sing out loud. Wake them all.'), icon: 'campaign', sfx: 'song',
        check: { stat: 'glas', dc: 11, label: t('Будна песен', 'Waking Song'), bonus: s => (has(s, 'bell') ? 2 : 0) + Math.min(2, s.echoes), bonusLabel: t('Езиче и ехота', 'Clapper & echoes'), pass: 'c_wake', fail: 'c_captured' } }
    ]
  },

  c_lisa: {
    act: 2, scene: 'inside', art: 'hold', title: t('Лиса', 'Lisa'),
    text: [
      t('Пашкулът се разпаря като зрял плод. Лиса пада в ръцете ти — лека, ледена, с коса, побеляла от години сън. На дванадесет е. Била е на девет, когато са я взели.',
        'The cocoon splits like ripe fruit. Lisa falls into your arms — light, icy, her hair whitened by years of sleep. She is twelve. She was nine when they took her.'),
      t('Разтваря свития си юмрук. В шепата ѝ има кристал, който е стискала три години. — Пееше ми — казва тя. — Сега е твой.',
        'She opens her clenched fist. In her palm is a crystal she has gripped for three years. “It sang to me,” she says. “Now it’s yours.”'),
      t('— Знам пътя — добавя, щом успява да стъпи. — Вените. Те водят до сърцето. Там е Хоралът. Там е тя.', '“I know the way,” she adds once she can stand. “The veins. They lead to the heart. The Choir is there. She is there.”')
    ],
    fx: { set: { lisa_free: true }, echo: 1, codex: ['echoes'], quest: { q_lisa: 'done' } },
    choices: [{ text: t('Води ме', 'Lead me'), to: 'c_vents', icon: 'follow_the_signs' }]
  },

  c_wake: {
    act: 2, scene: 'inside_alarm', art: 'hold', title: t('Будилникът', 'The Wake-up Call'), sfxEnter: 'horns',
    text: [
      t('Пееш високо и остро, като будилник. Пашкулите трепват. Една ръка, после друга, разпарят тънката плът отвътре. Децата падат на пода, плачат, викат. Цитаделата потреперва под краката ти, сякаш някой я е ударил. Някъде горе ревват рогове.',
        'You sing high and sharp, like an alarm. The cocoons shiver. One hand, then another, tears the thin flesh from within. Children tumble to the floor, crying, calling out. The Citadel shudders beneath your feet as if struck. Somewhere above, horns bellow.'),
      t('Нямаш време да спасиш всички. Но сега и Певците нямат време да хванат всички.', 'You don’t have time to save them all. But now the Singers don’t have time to catch them all either.'),
      t('Лиса — момичето от Ибис — те хваща за ръката. — Знам пътя до сърцето — казва. — Ела.', 'Lisa — the girl from Ibis — takes your hand. “I know the way to the heart,” she says. “Come.”')
    ],
    fx: { glas: 1, set: { kids_awake: true, lisa_free: true }, quest: { q_lisa: 'done' } },
    choices: [{ text: t('Към вените', 'To the veins'), to: 'c_vents', icon: 'follow_the_signs' }]
  },

  c_captured: {
    act: 2, scene: 'inside', art: 'singer', title: t('Хваната', 'Captured'), sfxEnter: 'impact',
    text: [
      t('Певците те хващат без бой. Не виждат, но чуват всяко сърце, а твоето бие като барабан. Водят те нагоре по спирални стълби от кост, докато не стигате Стъклената градина.',
        'The Singers take you without a fight. They can’t see, but they hear every heart, and yours beats like a drum. They lead you up spiral stairs of bone until you reach the Glass Garden.'),
      t('Там те чака Матрона Ксера.', 'There Matron Xera is waiting.')
    ],
    fx: { dah: -1 },
    choices: [{ text: t('Изправи глава', 'Lift your head'), to: 'a2_xera', icon: 'north' }]
  },

  c_vents: {
    act: 2, scene: 'veins', art: 'veins', title: t('Вените', 'The Veins'),
    text: [
      t('Вените на Аурелия са тунели, в които можеш да вървиш изправена. Стените пулсират, а по пода текат ручейчета светещ газ — от него ставаш лека и замаяна и на всеки втори дъх ти се струва, че ще полетиш.',
        'Aurelia’s veins are tunnels you can walk upright in. The walls pulse, and rivulets of glowing gas run along the floor — they make you light and dizzy, and every other breath you feel you might float away.'),
      [s => f(s, 'lisa_free'), t('Лиса върви пред теб и шепне посоката: наляво, нагоре, нагоре, не докосвай червените.', 'Lisa walks ahead whispering the way: left, up, up, don’t touch the red ones.')],
      [s => f(s, 'heard_mother'), t('Компасът пари в джоба ти и тегли надолу, към корените на звяра.', 'The compass burns in your pocket and pulls downward, toward the beast’s roots.')],
      t('Изведнъж тунелът се разширява в зала, в която от тавана висят хиляди нишки, опънати като струни на арфа. Струните на Хорала. Всяка от тях води към някое пеещо дете. Всяка трепти.',
        'Suddenly the tunnel widens into a hall where thousands of threads hang from the ceiling, taut as harp strings. The strings of the Choir. Each leads to a singing child. Each trembles.'),
      t('Разбираш: ако ги прережеш, Цитаделата ще престане да чува децата. Ще престане да ги пие. И може би ще започне да пада.',
        'You understand: if you cut them, the Citadel will stop hearing the children. It will stop drinking them. And perhaps it will begin to fall.')
    ],
    fx: { set: { seen_strings: true }, codex: ['strings'] },
    compass: t('Стрелката сочи най-дебелата струна, която изчезва нагоре в мрака. Тео.', 'The needle points at the thickest string, vanishing upward into the dark. Theo.'),
    choices: [
      { text: t('Режи струните', 'Cut the strings'), icon: 'content_cut', sfx: 'snap', to: 'c_guard' },
      { text: t('Не още. Първо намери Тео.', 'Not yet. Find Theo first.'), to: 'c_heart_view', icon: 'favorite' }
    ]
  },

  c_guard: {
    act: 2, scene: 'veins', art: 'singer', title: t('Пазачът', 'The Warden'), sfxEnter: 'snap', noEvent: true,
    text: [
      t('Първата струна се къса с тон, висок като птичи вик. Втората. На третата някой казва зад теб, съвсем спокойно:', 'The first string snaps with a note as high as a birdcall. The second. On the third, someone behind you says, quite calmly:'),
      t('— Това е грешка.', '“That is a mistake.”'),
      t('Певец с копие от кост. Превръзката му е бяла и чиста. Чул те е отдавна — още от първата крачка.', 'A Singer with a bone spear. His blindfold is white and clean. He heard you long ago — from your very first step.')
    ],
    choices: [
      { text: t('Бий се за струните', 'Fight for the strings'), icon: 'swords',
        battle: { enemy: 'guard', win: 'c_cut', lose: 'c_captured' } },
      { text: t('Излъжи го: „Матроната ме прати да ги проверя.“', 'Lie to him: “The Matron sent me to check them.”'), icon: 'theater_comedy',
        check: { stat: 'glas', dc: 11, label: t('Глас на прислужница', 'A servant’s voice'), bonus: s => (s.syanka >= 4 ? 2 : 0), bonusLabel: t('Гласът ти звучи чуждо', 'Your voice sounds strange'), pass: 'c_cut', fail: 'c_captured' } }
    ]
  },

  c_cut: {
    act: 2, scene: 'veins', art: 'veins', title: t('Струните', 'The Strings'),
    text: [
      t('Режеш. Десетата. Стотната. С всяка една някое дете далеч горе спира да пее и се събужда. С всяка една Аурелия чува малко по-малко хора — и малко повече себе си.',
        'You cut. The tenth. The hundredth. With each one, a child far above stops singing and wakes. With each one, Aurelia hears a little less of people — and a little more of herself.'),
      t('Остава само най-дебелата — тази, която води нагоре, към центъра. Към Тео. Ако я прережеш отдолу, той ще падне от решетката.',
        'Only the thickest remains — the one leading up to the centre. To Theo. Cut it from below and he will fall from the lattice.'),
      t('Оставяш я. Засега.', 'You leave it. For now.')
    ],
    fx: { set: { strings_cut: true } },
    choices: [{ text: t('Нагоре, към сърцето', 'Up, to the heart'), to: 'c_heart_view', icon: 'favorite' }]
  },

  c_servant: {
    act: 2, scene: 'garden', art: 'xera', title: t('Залата на ветровете', 'The Hall of Winds'),
    text: [
      t('В бялата одежда никой не те поглежда. Носиш подноси с прозрачни плодове по стъклени коридори, докато не стигаш Залата на ветровете — купол, през който се вижда цялото небе. Там вечерят Певците. Начело на масата седи Матрона Ксера — жена със сребърни очи и глас, от който чашите звънят.',
        'In the white robe no one looks at you. You carry trays of translucent fruit through glass corridors until you reach the Hall of Winds — a dome through which the whole sky is visible. The Singers dine there. At the head of the table sits Matron Xera — a woman with silver eyes and a voice that makes the glasses ring.'),
      t('— След три нощи — казва тя — ще направим Великия десятък. Всички гласове от всички кули. Аурелия ще се издигне над бурята и над мъглата, до Зенита, откъдето дойдоха старите. И никога повече няма да слизаме.',
        '“In three nights,” she says, “we will take the Great Tithe. Every voice from every tower. Aurelia will rise above the storm and the fog, to the Zenith the Old Ones came from. And we will never descend again.”'),
      t('— А кулите? — пита някой. — Кулите ще потънат. Мъглата и без това се надига.', '“And the towers?” someone asks. “The towers will sink. The fog is rising anyway.”'),
      t('На масата пред нея, в ковчеже от кост, лежи камертон от тъмен метал. Диригентският камертон. С него тя управлява Хорала.', 'On the table before her, in a casket of bone, lies a fork of dark metal. The Conductor’s Fork. With it she rules the Choir.')
    ],
    fx: { set: { plan_known: true }, codex: ['zenith', 'xera'], quest: { q_wound: 'active' } },
    compass: t('Стрелката сочи камертона. Но и Ксера сочи с поглед към него — сякаш те чака.', 'The needle points at the fork. But Xera’s gaze points at it too — as if she were waiting for you.'),
    choices: [
      { text: t('Открадни камертона — в мига, в който тя вдигне чашата', 'Steal the fork — the instant she raises her glass'), icon: 'back_hand',
        puzzle: { type: 'timing', label: t('Ловки пръсти', 'Quick Fingers'), zone: 0.14, speed: 1.2, bonus: s => (s.dah >= 7 ? 0.04 : 0), pass: 'c_stole', fail: 'c_captured' } },
      { text: t('Изчакай и проследи Ксера след вечерята', 'Wait and follow Xera after dinner'), to: 'x_archive', icon: 'visibility' },
      { text: t('Разлей виното върху рамото ѝ — нека те забележи', 'Spill wine on her shoulder — let her notice you'), to: 'a2_xera', icon: 'wine_bar', fx: { set: { bold: true } } }
    ]
  },

  c_stole: {
    act: 2, scene: 'garden', art: 'tuning', title: t('Камертонът', 'The Fork'), sfxEnter: 'chime',
    text: [
      t('Пръстите ти се затварят около камертона. Метален е, но е топъл като нещо живо. Щом го докосваш, за част от секундата чуваш всичко: двеста детски гласа, тежкото дишане на Цитаделата, бурята далеч на запад. И един глас, по-близо от всички останали — Тео. Той пее и плаче.',
        'Your fingers close around the fork. It is metal, yet warm as something alive. The moment you touch it, for a fraction of a second you hear everything: two hundred children’s voices, the Citadel’s heavy breathing, the storm far to the west. And one voice, closer than all the rest — Theo. He is singing and crying.'),
      t('Излизаш, без никой да те спре.', 'You walk out with no one stopping you.'),
      t('Само Ксера, без да се обръща, се усмихва.', 'Only Xera, without turning, smiles.')
    ],
    fx: { add: ['tuning'], codex: ['tuning'] },
    choices: [{ text: t('Към сърцето — сега, преди да е разбрала', 'To the heart — now, before she realises'), to: 'c_heart_view', icon: 'favorite' }]
  },

  a2_xera: {
    act: 2, scene: 'garden', art: 'xera', title: t('Стъклената градина', 'The Glass Garden'),
    chapter: { num: t('Част II', 'Part II'), title: t('Пътища през вятъра', 'Roads Through the Wind') },
    text: [
      t('Стъклената градина е на върха на Аурелия, над облаците, където слънцето никога не залязва напълно. Растения от кристал звънтят на вятъра.',
        'The Glass Garden crowns Aurelia, above the clouds, where the sun never fully sets. Crystal plants chime in the wind.'),
      [s => f(s, 'bold'), t('— Смела си — казва Ксера. — Или глупава. При Ирис беше същото.', '“You’re brave,” says Xera. “Or foolish. It was the same with Iris.”')],
      t('Ксера те гледа със сребърните си очи, които не виждат нищо и всичко.', 'Xera regards you with her silver eyes, which see nothing and everything.'),
      t('— Ирис беше най-добрата ми певица — казва тя. — Можеше да накара Цитаделата да танцува. После слезе в мъглата и се върна с идеи. Че мъглата била майка. Че трябвало да се „приберем у дома“. — Усмихва се. — Наложи се да я пусна да си върви. Надолу.',
        '“Iris was my finest singer,” she says. “She could make the Citadel dance. Then she went down into the fog and came back with ideas. That the fog was a mother. That we should ‘go home’.” She smiles. “I had to let her go. Downward.”'),
      t('Оставя думите да увиснат във въздуха.', 'She lets the words hang in the air.'),
      t('— Аурелия умира, Вела. Ако я пуснем, ще падне, а с нея и петнадесет хиляди души. Аз мога да я издигна над бурята, до Зенита. Трябва ми само глас, по-силен от моя. Твоят. — Пауза. — Пей до мен на Равноденствието и ще пусна брат ти. Обещавам.',
        '“Aurelia is dying, Vela. If we let her go she will fall, and fifteen thousand souls with her. I can raise her above the storm, to the Zenith. I need only a voice stronger than mine. Yours.” A pause. “Sing beside me at the Equinox and I will release your brother. I promise.”')
    ],
    fx: { codex: ['xera', 'zenith'] },
    compass: t('Стрелката се върти бясно между Ксера и теб. Едната от вас ще изгуби всичко.', 'The needle spins wildly between Xera and you. One of you will lose everything.'),
    choices: [
      { text: t('„Съгласна съм.“', '“I agree.”'), to: 'x_lesson', icon: 'handshake', fx: { set: { pact_xera: true } } },
      { text: t('„Съгласна съм.“ (Лъжеш.)', '“I agree.” (You’re lying.)'), to: 'x_lesson', icon: 'theater_comedy', fx: { set: { pact_false: true } } },
      { text: t('„Ти си убила майка ми.“ Хвърли се към нея.', '“You killed my mother.” Lunge at her.'), to: 'x_cell', icon: 'bolt', fx: { dah: -1, set: { attacked: true } } }
    ]
  },

  x_lesson: {
    act: 2, scene: 'garden_night', art: 'score', title: t('Песента на подема', 'The Rising Song'), sfxEnter: 'choir',
    text: [
      t('Ксера те учи три нощи. Учи те да пееш с корема, а не с гърлото. Учи те да чуваш как Цитаделата отговаря — с топлина в стените, с промяна в посоката на вятъра.',
        'Xera teaches you for three nights. She teaches you to sing from the belly, not the throat. She teaches you to hear the Citadel answer — warmth in the walls, a shift in the wind.'),
      t('На третата нощ те води до раната в хълбока на Аурелия. Посивялата плът се рони под пръстите ти.', 'On the third night she takes you to the wound in Aurelia’s flank. The greyed flesh crumbles under your fingers.'),
      t('— Сто години я крепя — казва Ксера и за първи път гласът ѝ трепва. — Сто години, Вела. Знаеш ли колко деца прави това? — После се изправя. — Сега. Песента на подема. Седем тона. Повтори ги след мен.',
        '“A hundred years I’ve held her up,” Xera says, and for the first time her voice wavers. “A hundred years, Vela. Do you know how many children that is?” Then she straightens. “Now. The Rising Song. Seven notes. Repeat them after me.”')
    ],
    choices: [
      { text: t('Повтори след нея', 'Repeat after her'), icon: 'queue_music',
        puzzle: { type: 'song', length: 6, label: t('Песента на подема', 'The Rising Song'),
          pass: 'x_night', fail: 'x_night',
          passFx: { glas: 2, add: ['score'], set: { song_rise: true }, codex: ['zenith'] },
          failFx: { glas: 1, add: ['score'], set: { song_rise: true, song_rough: true }, codex: ['zenith'] } } }
    ]
  },

  x_cell: {
    act: 2, scene: 'inside', art: 'singer', title: t('Мехурът', 'The Bladder Cell'),
    text: [
      [s => f(s, 'attacked'), t('Ръцете ти стигат до нея — и минават през нея. Ксера е отражение в стъклото, а истинската стои зад теб и въздиша. Певците те събарят.',
        'Your hands reach her — and pass through her. Xera is a reflection in the glass; the real one stands behind you and sighs. The Singers bring you down.')],
      t('Килията ти е мехур от плът, който пропуска светлина и звук, но не и теб. Цяла нощ слушаш как Хоралът пее някъде над теб и сред двеста гласа ти се струва, че различаваш един.',
        'Your cell is a bladder of flesh that lets through light and sound but not you. All night you hear the Choir singing somewhere above, and among two hundred voices you think you can make out one.'),
      t('В най-тъмния час стената омеква. През нея минава ръка, после рамо, после изгорялата превръзка на Певец.', 'In the darkest hour the wall softens. A hand comes through it, then a shoulder, then a Singer’s burnt blindfold.'),
      t('— Казвам се Орин — шепне мъжът. — Аз също искам да я спра. Тръгвай.', '“My name is Orin,” the man whispers. “I want to stop her too. Come.”')
    ],
    fx: { set: { orin_met: true }, quest: { q_orin: 'active' } },
    compass: t('Стрелката сочи Орин. Каквото и да ще изгубиш, ще е заради него. Или благодарение на него.', 'The needle points at Orin. Whatever you will lose will be because of him. Or thanks to him.'),
    choices: [
      { text: t('Тръгни с него', 'Go with him'), to: 'o_dock', icon: 'handshake', fx: { orin: 1, set: { orin_trust: true } } },
      { text: t('Тръгни, но сама', 'Go, but alone'), to: 'c_vents', icon: 'person' }
    ]
  },

  x_night: {
    act: 2, scene: 'garden_night', art: 'compass', title: t('Слез', 'Descend'), sfxEnter: 'whisper',
    text: [
      [s => f(s, 'song_rough'), t('Сбъркваш тона на шестата нота и Ксера присвива устни. — Ще стигне — казва. — Трябва да стигне.', 'You miss the sixth note and Xera purses her lips. “It will do,” she says. “It has to.”')],
      [s => f(s, 'song_rise') && !f(s, 'song_rough'), t('Седемте тона излизат от теб чисти като лед. Стените на Аурелия затоплят. Ксера мълчи дълго и после казва само: — Ирис.', 'The seven notes leave you clear as ice. Aurelia’s walls grow warm. Xera is silent a long time, then says only: “Iris.”')],
      t('Нощта преди Равноденствието. Аурелия спи неспокойно; на запад вече се събира буря.', 'The night before the Equinox. Aurelia sleeps uneasily; a storm is already gathering in the west.'),
      t('Компасът в джоба ти се затопля. Изваждаш го. Стрелката сочи надолу — право надолу, през пода, през камбаната, към мъглата. И за първи път от шест години чуваш нещо в бръмченето му. Дума.',
        'The compass in your pocket grows warm. You take it out. The needle points down — straight down, through the floor, through the bell, to the fog. And for the first time in six years you hear something in its hum. A word.'),
      t('„Слез.“ С гласа на майка ти.', '“Descend.” In your mother’s voice.')
    ],
    fx: { quest: { q_mother: 'active' } },
    choices: [
      { text: t('Вслушай се. Следвай стрелката.', 'Listen. Follow the needle.'), to: 'c_vents', icon: 'explore', fx: { syanka: 2, set: { heard_mother: true } } },
      { text: t('Промъкни се в архива на Ксера', 'Sneak into Xera’s archive'), to: 'x_archive', icon: 'menu_book' },
      { text: t('Остани в стаята. Утре ще пееш.', 'Stay in your room. Tomorrow you sing.'), to: 'c_heart_view', icon: 'bed' }
    ]
  },

  x_archive: {
    act: 2, scene: 'archive', art: 'archive', title: t('Архивът на гласовете', 'The Archive of Voices'),
    text: [
      t('Архивът е кристална библиотека, в която вместо книги има гласове. Докосваш една призма и тя проговаря — запис на някакъв стар учен, мъртъв от триста години.',
        'The archive is a crystal library where instead of books there are voices. You touch a prism and it speaks — a recording of some old scientist, dead three hundred years.'),
      t('„…проект „Медуза“: използвахме спорите на Литанията, за да отгледаме летящи организми. Те са невероятно чувствителни към звук. Литанията… изглежда протестира. Регистрираме структурирани сигнали от мицела. Шефът казва да ги игнорираме…“',
        '“…Project Medusa: we used the Litany’s spores to grow flying organisms. They are incredibly sensitive to sound. The Litany… appears to be protesting. We are recording structured signals from the mycelium. The boss says to ignore them…”'),
      t('Друга призма. Гласът на Ксера, млад: „Ирис е права. Те искат да се приберат. Но ако Аурелия слезе, ще трябва да живеем долу, в мъглата, като животни. Не. Никога.“',
        'Another prism. Xera’s voice, young: “Iris is right. They want to go home. But if Aurelia descends we’ll have to live down there in the fog, like animals. No. Never.”'),
      t('Най-малката призма не говори. Пее. Откъсваш я от поставката — ехо, кристално и топло.', 'The smallest prism doesn’t speak. It sings. You pull it from its stand — an echo, crystalline and warm.')
    ],
    fx: { set: { truth_sky: true }, echo: 1, codex: ['medusa', 'echoes'], quest: { q_wound: 'done' } },
    compass: t('Стрелката сочи призмата с гласа на Ксера. Тя вече е изгубила нещо. Ти — още не.', 'The needle points at the prism with Xera’s voice. She has already lost something. You — not yet.'),
    choices: [{ text: t('Към сърцето', 'To the heart'), to: 'c_heart_view', icon: 'favorite' }]
  }
}
