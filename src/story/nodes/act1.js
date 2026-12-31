// ПРОЛОГ и ЧАСТ I - Десятъкът на гласовете
import { t } from '../t'
const f = (s, k) => !!s.flags[k]
const has = (s, i) => s.items.includes(i)

export default {
  prolog: {
    act: 0, scene: 'title_low', art: 'citadel',
    title: t('Пролог', 'Prologue'),
    chapter: { num: t('Пролог', 'Prologue'), title: t('Светът под бялото', 'The World Beneath the White') },
    text: [
      t('Преди триста години хората научиха земята да се лекува сама. Нарекоха лекарството Литания, облак от живи спори, които трябваше да изядат отровите на Генетичните войни.',
        'Three hundred years ago people taught the earth to heal itself. They called the cure the Litany, a cloud of living spores meant to eat the poisons of the Gene Wars.'),
      t('Литанията изяде отровите. После изяде градовете. После нивите, пътищата и гробищата. Днес светът е бяло море от мъгла, от което стърчат само най-високите кули.',
        'The Litany ate the poisons. Then it ate the cities. Then the fields, the roads and the graveyards. Today the world is a white sea of fog, and only the tallest towers rise above it.'),
      t('Над мъглата плуват Цитаделите, живи медузи, големи колкото планини, а на гърбовете им са построени градове от стъкло и кост. Не пият вода и не ядат хляб. Хранят се с песен. И веднъж в годината слизат да вземат своя десятък: децата с най-чисти гласове.',
        'Above the fog drift the Citadels, living jellyfish as large as mountains, with cities of glass and bone built upon their backs. They drink no water and eat no bread. They feed on song. And once a year they descend to take their tithe: the children with the purest voices.'),
      t('Ти си Вела, дъщерята на Ирис. На седемнадесет си. Пазиш Мъгления звън на Кулата Сирин. Майка ти слезе в мъглата преди шест години и не се върна. Остави ти един компас и един брат.',
        'You are Vela, daughter of Iris. You are seventeen. You keep the Fog Bell of Sirin Tower. Your mother went down into the fog six years ago and never came back. She left you a compass and a brother.'),
      // минали животи: светът помни предишните ти игри
      [s => (s.past || []).includes('lost'), t('Понякога сънуваш, че вече си живяла този ден. Че си умряла в него. Събуждаш се с вкус на мъгла в устата.', 'Sometimes you dream that you have lived this day before. That you died in it. You wake with the taste of fog in your mouth.')],
      [s => (s.past || []).some(e => ['freewind', 'chorus', 'root', 'zenith', 'beneath'].includes(e)), t('Някъде дълбоко в теб звъни спомен за светлина, която още не си видяла.', 'Somewhere deep inside you a memory rings, of a light you have not yet seen.')],
      [s => (s.past || []).includes('mother'), t('Компасът е топъл в дланта ти. Преди не беше.', 'The compass is warm in your palm. It never used to be.')],
      t('Днес е денят на Десятъка.', 'Today is the day of the Tithe.')
    ],
    fx: { codex: ['litany'] },
    choices: [{ text: t('Отвори очи', 'Open your eyes'), to: 's1_bell', icon: 'visibility' }]
  },

  s1_bell: {
    act: 1, scene: 'tower_dawn', art: 'bell',
    title: t('Мъгленият звън', 'The Fog Bell'),
    chapter: { num: t('Част I', 'Part I'), title: t('Десятъкът на гласовете', 'The Tithe of Voices') },
    text: [
      { oneOf: [
        t('Зората е мръсно-златна. Мъглата е по-високо от всякога, облизва седмия кат на кулата, там, където до миналата година още простираха пране.',
          'Dawn comes dirty gold. The fog is higher than ever, it licks the seventh storey, where only last year people still hung out their washing.'),
        t('Зората изгрява като рана, червена и бавна. Мъглата е по-високо от всякога и облизва седмия кат, където миналото лято още простираха пране.',
          'Dawn rises like a wound, red and slow. The fog is higher than ever, lapping at the seventh storey where last summer people still hung their washing.')
      ] },
      t('Някъде долу, в бялото, нещо огромно въздиша.', 'Somewhere below, in the white, something enormous sighs.'),
      t('Хващаш въжето на Звъна, но не биеш. В този миг компасът в джоба ти се затопля. Изваждаш го. Стрелката, която цял живот е трепкала безцелно, сега стои неподвижна като забит пирон. Сочи надолу, към двора, към Тео, който рисува с тебешир кит върху плочите и си тананика.',
        'You grip the bell rope but do not ring. In that moment the compass in your pocket grows warm. You take it out. The needle that has trembled aimlessly all your life now stands still as a driven nail. It points down into the yard, at Theo, who is chalking a whale onto the flagstones and humming.'),
      t('После слънцето угасва. Над кулата бавно минава сянка, широка колкото света.', 'Then the sun goes out. A shadow as wide as the world slides slowly over the tower.'),
      t('Аурелия е подранила.', 'Aurelia has come early.')
    ],
    fx: { add: ['compass'], codex: ['compass'], quest: { q_theo: 'active' } },
    compass: t('Стрелката сочи брат ти. Не на север. Никога на север.', 'The needle points at your brother. Not north. Never north.'),
    choices: [
      { text: t('Тичай при Тео и го скрий в старите цистерни', 'Run to Theo and hide him in the old cisterns'), to: 's1_hide', icon: 'directions_run' },
      { text: t('Удари Звъна в стария ритъм, три кратки, един дълъг. Кулата трябва да се събере.', 'Ring the Bell in the old rhythm, three short, one long. The tower must gather.'), to: 's1_ring', icon: 'notifications_active', sfx: 'bell' },
      { text: t('Вдигни далекогледа към Цитаделата. Искаш да видиш врага.', 'Raise the spyglass to the Citadel. You want to see the enemy.'), to: 's1_spy', icon: 'travel_explore' }
    ]
  },

  s1_spy: {
    act: 1, scene: 'citadel_approach', art: 'citadel',
    title: t('През напуканото стъкло', 'Through the Cracked Lens'),
    text: [
      t('През напуканото стъкло Аурелия е едновременно красива и отвратителна. Камбаната ѝ е прозрачна плът, през която пулсират сини вени, и е широка цяла миля. По гърба ѝ се катерят кули от бяло стъкло, мостове и висящи градини. Отдолу се влачат пипала, дълги колкото реки, и опипват покривите.',
        'Through the cracked lens Aurelia is beautiful and revolting at once. Her bell is translucent flesh with blue veins pulsing through it, a full mile wide. White glass towers, bridges and hanging gardens climb her back. Beneath her drag tentacles as long as rivers, feeling over the rooftops.'),
      t('Но виждаш и друго. На левия ѝ хълбок плътта е посивяла и напукана като стара глина. От раната капе нещо лъскаво и пада в мъглата като бавен дъжд.',
        'But you see something else. On her left flank the flesh has gone grey and cracked like old clay. Something glittering drips from the wound and falls into the fog like slow rain.'),
      t('Една от капките пада на перваза до теб, и звънва. Не е вода. Кристал е, топъл, и в него, ако доближиш ухо, нещо тихо пее.',
        'One of the drops lands on the sill beside you, and chimes. It isn’t water. It’s a crystal, warm, and if you put your ear to it, something inside softly sings.'),
      t('Цитаделата е болна. Може би умира. Животно, което умира, е най-гладно.', 'The Citadel is sick. Perhaps dying. A dying animal is the hungriest.')
    ],
    fx: { set: { saw_wound: true }, echo: 1, codex: ['citadels', 'echoes'], quest: { q_wound: 'active' } },
    compass: t('Стрелката трепва към раната, и после бавно, неохотно, обратно към Тео.', 'The needle flicks toward the wound, then slowly, reluctantly, back to Theo.'),
    choices: [
      { text: t('Изтичай при Тео и го скрий в цистерните', 'Run to Theo and hide him in the cisterns'), to: 's1_hide', icon: 'directions_run' },
      { text: t('Бий Звъна. Всички трябва да знаят.', 'Ring the Bell. Everyone must know.'), to: 's1_ring', icon: 'notifications_active', sfx: 'bell' }
    ]
  },

  s1_hide: {
    act: 1, scene: 'cistern', art: 'tendril',
    title: t('Цистерните', 'The Cisterns'),
    text: [
      t('Цистерните миришат на ръжда и застояла вода. Свивате се с Тео зад прогнилия филтър, а горе пипалата вече опипват кулата, чуваш как стъклата пеят под допира им. Те не търсят с очи. Търсят със слух.',
        'The cisterns smell of rust and stale water. You and Theo crouch behind the rotten filter while above, the tentacles feel along the tower, you hear the windowpanes sing at their touch. They do not search with eyes. They search by ear.'),
      t('И Тео, твоят глупав, прекрасен Тео, започва да си тананика от страх. Тихо, съвсем тихо. Но гласът му е чист като вода в кристал и през решетката над вас се спуска бледо пипало, бавно и любопитно, като пръст към пламък.',
        'And Theo, your foolish, wonderful Theo, starts humming from fear. Softly, so softly. But his voice is clear as water in crystal, and through the grate above you a pale tentacle descends, slow and curious, like a finger toward a flame.')
    ],
    compass: t('Стрелката се върти. За първи път изглежда, че не знае.', 'The needle spins. For the first time it seems not to know.'),
    choices: [
      { text: t('Запей му приспивната на мама, ниско, по-ниско от неговия глас, за да го заглушиш', 'Sing him Mother’s lullaby, low, lower than his voice, to drown it out'), icon: 'music_note', sfx: 'song',
        check: { stat: 'glas', dc: 9, pass: 's1_hidden_ok', fail: 's1_taken', label: t('Приспивна', 'Lullaby') } },
      { text: t('Запуши устата му и спри да дишаш', 'Cover his mouth and stop breathing'), icon: 'front_hand', hint: t('Чист късмет', 'Pure luck'),
        random: [{ w: 1, to: 's1_hidden_ok' }, { w: 2, to: 's1_taken' }] },
      { text: t('Изскочи от скривалището и изкрещи, нека пипалото вземе теб', 'Leap out and scream, let the tentacle take you instead'), icon: 'campaign', to: 's1_tendril', fx: { set: { decoy: true } } }
    ]
  },

  s1_taken: {
    act: 1, scene: 'citadel_approach', art: 'tendril',
    title: t('Пипалото', 'The Tentacle'), sfxEnter: 'heartbeat',
    text: [
      t('Пипалото се увива около Тео меко, почти нежно, и го вдига. Той не крещи. Гледа те с широко отворени очи и пее, защото вече не може да спре: Цитаделата пее през него.',
        'The tentacle wraps around Theo softly, almost tenderly, and lifts him. He doesn’t scream. He looks at you wide-eyed and sings, because he can no longer stop: the Citadel is singing through him.'),
      t('Покривът под краката ти вече се накланя. Решавай. Сега.', 'The roof is already tilting under your feet. Decide. Now.')
    ],
    timer: { sec: 7, to: 's1_fall', fx: { dah: -1 }, msg: t('Колебаеш се миг твърде дълго. Второ пипало те помита от покрива.', 'You hesitate a heartbeat too long. A second tentacle sweeps you off the roof.') },
    choices: [
      { text: t('Хвани се за пипалото и не пускай', 'Grab the tentacle and don’t let go'), to: 's1_tendril', icon: 'pan_tool', sfx: 'whoosh' },
      { text: t('Извади ножа и режи!', 'Draw your knife and cut!'), icon: 'swords',
        battle: { enemy: 'tentacle', win: 's1_cut_free', lose: 's1_fall', winFx: { codex: ['citadels'] } } }
    ]
  },

  s1_cut_free: {
    act: 1, scene: 'citadel_approach', art: 'tendril',
    title: t('Отрязаното', 'Severed'), sfxEnter: 'impact',
    text: [
      t('Пипалото се откъсва с вой, който кара стъклата на цялата кула да се пръснат. Тео пада в ръцете ти, мокър, ледено студен, жив.',
        'The tentacle tears away with a howl that shatters every window in the tower. Theo falls into your arms, wet, ice-cold, alive.'),
      t('За един безкраен дъх небето мълчи. После Аурелия реве и спуска не едно, а десет пипала. Тя не забравя глас. И не прощава рана.',
        'For one endless breath the sky is silent. Then Aurelia roars and lowers not one tentacle but ten. She doesn’t forget a voice. And she doesn’t forgive a wound.')
    ],
    fx: { set: { cut_tentacle: true } },
    choices: [
      { text: t('Грабни го и бягай към цистерните', 'Grab him and run for the cisterns'), icon: 'directions_run', hint: t('Десет пипала срещу двама', 'Ten tentacles against two'),
        random: [{ w: 2, to: 's1_hidden_ok' }, { w: 1, to: 's1_tendril', fx: { set: { decoy: true } } }] },
      { text: t('Хвърли се между него и пипалата. Нека вземат теб.', 'Throw yourself between him and the tentacles. Let them take you.'), icon: 'shield', to: 's1_tendril', fx: { set: { decoy: true } } }
    ]
  },

  s1_tendril: {
    act: 1, scene: 'sky_flight', art: 'tendril',
    title: t('Между небето и бялото', 'Between Sky and White'),
    text: [
      t('Издигате се. Кулата Сирин става играчка, после игла, после нищо. Мъглата под вас е безкрайна и бяла, а над вас расте Аурелия, цяло небе от светеща плът.',
        'You rise. Sirin Tower becomes a toy, then a needle, then nothing. The fog below is endless and white, and above you Aurelia grows, an entire sky of glowing flesh.'),
      [s => f(s, 'decoy'), t('Пипалото носи само теб. Отдолу виждаш малка фигурка, която тича по покрива и маха с ръце. Тео е излязъл да те гони. Второ пипало се спуска към него като въпрос, на който никой не може да откаже.',
        'The tentacle carries only you. Below, a small figure runs across the roof, waving. Theo has come out after you. A second tentacle bends toward him like a question no one can refuse.')],
      t('Ръцете ти горят. Плътта под тях е хлъзгава от студена роса. Още двеста метра до отворите в долната камбана. Още сто и деветдесет.',
        'Your arms burn. The flesh beneath them is slick with cold dew. Two hundred metres to the openings in the lower bell. One hundred and ninety.')
    ],
    compass: t('Стрелката сочи нагоре. Но трепери, сякаш се страхува вместо теб.', 'The needle points up. But it trembles, as if afraid on your behalf.'),
    choices: [
      { text: t('Стисни зъби и се катери', 'Grit your teeth and climb'), icon: 'hiking',
        check: { stat: 'dah', dc: 9, pass: 'c_hold', fail: 's1_fall', label: t('Изкачване', 'The Climb') } },
      { text: t('Увий колана си около пипалото и се остави да те носи', 'Loop your belt around the tentacle and let it carry you'), icon: 'link', hint: t('По-бавно, и по-непредсказуемо', 'Slower, and less predictable'),
        random: [{ w: 3, to: 'c_hold', fx: { dah: -1 } }, { w: 1, to: 's1_fall' }] }
    ]
  },

  s1_fall: {
    act: 1, scene: 'falling', art: 'fog', title: t('Падане', 'Falling'), sfxEnter: 'fall',
    text: [
      t('Пръстите ти се изплъзват.', 'Your fingers slip.'),
      t('Падаш дълго, толкова дълго, че страхът свършва и остава само учудване. Аурелия се отдалечава нагоре като луна. Вятърът пищи в ушите ти. Мъглата се надига да те посрещне, бяла, мека, безкрайна.',
        'You fall for a long time, so long that fear runs out and only wonder remains. Aurelia recedes upward like a moon. The wind shrieks in your ears. The fog rises to meet you, white, soft, endless.'),
      t('Всички на Кулата знаят какво става с онези, които паднат в мъглата.', 'Everyone on the Tower knows what happens to those who fall into the fog.'),
      t('Всъщност никой на Кулата не знае.', 'In truth, no one on the Tower knows.')
    ],
    fx: { dah: -2, syanka: 2 },
    choices: [{ text: t('Затвори очи', 'Close your eyes'), to: 'f1_mycel', icon: 'visibility_off' }]
  },

  s1_ring: {
    act: 1, scene: 'tower_dawn', art: 'bell', title: t('Всички горе', 'All Hands Up'), sfxEnter: 'bell',
    text: [
      t('Звънът се разлива над кулата, три кратки, един дълъг, ритъмът, който значи „всички горе“. Хората излизат от вратите като пясък от пукнат часовник: рибари на мъгла, плетачки на въжета, старци и деца.',
        'The Bell spills over the tower, three short, one long, the rhythm that means “all hands up.” People pour from their doors like sand from a cracked hourglass: fog-fishers, rope-weavers, the old and the young.'),
      t('Откачаш от Звъна малкото сребърно езиче, което майка ти изкова. То винаги е звъняло само за теб. Пъхаш го в джоба си.',
        'You unhook the small silver clapper your mother forged for the Bell. It has only ever rung for you. You slip it into your pocket.'),
      t('На площадката чака старейшината Даро, облечен в празничната си ризница от бутилкови капачки. Той вече е решил.',
        'On the landing waits Elder Daro in his festival mail of bottle caps. He has already decided.'),
      t('- Вела. Тео има най-чистия глас на кулата. Ако го дадем доброволно, Певците ще ни оставят на мира още година. Ако го крием… помниш какво стана с Кулата Ибис.',
        '“Vela. Theo has the purest voice in the tower. If we give him freely, the Singers will leave us in peace another year. If we hide him… you remember what happened to Ibis Tower.”'),
      t('Всички помнят. От Ибис остана само скелет, обрасъл в бяло.', 'Everyone remembers. Of Ibis only a skeleton remains, overgrown with white.')
    ],
    fx: { add: ['bell'], codex: ['tithe'] },
    compass: t('Стрелката сочи Даро. После теб. После мъглата. Ако компасът можеше да въздиша, щеше.', 'The needle points at Daro. Then at you. Then at the fog. If a compass could sigh, it would.'),
    choices: [
      { text: t('„Няма да го получат.“ Застани срещу Даро пред цялата кула.', '“They won’t have him.” Stand against Daro before the whole tower.'), to: 's1_defy', icon: 'shield' },
      { text: t('„Вземете мен вместо него.“', '“Take me instead.”'), to: 's1_offer', icon: 'volunteer_activism' },
      { text: t('Кимни мълчаливо. После, щом всички погледнат нагоре, грабни Тео и бягай към цистерните.', 'Nod in silence. Then, when everyone looks up, grab Theo and run for the cisterns.'), to: 's1_hide', icon: 'directions_run' }
    ]
  },

  s1_offer: {
    act: 1, scene: 'citadel_approach', art: 'singer', title: t('Изпитанието', 'The Test'),
    text: [
      t('Певците слизат по лъчи светлина, тънки фигури в бели одежди, с превръзки на очите. Всеки Певец е сляп. Казват, че така чуват по-добре.',
        'The Singers descend on beams of light, slender figures in white robes, eyes bound. Every Singer is blind. They say it helps them hear.'),
      t('Пред теб спира най-високият. Накланя глава като птица.', 'The tallest stops before you. He tilts his head like a bird.'),
      t('- Предлагаш себе си. Тогава пей.', '“You offer yourself. Then sing.”'),
      t('Няма музика. Няма въздух в дробовете ти. Има само цялата кула, която гледа, и Тео, който стиска ръката ти до болка.',
        'There is no music. There is no air in your lungs. There is only the whole tower watching, and Theo squeezing your hand until it hurts.')
    ],
    fx: { codex: ['singers'] },
    choices: [
      { text: t('Запей песента на мъглата, която мама пееше на брега', 'Sing the fog-song Mother used to sing on the shore'), icon: 'music_note', sfx: 'song',
        check: { stat: 'glas', dc: 10, label: t('Песен за Певеца', 'Song for the Singer'), bonus: s => (has(s, 'bell') ? 2 : 0), bonusLabel: t('Сребърното езиче', 'Silver Clapper'), pass: 's1_offer_pass', fail: 's1_offer_fail' } },
      { text: t('Не пей. Погледни го в превръзката и кажи: „Цитаделата ви умира. Видях раната.“', 'Don’t sing. Look into his blindfold and say: “Your Citadel is dying. I saw the wound.”'), icon: 'record_voice_over',
        req: { label: t('Трябва да си видяла раната на Цитаделата', 'You must have seen the Citadel’s wound'), test: s => f(s, 'saw_wound') }, to: 'a2_xera', fx: { set: { bold: true } } }
    ]
  },

  s1_offer_pass: {
    act: 1, scene: 'citadel_approach', art: 'singer', title: t('Като Ирис', 'Like Iris'),
    text: [
      t('Гласът ти излиза дрезгав, после се изчиства, после става нещо, което не си подозирала, че носиш. Стъклата по прозорците на кулата затрептяват. Някой започва да плаче.',
        'Your voice comes out hoarse, then clears, then becomes something you never knew you carried. The tower’s windowpanes tremble. Someone begins to weep.'),
      t('Певецът мълчи дълго. После казва тихо, само на теб:', 'The Singer is silent a long time. Then he says, softly, for you alone:'),
      t('- Ти пееш като Ирис.', '“You sing like Iris.”'),
      t('Пипалата се спускат и вдигат и теб, и Тео. Цитаделата е гладна и не се пазари.', 'The tentacles descend and lift both you and Theo. The Citadel is hungry and does not bargain.'),
      t('- Обещахте! - крещиш.', '“You promised!” you scream.'),
      t('- Нищо не сме обещавали - отвръща Певецът. - Само слушахме.', '“We promised nothing,” the Singer replies. “We only listened.”')
    ],
    fx: { glas: 1 },
    choices: [{ text: t('Нагоре, към Цитаделата', 'Up, to the Citadel'), to: 'a2_xera', icon: 'north', sfx: 'whoosh' }]
  },

  s1_offer_fail: {
    act: 1, scene: 'citadel_approach', art: 'singer', title: t('Пукнатината', 'The Crack'),
    text: [
      t('Гласът ти се пропуква на втория тон. Нищо. Празнота. Певецът се обръща, сякаш вече не съществуваш, и протяга ръка към Тео.',
        'Your voice cracks on the second note. Nothing. Emptiness. The Singer turns away as if you no longer exist and reaches for Theo.'),
      t('Пипалото взема брат ти. А ти, преди да помислиш, се хвърляш след него.', 'The tentacle takes your brother. And before you can think, you throw yourself after him.')
    ],
    fx: { glas: -1 },
    choices: [{ text: t('Хвани се за пипалото', 'Grab the tentacle'), to: 's1_tendril', icon: 'pan_tool', sfx: 'whoosh' }]
  },

  s1_defy: {
    act: 1, scene: 'citadel_approach', art: 'xera', title: t('Матроната', 'The Matron'),
    text: [
      t('- Няма да го получат.', '“They won’t have him.”'),
      t('Казваш го тихо, но кулата е толкова тиха, че те чуват и на най-долния кат. Даро пребледнява. Някой зад теб казва „правилно“, някой друг, „луда“. Тълпата се разцепва като стар плат.',
        'You say it quietly, but the tower is so silent they hear you on the lowest floor. Daro goes pale. Someone behind you says “right,” someone else “mad.” The crowd tears like old cloth.'),
      t('И тогава от небето слиза не Певец, а платформа, огромно венчелистче от стъкло. На него стои жена в рокля от пера и светлина, без превръзка на очите. Очите ѝ са сребърни и празни.',
        'And then not a Singer descends from the sky, but a platform, an enormous petal of glass. On it stands a woman in a gown of feathers and light, her eyes unbound. Her eyes are silver and empty.'),
      t('Матрона Ксера. Господарката на Аурелия. Никой не я е виждал от тридесет години.', 'Matron Xera. Mistress of Aurelia. No one has seen her in thirty years.'),
      t('Тя не гледа Тео. Гледа компаса, който свети в ръката ти.', 'She does not look at Theo. She looks at the compass glowing in your hand.'),
      t('- Откъде го имаш, момиче? - пита тихо. - Това е на Ирис.', '“Where did you get that, girl?” she asks softly. “That belongs to Iris.”')
    ],
    fx: { codex: ['xera'] },
    compass: t('Стрелката сочи право в Ксера. Не трепва. Компасът я познава.', 'The needle points straight at Xera. It doesn’t waver. The compass knows her.'),
    choices: [
      { text: t('„Тя беше моя майка.“', '“She was my mother.”'), to: 'a2_xera', icon: 'family_restroom', fx: { set: { told_mother: true } } },
      { text: t('„Намерих го. В мъглата.“ (лъжа)', '“I found it. In the fog.” (a lie)'), to: 'a2_xera', icon: 'theater_comedy', fx: { syanka: 1, set: { lied_xera: true } } },
      { text: t('Хвърли компаса в мъглата, преди да ти го вземе', 'Throw the compass into the fog before she takes it'), to: 's1_throw', icon: 'sports_handball', fx: { remove: ['compass'] } }
    ]
  },

  s1_throw: {
    act: 1, scene: 'fog_hand', art: 'fog', title: t('Дланта на мъглата', 'The Hand of the Fog'), sfxEnter: 'swell',
    text: [
      t('Компасът излита от ръката ти и описва дъга към бялото. Ксера извиква, истински, човешки вик, и в същия миг мъглата под кулата се надига като вълна, като длан, и улавя компаса.',
        'The compass leaves your hand and arcs toward the white. Xera cries out, a real, human cry, and in the same instant the fog beneath the tower rises like a wave, like a palm, and catches it.'),
      t('После дланта продължава да се надига. Към теб.', 'Then the palm keeps rising. Toward you.')
    ],
    fx: { set: { threw: true } },
    timer: { sec: 8, to: 'f1_mycel', fx: { syanka: 2 }, msg: t('Стоиш като вкаменена. Мъглата те взема нежно, като майка.', 'You stand frozen. The fog takes you gently, like a mother.') },
    choices: [
      { text: t('Бягай нагоре по стълбите', 'Run up the stairs'), icon: 'directions_run',
        random: [{ w: 1, to: 's1_fall' }, { w: 1, to: 'a2_xera', fx: { dah: -1, set: { xera_caught: true } } }] },
      { text: t('Остани. Протегни ръка към мъглата.', 'Stay. Reach out to the fog.'), to: 'f1_mycel', icon: 'back_hand', fx: { syanka: 2 } }
    ]
  },

  s1_hidden_ok: {
    act: 1, scene: 'cistern', art: 'singer', title: t('Слепият', 'The Blind Man'),
    text: [
      [s => !f(s, 'cut_tentacle'), t('Пипалото увисва над вас, слуша… и бавно се оттегля. Тео заспива на рамото ти, изтощен от страх. Остава само капенето на водата.',
        'The tentacle hangs above you, listening… and slowly withdraws. Theo falls asleep on your shoulder, exhausted by fear. Only the dripping water remains.')],
      [s => f(s, 'cut_tentacle'), t('Някак успявате. Цистерните се тресат, пипала драскат по решетките, но не ви намират. Тео трепери в ръцете ти и мълчи, за първи път в живота си напълно мълчи.',
        'Somehow you make it. The cisterns shake, tentacles scrape at the grates, but they don’t find you. Theo trembles in your arms in silence, for the first time in his life, completely silent.')],
      t('После, стъпки. Някой слиза в цистерната без фенер, уверено като у дома си. Висок мъж в окъсана бяла одежда на Певец, с превръзка, изгоряла по краищата. Сляп. Спира точно пред вас.',
        'Then, footsteps. Someone comes down into the cistern without a lantern, sure as if at home. A tall man in a ragged white Singer’s robe, his blindfold burned at the edges. Blind. He stops exactly in front of you.'),
      t('- Хубаво пееш - казва той. - Но тя вече го чу. Цитаделата никога не забравя глас. Ще се върне за него довечера, и следващата нощ, и по-следващата. Докато го вземе или докато свали цялата ви кула в мъглата.',
        '“You sing well,” he says. “But she has already heard him. A Citadel never forgets a voice. She’ll come back for him tonight, and the next night, and the next. Until she takes him or drags your whole tower into the fog.”'),
      t('Казва се Орин. Избягал е от Аурелия преди година. И иска да се върне, за да я убие.', 'His name is Orin. He escaped Aurelia a year ago. And he wants to go back, to kill her.')
    ],
    fx: { codex: ['singers'], quest: { q_orin: 'active' }, set: { orin_met: true } },
    compass: t('Стрелката сочи Орин. Това никога не е добър знак. Или винаги е.', 'The needle points at Orin. That is never a good sign. Or always is.'),
    choices: [
      { text: t('„Как?“ Вземи Тео и тръгнете с Орин.', '“How?” Take Theo and go with Orin.'), to: 'a2_orin_skiff', icon: 'sailing' },
      { text: t('Не му вярваш. Слез по външната стълба към Ръждивия път, ръждивите мразят Цитаделите повече от всеки друг.', 'You don’t trust him. Climb down the outer stair to the Rust Road, the Rustfolk hate the Citadels more than anyone.'), to: 'r1_rust', icon: 'train' }
    ]
  }
}
