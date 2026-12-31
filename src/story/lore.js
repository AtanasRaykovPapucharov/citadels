// Предмети, показатели, кодекс, задачи и финали - двуезично
import { t } from './t'

export const ITEMS = {
  compass: { icon: 'explore', name: t('Компасът на Ирис', 'Iris’s Compass'), desc: t('Месингов компас с напукано стъкло. Стрелката никога не сочи на север. Сочи онова, което ще изгубиш.', 'A brass compass with cracked glass. The needle never points north. It points at what you are going to lose.') },
  bell: { icon: 'notifications', name: t('Сребърното езиче', 'The Silver Clapper'), desc: t('Езичето на Мъгления звън, изковано от майка ти. Бръмчи в тон с гласа ти. В битка може веднъж да зашемети врага.', 'The clapper of the Fog Bell, forged by your mother. It hums in tune with your voice. Once per battle it can stun an enemy.') },
  feather: { icon: 'flutter_dash', name: t('Перо на сърпокрил', 'Sickle-wing Feather'), desc: t('Прозрачно като стъкло и остро като бръснач. В битка веднъж прави удара ти сигурен и по-силен.', 'Clear as glass and sharp as a razor. Once per battle it makes your strike certain and stronger.') },
  beacon: { icon: 'local_fire_department', name: t('Гнездо-фар', 'Nest Beacon'), desc: t('Ръждив цилиндър с фитил. Запалиш ли го в сърцето на Цитаделата, ръждивите ще изстрелят Котвата.', 'A rusty cylinder with a fuse. Light it in the heart of the Citadel and the Rustfolk will fire the Anchor.') },
  mask: { icon: 'masks', name: t('Спорова маска', 'Spore Mask'), desc: t('Кожена маска с филтри от мъх. Пази от спори и веднъж на битка поглъща коварен удар.', 'A leather mask with moss filters. It keeps out spores and, once per battle, absorbs a treacherous blow.') },
  seed: { icon: 'spa', name: t('Семето на мъглата', 'The Seed of the Fog'), desc: t('Светлинка, голяма колкото сълза. Топла е. Понякога тупти.', 'A light the size of a tear. It is warm. Sometimes it beats.') },
  tuning: { icon: 'tune', name: t('Диригентският камертон', 'The Conductor’s Fork'), desc: t('Тъмен метал, топъл като живо. С него Матроната управлява Хорала. В битка усилва песента ти.', 'Dark metal, warm as something alive. With it the Matron rules the Choir. In battle it amplifies your song.') },
  score: { icon: 'queue_music', name: t('Партитура на подема', 'The Rising Score'), desc: t('Седем тона, които карат газа в камбаната да кипи. Знаеш ги наизуст.', 'Seven notes that make the gas in the bell boil. You know them by heart.') },
  harpoon: { icon: 'phishing', name: t('Харпун-кука', 'Hook Harpoon'), desc: t('Оръжие на ръждивите. Ударите ти стават по-тежки.', 'A Rustfolk weapon. Your strikes hit harder.') }
}

export const STATS = {
  dah: { icon: 'air', color: '#7fe0c8', name: t('Дъх', 'Breath'), desc: t('Сила, издръжливост, живот. Стигне ли нула, историята свършва.', 'Strength, stamina, life. If it reaches zero, the story ends.') },
  glas: { icon: 'graphic_eq', color: '#e3b55a', name: t('Глас', 'Voice'), desc: t('Песента в теб. С нея се говори с Цитаделите, и се воюва.', 'The song inside you. It speaks to the Citadels, and fights.') },
  syanka: { icon: 'blur_on', color: '#b98cff', name: t('Сянка', 'Shadow'), desc: t('Колко дълбоко те е докоснала мъглата. Отваря странни пътеки.', 'How deeply the fog has touched you. It opens strange paths.') }
}

