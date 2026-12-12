// ФИНАЛИ
import { t } from '../t'
const f = (s, k) => !!s.flags[k]
const has = (s, i) => s.items.includes(i)
const E = (ending, scene, art, title, sfx, text) => ({ act: 4, scene, art, ending, title, sfxEnter: sfx, text, noEvent: true })

export default {
  end_chorus: E('chorus', 'end_chorus', 'freewind', t('Хорът на света', 'Choir of the World'), 'ending_cosmic', [
    t('Изваждаш трите ехота и ги вдигаш над главата си. Те се разпукват като яйца и от тях излиза песен — не твоя, не на Ксера, не на мъглата. Песен, която е била тук преди всички вас.',
      'You take out the three echoes and lift them above your head. They crack open like eggs and a song pours out of them — not yours, not Xera’s, not the fog’s. A song that was here before any of you.'),
    t('Тео я подхваща пръв. После Лиса. После двеста деца, будни, с отворени очи. После Аурелия.', 'Theo picks it up first. Then Lisa. Then two hundred children, awake, eyes open. Then Aurelia.'),
    t('И после — небето.', 'And then — the sky.'),
    t('От всички посоки, от стотици километри, през бурята идват отговори. Цитадели, за които никой не е чувал. Стари, млади, болни, гигантски. Всяка пее своята нота, и нотите се събират в акорд, от който облаците се разтварят като завеси.',
      'From every direction, from hundreds of miles away, answers come through the storm. Citadels no one has ever heard of. Old, young, sick, gigantic. Each sings its own note, and the notes gather into a chord that parts the clouds like curtains.'),
    t('Мъглата под вас отговаря последна. Тя пее най-ниско — като майка, която най-сетне е намерила децата си.', 'The fog beneath you answers last. It sings lowest of all — like a mother who has finally found her children.'),
    [s => f(s, 'xera_broken') || f(s, 'pact_xera'), t('Ксера плаче на амвона. — Сто години — шепне тя. — Сто години можеше да е така.', 'Xera weeps on the pulpit. “A hundred years,” she whispers. “For a hundred years it could have been like this.”')],
    t('Никой вече няма да взима десятък. Не защото някой го е забранил. А защото небето вече не е гладно.', 'No one will take a tithe ever again. Not because anyone forbade it. But because the sky is no longer hungry.')
  ]),

  end_freewind: E('freewind', 'end_freewind', 'freewind', t('Свободен вятър', 'Free Wind'), 'ending_bright', [
    t('Скъсваш последната нишка и Аурелия въздъхва — въздишка, дълга колкото век.', 'You break the last thread and Aurelia sighs — a sigh as long as a century.'),
    t('После става нещо, което никой жив не е виждал. Цитаделата разтваря камбаната си като цвете. Стъклените кули по гърба ѝ се плъзгат и падат в мъглата като сняг. Хората се изсипват в скифове, в мехури, в ноктите на сърпокрилите, които изведнъж са просто птици.',
      'Then something happens that no living person has seen. The Citadel opens her bell like a flower. The glass towers on her back slide and fall into the fog like snow. People pour out in skiffs, in bladders, in the talons of sickle-wings that are suddenly just birds.'),
    [s => f(s, 'lisa_free'), t('Лиса води децата към пристаните като стара капитанка.', 'Lisa leads the children to the docks like an old sea captain.')],
    [s => f(s, 'orin_trust') && !f(s, 'orin_gone'), t('Орин пее на скифовете и те го слушат — за първи път не като роби, а като приятели.', 'Orin sings to the skiffs and they listen — for the first time not as slaves but as friends.')],
    t('А Аурелия — свободна, лека, огромна — се издига в бурята и я разкъсва като завеса. Последното, което виждаш от нея, е сияние високо горе, над облаците. Тя пее. За първи път от триста години — своята собствена песен.',
      'And Aurelia — free, light, immense — rises into the storm and tears it open like a curtain. The last you see of her is a glow high above the clouds. She is singing. For the first time in three hundred years — her own song.'),
    t('Тео спи на рамото ти. Под вас мъглата се разтваря и вие слизате — към зеленото.', 'Theo sleeps on your shoulder. Beneath you the fog parts and you descend — toward the green.')
  ]),

  end_root: E('root', 'end_root', 'green', t('Песента на корена', 'Song of the Root'), 'ending_warm', [
    [s => f(s, 'zenith_failed'), t('Седмата нота се пропуква във въздуха без въздух. Аурелия потреперва — и разбираш, че Зенитът никога не е бил за нея. Обръщаш песента надолу.',
      'The seventh note cracks in the airless air. Aurelia shudders — and you understand the Zenith was never meant for her. You turn the song downward.')],
    t('Пееш ѝ надолу. Песен, която не си учила — песен, която мъглата пее през теб.', 'You sing her down. A song you never learned — a song the fog sings through you.'),
    t('Аурелия се спуска като залязващо слънце. Мъглата я посреща и я обгръща, пипалата ѝ се преплитат с нишките на мицела като пръсти в пръсти. Децата от Хорала падат в мекото, бялото, топлото и се будят на дъното, сред папрати, по-високи от къщи.',
      'Aurelia descends like a setting sun. The fog meets and enfolds her; her tentacles twine with the mycelium’s threads like fingers through fingers. The Choir’s children fall into the soft, white warmth and wake on the bottom among ferns taller than houses.'),
    [s => f(s, 'mother_met'), t('Някъде сред нишките една фигура с наклонената глава на майка ти ти маха.', 'Somewhere among the threads a figure with your mother’s tilted head waves to you.')],
    [s => f(s, 'theo_free'), t('Тео стъпва на мъха бос и се смее — първия смях, който чуваш от него от седмица.', 'Theo steps barefoot onto the moss and laughs — the first laugh you’ve heard from him in a week.')],
    [s => !f(s, 'theo_free'), t('Решетката на Хорала се разплита сама и Тео пада в мъха, жив, сънен, учуден.', 'The Choir’s lattice unravels on its own and Theo drops into the moss, alive, sleepy, astonished.')],
    t('Петнадесет хиляди души слизат от гърба на Цитаделата и за първи път от три века стъпват на земя. Плачат. Ровят с пръсти в почвата. Не знаят как се живее долу. Ще се научат.',
      'Fifteen thousand souls climb down from the Citadel’s back and for the first time in three centuries set foot on earth. They weep. They dig their fingers into the soil. They don’t know how to live down here. They will learn.'),
    t('Аурелия не умира. Пуска корени. След сто години на мястото ѝ ще расте гора, в която дърветата пеят.', 'Aurelia does not die. She puts down roots. In a hundred years a forest will grow where she lies, and its trees will sing.')
  ]),

  end_zenith: E('zenith', 'end_zenith', 'zenith', t('Последният акорд', 'The Last Chord'), 'ending_cosmic', [
    t('Изпяваш последния тон и Аурелия докосва Зенита — нежно, като целувка. Огледалата на старата станция се обръщат. Слънчевата светлина, събрана в тях, се фокусира в една точка — в теб.',
      'You sing the last note and Aurelia touches the Zenith — gently, like a kiss. The old station’s mirrors turn. The sunlight gathered in them focuses on a single point — on you.'),
    t('И гласът ти, усилен хиляди пъти, полита надолу към света.', 'And your voice, amplified a thousandfold, falls down toward the world.'),
    t('Чува го всяка кула. Чува го всяка Цитадела. Чува го мъглата. Една-единствена нота, която казва: стига. Стига десятъци, стига гладни песни, стига страх.',
      'Every tower hears it. Every Citadel hears it. The fog hears it. One single note that says: enough. No more tithes, no more hungry songs, no more fear.'),
    t('Не знаеш какво ще стане после. Може би Цитаделите ще слязат. Може би кулите ще се издигнат. Може би светът ще се разпадне и ще се сглоби наново, както преди триста години.',
      'You don’t know what will happen next. Perhaps the Citadels will come down. Perhaps the towers will rise. Perhaps the world will fall apart and come together again, as it did three hundred years ago.'),
    [s => !f(s, 'xera_broken'), t('Ксера стои до теб, със сребърни очи, пълни със звезди. — Сега разбираш — казва тя — защо не можех да спра.', 'Xera stands beside you, silver eyes full of stars. “Now you understand,” she says, “why I couldn’t stop.”')],
    [s => f(s, 'theo_free'), t('Под вас, огромна и синя, Земята се върти. Тео държи ръката ти. Гледате я заедно — първите хора от триста години, които я виждат цялата.', 'Beneath you, vast and blue, the Earth turns. Theo holds your hand. You watch it together — the first people in three hundred years to see it whole.')],
    [s => !f(s, 'theo_free'), t('Под вас, огромна и синя, Земята се върти. Някъде дълбоко в Хорала Тео още пее — но сега пее твоята песен.', 'Beneath you, vast and blue, the Earth turns. Somewhere deep in the Choir Theo still sings — but now he sings your song.')]
  ]),

  end_beneath: E('beneath', 'end_beneath', 'green', t('Под мъглата', 'Beneath the Fog'), 'ending_warm', [
    t('Скачате.', 'You jump.'),
    t('Бурята ви блъска, мъглата ви поглъща, а после — тишина, зелено и речна вода, топла като вана. Изплувате на брега, кашляйки и смеейки се.', 'The storm batters you, the fog swallows you, and then — silence, green, and river water warm as a bath. You surface on the bank, coughing and laughing.'),
    [s => f(s, 'orin_trust') && !f(s, 'orin_gone'), t('Орин ляга по гръб в тревата и казва, че я чува как расте.', 'Orin lies on his back in the grass and says he can hear it growing.')],
    [s => f(s, 'beast_friend'), t('На брега те чака Корнорогът. Навежда рога, за да се качи Тео.', 'The Hornroot is waiting on the bank. He lowers his antlers so Theo can climb up.')],
    [s => !f(s, 'saw_green'), t('Никой не те е предупредил. Никой не е знаел. Под мъглата светът е зелен.', 'No one warned you. No one knew. Beneath the fog the world is green.')],
    t('Горе, над бялото таванче на мъглата, Аурелия продължава своята битка. Може би ще оцелее. Може би не. Това вече не е твоята битка.', 'Above, over the white ceiling of the fog, Aurelia fights on. Perhaps she will survive. Perhaps not. It is no longer your battle.'),
    t('Построявате колиба до реката. Тео се учи да лови риба. Ти се учиш да слушаш. Понякога нощем мъглата над вас светва в зелено и ти се струва, че някой там горе те вика.',
      'You build a hut by the river. Theo learns to fish. You learn to listen. Sometimes at night the fog above you glows green and you think someone up there is calling you.'),
    t('Но не се връщаш. Не още. Може би един ден ще отведеш кулите долу. Може би.', 'But you don’t go back. Not yet. Maybe one day you’ll lead the towers down. Maybe.')
  ]),

  end_matron: E('matron', 'end_matron', 'xera', t('Новата Матрона', 'The New Matron'), 'ending_dark', [
    t('Камертонът е студен в ръката ти, после топъл, после става част от нея.', 'The fork is cold in your hand, then warm, then part of it.'),
    t('Вдигаш ръце. Двеста гласа се обръщат към теб като цветя към слънцето. Аурелия въздиша и се подчинява. Бурята утихва — не защото е свършила, а защото ти ѝ казваш.',
      'You raise your arms. Two hundred voices turn toward you like flowers to the sun. Aurelia sighs and obeys. The storm subsides — not because it has ended, but because you tell it to.'),
    [s => f(s, 'theo_free'), t('Тео е свободен. Обещаваш си, че той ще е последното дете, вкусило Хорала. Обещаваш си го всяка вечер.', 'Theo is free. You promise yourself he’ll be the last child to taste the Choir. You promise it every night.')],
    [s => !f(s, 'theo_free'), t('Тео пее в центъра на решетката. Казваш си, че ще го пуснеш утре. Утре.', 'Theo sings at the centre of the lattice. You tell yourself you’ll let him go tomorrow. Tomorrow.')],
    t('Минават години. Сребърна паяжина плъзва по ирисите ти. Спираш да виждаш лица и започваш да чуваш гласове. Един ден, на Десятъка, слизаш на една кула и виждаш седемнадесетгодишно момиче с компас в ръка, което те гледа с омраза.',
      'Years pass. A silver web creeps across your irises. You stop seeing faces and start hearing voices. One day, at the Tithe, you descend to a tower and see a seventeen-year-old girl with a compass in her hand, staring at you with hatred.'),
    t('Тогава разбираш Ксера. Напълно. И това е най-страшното.', 'Then you understand Xera. Completely. And that is the most terrible thing of all.')
  ]),

  end_fall: E('fall', 'end_fall', 'storm', t('Падането на Аурелия', 'The Fall of Aurelia'), 'ending_dark', [
    t('Въжето на Котвата се опъва и Аурелия пада.', 'The Anchor rope snaps taut and Aurelia falls.'),
    t('Пада бавно, като велик кит, ударен с харпун — с вой, с огън от светещ газ, с хиляди хора, които скачат от гърба ѝ в скифове, по въжета, право във въздуха.', 'She falls slowly, like a great harpooned whale — howling, burning with glowing gas, thousands of people leaping from her back into skiffs, onto ropes, straight into the air.'),
    [s => has(s, 'mask'), t('Падаш с Тео в обятията си и с маската на ръждивите на лицето и двамата се удряте в мрежите на „Вдовицата“.', 'You fall with Theo in your arms and the Rustfolk mask on your face, and the two of you hit the Widow’s nets.')],
    [s => !has(s, 'mask'), t('Падаш с Тео в обятията си и двамата се удряте в мрежите на „Вдовицата“. Нещо в рамото ти изпуква. Без значение.', 'You fall with Theo in your arms and the two of you hit the Widow’s nets. Something in your shoulder pops. It doesn’t matter.')],
    t('Ръждивите ликуват. Баба Гроза плаче, без да се срамува, и прегръща четири малки тела, оцелели по чудо.', 'The Rustfolk cheer. Granny Storm weeps without shame, hugging four small bodies that have survived by a miracle.'),
    t('Цитаделата лежи в мъглата като планина. Ръждивите ще я ядат цяла зима. Мъглата ще я яде сто години.', 'The Citadel lies in the fog like a mountain. The Rustfolk will eat her all winter. The fog will eat her for a hundred years.'),
    t('Спасила си Тео. Спасила си много хора. Но нощем още чуваш звука, който тя издаде, когато Котвата влезе в нея. И се питаш дали някой някога ще ти прости — и дали изобщо трябва.',
      'You saved Theo. You saved many people. But at night you still hear the sound she made when the Anchor went in. And you wonder whether anyone will ever forgive you — and whether anyone should.')
  ]),

  end_silence: E('silence', 'end_silence', 'bell', t('Мълчание', 'Silence'), 'ending_sad', [
    t('Не можеш да пееш. Не можеш дори да говориш — гърлото ти е разкъсано, празно.', 'You cannot sing. You cannot even speak — your throat is torn, empty.'),
    t('Ксера те връща на Кулата Сирин като колет. Тео остава горе.', 'Xera returns you to Sirin Tower like a parcel. Theo stays above.'),
    t('Отново ставаш пазачка на Звъна. Биеш го всяка сутрин: три кратки, един дълъг. Хората спират да те питат каквото и да било. Децата те наричат Нямата.', 'You become keeper of the Bell again. You ring it every morning: three short, one long. People stop asking you anything. The children call you the Mute.'),
    t('Веднъж в годината сянката на Аурелия минава над кулата. Тогава се качваш най-горе и слушаш. Сред двеста гласа в Хорала винаги различаваш един.', 'Once a year Aurelia’s shadow passes over the tower. Then you climb to the very top and listen. Among two hundred voices in the Choir you can always make out one.'),
    t('Той пее за теб. Ти мълчиш за него.', 'He sings for you. You keep silent for him.')
  ]),

  end_mother: E('mother', 'end_mother', 'mother', t('Гласът на Ирис', 'The Voice of Iris'), 'ending_cosmic', [
    t('— Тогава остани — казва майка ти и разтваря ръце.', '“Then stay,” says your mother, and opens her arms.'),
    t('Нишките се увиват около китките ти, около глезените, около сърцето. Не боли. Като потъване в топла вода.', 'The threads wind around your wrists, your ankles, your heart. It doesn’t hurt. Like sinking into warm water.'),
    t('Губиш тялото си бавно, като сън, който избледнява на сутринта. Губиш името си. Губиш дори Тео — не изведнъж, а както се губи брегът, когато корабът се отдалечава.', 'You lose your body slowly, like a dream fading at dawn. You lose your name. You lose even Theo — not all at once, but the way a shore is lost as a ship sails away.'),
    t('Но печелиш всичко останало. Чуваш как растат корените под континентите. Чуваш китовете в океаните, които никой горе не помни. Чуваш всяка Цитадела в небето — гладна и изгубена.', 'But you gain everything else. You hear the roots growing beneath the continents. You hear the whales in oceans no one above remembers. You hear every Citadel in the sky — hungry and lost.'),
    t('И когато след години едно момче с чист глас пада от небето в мъглата, ти го улавяш. Меко. Като майка.', 'And when, years later, a boy with a pure voice falls from the sky into the fog, you catch him. Gently. Like a mother.'),
    t('— Тео — казваш. — Пораснал си.', '“Theo,” you say. “You’ve grown.”')
  ]),

  end_lost: E('lost', 'end_lost', 'bell', t('Последният звън', 'The Last Toll'), 'ending_sad', [
    t('Тъмнината идва тихо, като мъгла.', 'The darkness comes quietly, like fog.'),
    t('Последното, което чуваш, е Звънът на Кулата Сирин — далечен: три кратки, един дълъг. Сега го бие някой друг.', 'The last thing you hear is the Bell of Sirin Tower — distant: three short, one long. Someone else rings it now.'),
    t('Тук твоята история свършва. Но вятърът носи и други истории — и в тях може би ще стигнеш по-далеч.', 'Your story ends here. But the wind carries other stories — and in them, perhaps, you will go further.')
  ])
}