export const QUESTS = {
  q_theo: { main: true, icon: 'favorite', title: t('Спаси Тео', 'Save Theo'), desc: t('Цитаделата иска гласа на брат ти. Не ѝ го давай, или си го вземи обратно.', 'The Citadel wants your brother’s voice. Don’t let it have him, or take him back.') },
  q_echoes: { icon: 'diamond', title: t('Трите ехота', 'The Three Echoes'), desc: t('Кристали от застинала песен. Казват, че който събере три, може да събуди цялото небе.', 'Crystals of frozen song. They say whoever gathers three can wake the whole sky.'), progress: s => Math.min(3, s.echoes) + '/3' },
  q_wound: { icon: 'healing', title: t('Раната на Аурелия', 'Aurelia’s Wound'), desc: t('Цитаделата умира. Разбери защо, и какво е всъщност.', 'The Citadel is dying. Find out why, and what it really is.') },
  q_orin: { icon: 'visibility_off', title: t('Тайната на слепеца', 'The Blind Man’s Secret'), desc: t('Орин крие нещо. Разбери какво, преди да му повериш живота си.', 'Orin is hiding something. Learn what before you trust him with your life.') },
  q_lisa: { icon: 'child_care', title: t('Детето от Ибис', 'The Child of Ibis'), desc: t('Лиса е спала в пашкула три години. Измъкни я.', 'Lisa has slept in the cocoon for three years. Get her out.') },
  q_trial: { icon: 'military_tech', title: t('Изпитанието на ръждивите', 'The Rustfolk Trial'), desc: t('Баба Гроза не дава фарове на непознати. Докажи се.', 'Granny Storm gives no beacons to strangers. Prove yourself.') },
  q_rust: { icon: 'local_fire_department', title: t('Фарът', 'The Beacon'), desc: t('Запали фара в сърцето на Цитаделата, или реши да не го правиш.', 'Light the beacon in the heart of the Citadel, or decide not to.') },
  q_mother: { icon: 'hearing', title: t('Гласът в мъглата', 'The Voice in the Fog'), desc: t('Компасът шепне с гласа на майка ти. Последвай го.', 'The compass whispers in your mother’s voice. Follow it.') }
}

export const CODEX = {
  litany: { icon: 'coronavirus', title: t('Литанията', 'The Litany'), text: t('Облак от програмирани спори, пуснат преди триста години, за да изяде отровите на Генетичните войни. Изяде ги. После продължи. Днес Литанията е бялото море, което покрива света.', 'A cloud of programmed spores released three hundred years ago to eat the poisons of the Gene Wars. It ate them. Then it kept going. Today the Litany is the white sea that covers the world.') },
  citadels: { icon: 'cloud', title: t('Цитаделите', 'The Citadels'), text: t('Живи медузи с камбани, широки по миля, на чиито гърбове са построени градове от стъкло и кост. Газът в тях кипва от песен, затова Цитаделите се хранят с гласове.', 'Living jellyfish with bells a mile wide, cities of glass and bone built on their backs. The gas inside them boils at song, so the Citadels feed on voices.') },
  singers: { icon: 'record_voice_over', title: t('Певците', 'The Singers'), text: t('Жреците на Цитаделите. Ослепяват се доброволно, за да чуват по-добре. Усещат сърцата на хората през стените.', 'The priests of the Citadels. They blind themselves willingly to hear better. They feel human hearts through walls.') },
  tithe: { icon: 'child_care', title: t('Десятъкът на гласовете', 'The Tithe of Voices'), text: t('Веднъж в годината Цитаделите слизат при кулите и вземат децата с най-чисти гласове. Кулата Ибис отказа.', 'Once a year the Citadels descend to the towers and take the children with the purest voices. Ibis Tower refused.') },
  chorus: { icon: 'diversity_3', title: t('Хоралът', 'The Choir'), text: t('Светеща решетка в сърцето на Цитаделата, в която спят двеста деца. Пеят, без да се будят. Не остаряват, само избледняват.', 'A glowing lattice in the heart of the Citadel where two hundred children sleep. They sing without waking. They do not age, they only fade.') },
  xera: { icon: 'diamond', title: t('Матрона Ксера', 'Matron Xera'), text: t('Господарката на Аурелия. Управлява я от сто години. Очите ѝ са станали сребърни от песента. Има син. Имала е и любима ученичка.', 'Mistress of Aurelia. She has ruled it for a hundred years. Her eyes have turned silver from the song. She has a son. She once had a favourite pupil.') },
  compass: { icon: 'explore', title: t('Компасът', 'The Compass'), text: t('Подарък от Ирис. Стрелката сочи онова, което ще изгубиш. Понякога лъже. Всяко питане те свързва малко повече с мъглата.', 'A gift from Iris. The needle points to what you will lose. Sometimes it lies. Every question binds you a little closer to the fog.') },
  iris: { icon: 'face_3', title: t('Ирис', 'Iris'), text: t('Майка ти. Била е най-добрата певица на Аурелия, докато не слязла в мъглата и не се върнала с опасни идеи. После слязла пак.', 'Your mother. She was Aurelia’s finest singer, until she went down into the fog and came back with dangerous ideas. Then she went down again.') },
  rust: { icon: 'train', title: t('Ръждивите', 'The Rustfolk'), text: t('Племе, което живее на влакове по старите пилони над мъглата. Ловуват мъглояди и мразят Цитаделите повече от всичко. Водачка им е Баба Гроза.', 'A tribe living on trains along the old pylons above the fog. They hunt fog-eaters and hate the Citadels above all else. Their leader is Granny Storm.') },
  sickle: { icon: 'flutter_dash', title: t('Сърпокрилите', 'The Sickle-wings'), text: t('Ловните хищници на Цитаделите. Ловуват по слух, фалшивата песен ги обърква. Преди гмуркане свиват криле.', 'Hunting predators of the Citadels. They hunt by sound, a false song confuses them. They fold their wings before a dive.') },
  fogeater: { icon: 'cyclone', title: t('Мъглоядът', 'The Fog-eater'), text: t('Огромна празнота в мъглата, която всмуква въздух и светлина. Стоманата го дразни. Песента го приспива.', 'A vast emptiness in the fog that swallows air and light. Steel annoys it. Song lulls it.') },
  zenith: { icon: 'satellite_alt', title: t('Зенитът', 'The Zenith'), text: t('Сребърно колело в края на небето, изоставена станция на старите. Оттам са отгледали първите Цитадели.', 'A silver wheel at the edge of the sky, an abandoned station of the Old Ones. The first Citadels were grown there.') },
  green: { icon: 'forest', title: t('Зеленото', 'The Green'), text: t('Под мъглата светът е излекуван. Гори, реки, животни. Горе никой не знае.', 'Beneath the fog the world is healed. Forests, rivers, animals. No one above knows.') },
  medusa: { icon: 'science', title: t('Проект „Медуза“', 'Project Medusa'), text: t('Цитаделите са отгледани от спорите на Литанията, те са нейни деца, откраднати и научени да ядат песни.', 'The Citadels were grown from the Litany’s spores, they are its children, stolen and taught to eat songs.') },
  strings: { icon: 'cable', title: t('Струните', 'The Strings'), text: t('Нерви, които свързват всяко дете в Хорала със звяра. Прережи ли ги, Цитаделата престава да чува децата.', 'Nerves binding every child in the Choir to the beast. Cut them and the Citadel stops hearing the children.') },
  tuning: { icon: 'tune', title: t('Камертонът', 'The Fork'), text: t('Който държи камертона, държи ритъма на Хорала. Ксера никога не се разделя с него. Освен ако не иска.', 'Whoever holds the fork holds the Choir’s rhythm. Xera never parts with it. Unless she wants to.') },
  echoes: { icon: 'diamond', title: t('Ехотата', 'The Echoes'), text: t('Песен, застинала в кристал. Падат от раните на Цитаделите, растат в мицела, пазят се в архивите. Всяко ехо прави гласа ти по-силен.', 'Song frozen into crystal. They fall from Citadel wounds, grow in the mycelium, are kept in archives. Each echo makes your voice stronger.') },
  janek: { icon: 'military_tech', title: t('Железния Янек', 'Iron Janek'), text: t('Шампионът на „Желязната вдовица“. Не е губил двубой от единадесет години. Мами на зарове.', 'Champion of the Iron Widow. Undefeated in eleven years. Cheats at dice.') },
  wisps: { icon: 'flare', title: t('Блуждаещите светлини', 'The Wisps'), text: t('Колонии от светещи спори, които се хранят с топлина. Подражават на най-скъпия ти спомен, за да те примамят навътре в мъглата. Който ги погледне със сянката си, вижда какво са всъщност: хиляди мънички, гладни звезди.', 'Colonies of glowing spores that feed on warmth. They mimic your dearest memory to lure you deeper into the fog. Whoever looks at them with their shadow sees what they truly are: thousands of tiny, hungry stars.') },
  fisher: { icon: 'phishing', title: t('Слепият рибар', 'The Blind Fisher'), text: t('Никой не знае откога плава над мъглата. Ръждивите казват, че е бил Певец, избягал от Цитаделата. Певците казват, че е бил Ръждив, който се научил да слуша. Самият той твърди, че просто чака някого.', 'No one knows how long he has drifted above the fog. The Rustfolk say he was a Singer who fled the Citadel. The Singers say he was one of the Rustfolk who learned to listen. He himself claims he is simply waiting for someone.') }
}

export const ENDINGS = {
  freewind: { icon: 'air', color: '#ffe3a3', title: t('Свободен вятър', 'Free Wind'), tone: t('Най-светлият край', 'The brightest end'), epigraph: t('Тя пее своята собствена песен.', 'She sings her own song.') },
  chorus: { icon: 'public', color: '#ffd1f0', title: t('Хорът на света', 'Choir of the World'), tone: t('Легендарен', 'Legendary'), epigraph: t('Небето се събуди.', 'The sky woke up.') },
  root: { icon: 'forest', color: '#8ff0b0', title: t('Песента на корена', 'Song of the Root'), tone: t('Завръщане', 'Homecoming'), epigraph: t('Дърветата на мястото ѝ ще пеят.', 'The trees in her place will sing.') },
  zenith: { icon: 'star', color: '#9fc8ff', title: t('Последният акорд', 'The Last Chord'), tone: t('Космически', 'Cosmic'), epigraph: t('Една нота за целия свят.', 'One note for the whole world.') },
  beneath: { icon: 'water', color: '#7fe0c8', title: t('Под мъглата', 'Beneath the Fog'), tone: t('Бягство', 'Escape'), epigraph: t('Може би един ден.', 'Maybe one day.') },
  matron: { icon: 'diamond', color: '#c9b3ff', title: t('Новата Матрона', 'The New Matron'), tone: t('Тъмен', 'Dark'), epigraph: t('Тогава разбираш Ксера.', 'Then you understand Xera.') },
  fall: { icon: 'anchor', color: '#ff9a6b', title: t('Падането на Аурелия', 'The Fall of Aurelia'), tone: t('Горчив', 'Bitter'), epigraph: t('Ще я ядат цяла зима.', 'They will eat her all winter.') },
  silence: { icon: 'volume_off', color: '#9aa4b8', title: t('Мълчание', 'Silence'), tone: t('Тъжен', 'Sad'), epigraph: t('Той пее за теб.', 'He sings for you.') },
  mother: { icon: 'all_inclusive', color: '#c86bff', title: t('Гласът на Ирис', 'The Voice of Iris'), tone: t('Таен', 'Secret'), epigraph: t('Пораснал си.', 'You’ve grown.') },
  lost: { icon: 'notifications_off', color: '#6b7488', title: t('Последният звън', 'The Last Toll'), tone: t('Смърт', 'Death'), epigraph: t('Три кратки, един дълъг.', 'Three short, one long.') }
}

// Подсказки за още неоткритите финали (страница „Финали“)
export const ENDING_HINTS = {
  freewind: t('Прережи струните и освободи Тео, преди да застанеш пред бурята.', 'Cut the strings and free Theo before you face the storm.'),
  chorus: t('Три гласа, застинали в кристал, и брат, който вече е свободен.', 'Three voices frozen in crystal, and a brother already free.'),
  root: t('Мъглата има корени. Понякога пътят е надолу.', 'The fog has roots. Sometimes the way is down.'),
  zenith: t('Най-високият тон е над бурята. Научи Песента на подема.', 'The highest note lies above the storm. Learn the Rising Song.'),
  beneath: t('Довери се на слепеца и не го губи до самия край.', 'Trust the blind man, and do not lose him before the very end.'),
  matron: t('Някой трябва да държи камертона.', 'Someone has to hold the fork.'),
  fall: t('Харпунът на Ръждивите лети далеч.', 'The Rustfolk harpoon flies far.'),
  silence: t('Какво остава от певица, изгубила гласа си?', 'What is left of a singer who has lost her voice?'),
  mother: t('Слез в мъглата и остани там, където те чакат.', 'Go down into the fog and stay where someone is waiting.'),
  lost: t('Този край те намира сам.', 'This ending finds you on its own.')
}
