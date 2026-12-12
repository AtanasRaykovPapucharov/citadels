// ЧАСТ II — пътят на ръждивите
import { t } from '../t'
const f = (s, k) => !!s.flags[k]
const has = (s, i) => s.items.includes(i)

export default {
  r1_rust: {
    act: 2, scene: 'rust_rail', art: 'train', title: t('„Желязната вдовица“', 'The Iron Widow'),
    chapter: { num: t('Част II', 'Part II'), title: t('Пътища през вятъра', 'Roads Through the Wind') },
    text: [
      t('Външната стълба на Кулата Сирин слиза до самата мъгла. Там, на нивото на бялото, минава Ръждивият път — стари стоманени пилони, по които от сто години пълзят влаковете на ръждивите.',
        'The outer stair of Sirin Tower descends to the very edge of the fog. There, level with the white, runs the Rust Road — old steel pylons along which the Rustfolk trains have crawled for a hundred years.'),
      t('Чакаш до полунощ с мокра кърпа на лицето. И тогава „Желязната вдовица“ изниква от мъглата: дълга половин миля, обкована с харпуни и шипове, бълва пара, а на локомотива е закован скелетът на медуза като трофей.',
        'You wait until midnight with a wet rag over your face. Then the Iron Widow surges out of the fog: half a mile long, studded with harpoons and spikes, belching steam, the skeleton of a jellyfish nailed to the engine as a trophy.'),
      t('Хващат те, преди да успееш да кажеш „здрасти“.', 'They grab you before you can say hello.'),
      t('Баба Гроза, водачката им, е по-стара от кулата ти и има ръка от месинг. Изслушва те, докато си чопли зъбите с кама.',
        'Granny Storm, their leader, is older than your tower and has an arm of brass. She hears you out while picking her teeth with a dagger.'),
      t('— Небесната кучка взе и моите — казва накрая. — Четири внучета. На Равноденствието ще ѝ забием Котвата в корема — харпун, дебел колкото кула. Трябва ми някой вътре. Някой, който да запали фар там, където е сърцето.',
        '“The sky-bitch took mine too,” she says at last. “Four grandchildren. At the Equinox we’ll drive the Anchor into her belly — a harpoon as thick as a tower. I need someone inside. Someone to light a beacon where the heart is.”'),
      t('— А децата вътре? — Баба Гроза свива месинговото си рамо.', '“And the children inside?” Granny Storm shrugs her brass shoulder.'),
      t('Знаеш, без някой да ти казва: тази нощ Аурелия се е върнала за Тео.', 'You know without being told: tonight Aurelia came back for Theo.')
    ],
    fx: { codex: ['rust'], set: { theo_taken_night: true } },
    compass: t('Стрелката сочи Котвата. После Тео. После отново Котвата.', 'The needle points at the Anchor. Then at Theo. Then at the Anchor again.'),
    choices: [
      { text: t('„Ще го направя.“', '“I’ll do it.”'), to: 'r1_trial', icon: 'handshake', fx: { set: { rust_pact: true }, quest: { q_rust: 'active' } } },
      { text: t('„Не и докато вътре има деца.“', '“Not while there are children inside.”'), to: 'r2_cage', icon: 'block' },
      { text: t('Приеми — и открадни спорова маска, докато не гледат', 'Agree — and steal a spore mask while they aren’t looking'), icon: 'masks', hint: t('Ръждивите имат остри очи', 'The Rustfolk have sharp eyes'),
        random: [{ w: 2, to: 'r1_trial', fx: { add: ['mask'], set: { rust_pact: true }, quest: { q_rust: 'active' } } }, { w: 1, to: 'r2_cage', fx: { dah: -1 } }] }
    ]
  },

  r1_trial: {
    act: 2, scene: 'rust_rail', art: 'champion', title: t('Изпитанието', 'The Trial'),
    text: [
      t('— Ей, ей — Баба Гроза вдига месинговата ръка. — Не давам фарове на непознати. Първо ще видим от какво си направена.',
        '“Hey, hey.” Granny Storm raises her brass hand. “I don’t give beacons to strangers. First let’s see what you’re made of.”'),
      t('Ръждивите разчистват място на покрива на един вагон. Вятърът свири. Под релсите мъглата тече като мляко.',
        'The Rustfolk clear a space on the roof of a carriage. The wind whistles. Beneath the rails the fog flows like milk.'),
      t('— Два пътя — казва Гроза. — Или ще се бориш с Железния Янек. Или ще уцелиш с харпуна летящия мехур ей там. Изборът е твой. Смъртта — не.',
        '“Two ways,” says Granny. “Either you wrestle Iron Janek. Or you hit that flying bladder over there with a harpoon. The choice is yours. Death isn’t.”')
    ],
    fx: { codex: ['janek'], quest: { q_trial: 'active' } },
    compass: t('Стрелката сочи Янек. После ръцете ти. Не е ясно кое ще изгубиш.', 'The needle points at Janek. Then at your hands. It isn’t clear which you’ll lose.'),
    choices: [
      { text: t('Двубой с Железния Янек', 'Wrestle Iron Janek'), icon: 'sports_mma',
        battle: { enemy: 'janek', win: 'r1_trial_won', lose: 'r2_cage', winFx: { set: { won_janek: true } }, loseFx: { set: { lost_janek: true } } } },
      { text: t('Харпунът. Едно уцелване.', 'The harpoon. One hit.'), icon: 'my_location',
        puzzle: { type: 'timing', label: t('Харпун по летящ мехур', 'Harpoon the flying bladder'), zone: 0.16, speed: 1.15, bonus: s => (has(s, 'mask') ? 0 : 0) + (s.dah >= 7 ? 0.04 : 0),
          pass: 'r1_trial_won', fail: 'r2_ride', failFx: { add: ['beacon'], set: { trial_meh: true } } } }
    ]
  },

  r1_trial_won: {
    act: 2, scene: 'rust_rail', art: 'train', title: t('Уважението', 'Respect'), sfxEnter: 'triumph',
    text: [
      [s => f(s, 'won_janek'), t('Янек лежи по гръб и се смее така, че вагонът се тресе. — Единадесет години! — реве той. — Единадесет години никой! — Подава ти ръка. Стискаш я. Тя е като менгеме, но не те боли.',
        'Janek lies on his back laughing so hard the carriage shakes. “Eleven years!” he roars. “Eleven years, nobody!” He offers you his hand. You take it. It’s like a vice, but it doesn’t hurt.')],
      [s => !f(s, 'won_janek'), t('Харпунът свисти и мехурът се пръсва като слънце. Ръждивите вият от възторг и тропат по ламарината.',
        'The harpoon hisses and the bladder bursts like a sun. The Rustfolk howl with delight and drum on the iron.')],
      t('Баба Гроза ти хвърля ръждив цилиндър с фитил. — Гнездо-фар. Не го изпускай. — После, по-тихо: — И вземи това. — Харпун-кука, лека и зла. — Да имаш с какво да се пазиш горе.',
        'Granny Storm tosses you a rusty cylinder with a fuse. “Nest beacon. Don’t drop it.” Then, quieter: “And take this.” A hook harpoon, light and vicious. “So you’ve something to defend yourself with up there.”')
    ],
    fx: { add: ['beacon', 'harpoon'], set: { rust_respect: true }, quest: { q_trial: 'done' } },
    choices: [{ text: t('Напред, по пилоните', 'Onward, along the pylons'), to: 'r2_ride', icon: 'east' }]
  },

  r2_ride: {
    act: 2, scene: 'rust_rail', art: 'fogeater', title: t('Мъглоядът', 'The Fog-eater'), sfxEnter: 'rumble', noEvent: true,
    text: [
      [s => f(s, 'trial_meh'), t('Харпунът ти пропуска мехура с цял метър. Ръждивите се кикотят, но Гроза все пак ти хвърля фара. — Няма време да чакам по-добра — изръмжава тя.',
        'Your harpoon misses the bladder by a full metre. The Rustfolk snicker, but Granny tosses you the beacon anyway. “No time to wait for someone better,” she growls.')],
      t('„Вдовицата“ пълзи по пилоните цели два дни над морето от мъгла. Ръждивите пеят мръсни песни, пият ферментирал мъх и те учат да стреляш. На втората нощ мъглата под релсите започва да се върти като водовъртеж.',
        'The Widow crawls along the pylons for two whole days over the sea of fog. The Rustfolk sing dirty songs, drink fermented moss and teach you to shoot. On the second night the fog beneath the rails begins to spin like a whirlpool.'),
      t('— Мъглояд! — реве някой. — Всички по оръдията!', '“Fog-eater!” someone roars. “Everyone to the guns!”'),
      t('Нещо се надига от бялото. Не тяло, а по-скоро липса на мъгла — огромна празна форма, която всмуква въздуха. Пилонът пред вас се огъва като тръстика.',
        'Something rises from the white. Not a body — more an absence of fog, a vast empty shape that sucks in the air. The pylon ahead bends like a reed.')
    ],
    fx: { codex: ['fogeater'] },
    choices: [
      { text: t('Хвърли се на оръдието — един изстрел право в центъра', 'Leap onto the gun — one shot dead centre'), icon: 'my_location',
        puzzle: { type: 'timing', label: t('Оръдието на „Вдовицата“', 'The Widow’s gun'), zone: 0.18, speed: 1.3, bonus: s => (f(s, 'rust_respect') ? 0.05 : 0),
          pass: 'r2_fogeater_down', fail: 'r2_fight', passFx: { set: { rust_respect: true } } } },
      { text: t('Изпей му нещо. Нещо древно и тихо.', 'Sing to it. Something ancient and quiet.'), icon: 'music_note', sfx: 'song',
        check: { stat: 'glas', dc: 10, label: t('Песен за мъгла', 'Song for the Fog'), pass: 'r2_whale', fail: 'r2_fight', failFx: { syanka: 1 } } },
      { text: t('Скочи на покрива на вагона с харпуна', 'Jump onto the carriage roof with the harpoon'), icon: 'swords', if: s => s.items.includes('harpoon'),
        battle: { enemy: 'fogeater', win: 'r2_fogeater_down', lose: 's1_fall' } }
    ]
  },

  r2_fight: {
    act: 2, scene: 'rust_rail', art: 'fogeater', title: t('В устата на празното', 'In the Mouth of the Void'), sfxEnter: 'impact', noEvent: true,
    text: [
      t('Не се получава. Мъглоядът се стоварва върху третия вагон и го смачква като кутийка. Хората падат. Въздухът изчезва — дробовете ти се свиват като юмруци.',
        'It doesn’t work. The fog-eater crashes down on the third carriage and crushes it like a tin. People fall. The air vanishes — your lungs clench like fists.'),
      t('Остава само едно: да се биеш. Или да скочиш.', 'Only one thing remains: fight. Or jump.')
    ],
    choices: [
      { text: t('Бий се за „Вдовицата“', 'Fight for the Widow'), icon: 'swords',
        battle: { enemy: 'fogeater', win: 'r2_fogeater_down', lose: 's1_fall' } },
      { text: t('Скочи в мъглата, преди да те погълне', 'Jump into the fog before it swallows you'), icon: 'download', to: 's1_fall', fx: { syanka: 1 } }
    ]
  },

  r2_fogeater_down: {
    act: 2, scene: 'green_peek', art: 'fogeater', title: t('Ехото в празното', 'The Echo in the Void'), sfxEnter: 'triumph',
    text: [
      t('Мъглоядът се разпада като дим, в който някой е духнал. Там, където беше центърът му, във въздуха виси кристал — бавно се върти и пее с гласа на вятъра.',
        'The fog-eater comes apart like smoke someone has blown through. Where its centre was, a crystal hangs in the air — slowly turning, singing with the voice of the wind.'),
      t('Хващаш го, преди да падне. Ръждивите стрелят в небето от радост. Баба Гроза те гледа по нов начин — както се гледа равен.',
        'You catch it before it falls. The Rustfolk fire into the sky for joy. Granny Storm looks at you differently now — the way one looks at an equal.')
    ],
    fx: { echo: 1, set: { rust_respect: true }, codex: ['echoes'] },
    choices: [{ text: t('Към Равноденствието', 'Toward the Equinox'), to: 'r3_launch', icon: 'east' }]
  },

  r2_whale: {
    act: 2, scene: 'green_peek', art: 'green', title: t('Под бялото', 'Beneath the White'), sfxEnter: 'wonder',
    text: [
      t('Пееш и мъглоядът спира.', 'You sing, and the fog-eater stops.'),
      t('Мъглата около него се разтваря и за един дъх виждаш: под бялото има зелено. Листа. Вода, която блести. Нещо като кит от лишеи и светлина те гледа с око, голямо колкото прозорец, и после бавно потъва обратно.',
        'The fog around it parts and for a single breath you see: beneath the white there is green. Leaves. Water that glitters. Something like a whale made of lichen and light watches you with an eye the size of a window, then slowly sinks back.'),
      t('Там, където беше, във въздуха остава да виси кристал и пее твоята песен обратно.', 'Where it was, a crystal hangs in the air, singing your song back to you.'),
      t('Баба Гроза плюе през рамо. — Знаех си, че щерката на Ирис ще ни донесе беди.', 'Granny Storm spits over her shoulder. “I knew Iris’s daughter would bring us trouble.”')
    ],
    fx: { syanka: 2, echo: 1, set: { saw_green: true }, codex: ['green', 'echoes'] },
    choices: [{ text: t('Към Равноденствието', 'Toward the Equinox'), to: 'r3_launch', icon: 'east' }]
  },

  r2_cage: {
    act: 2, scene: 'rust_rail', art: 'mycel', title: t('Отец Мъх', 'Father Moss'),
    text: [
      [s => f(s, 'lost_janek'), t('Янек те хвърля на ламарината така, че светът звъни. Ръждивите се смеят. — Слабачка — казва Гроза. — В клетката.',
        'Janek throws you onto the iron so hard the world rings. The Rustfolk laugh. “Weakling,” says Granny. “Into the cage.”')],
      t('Хвърлят те в клетка на последния вагон, при старец, когото ръждивите наричат Отец Мъх. Половината му лице е покрита с фин бял лишей, а очите му са зелени като пролет.',
        'They throw you into a cage on the last carriage, beside an old man the Rustfolk call Father Moss. Half his face is covered with fine white lichen, and his eyes are green as spring.'),
      t('— Не се плаши — казва той. — Мъглата ме докосна преди двадесет години. Не боли. Тя само… показва.', '“Don’t be afraid,” he says. “The fog touched me twenty years ago. It doesn’t hurt. It only… shows.”'),
      t('През нощта ти разказва какво има под мъглата. Гори. Реки. Земя, излекувана до последния корен. Литанията е свършила работата си преди сто години. Сега само чака.',
        'Through the night he tells you what lies beneath the fog. Forests. Rivers. Land healed to the last root. The Litany finished its work a hundred years ago. Now it only waits.'),
      t('— Какво чака? — Децата си. Цитаделите. Тя ги е родила, момиче. Медузите са нейни спори, пораснали във въздуха. Хората ги откраднаха и ги научиха да ядат песни.',
        '“Waits for what?” “Her children. The Citadels. She gave birth to them, girl. The jellyfish are her spores, grown in the air. People stole them and taught them to eat songs.”')
    ],
    fx: { syanka: 1, set: { truth_sky: true }, codex: ['medusa'], quest: { q_wound: 'done' } },
    compass: t('Стрелката сочи надолу. Право надолу. Сякаш те кани.', 'The needle points down. Straight down. As if inviting you.'),
    choices: [
      { text: t('Помоли го да отвори клетката към бездната. Скочи в мъглата.', 'Ask him to open the cage onto the abyss. Jump into the fog.'), to: 'f1_mycel', icon: 'download', fx: { syanka: 2 } },
      { text: t('Разбий ключалката и се добери до изстрелващото хвърчило', 'Break the lock and reach the launch kite'), icon: 'lock_open',
        check: { stat: 'dah', dc: 9, label: t('Ключалката', 'The Lock'), pass: 'r3_launch', fail: 'r3_launch', failFx: { dah: -2, set: { caught_cage: true } } } }
    ]
  },

  r3_launch: {
    act: 2, scene: 'storm', art: 'kite', title: t('Изстрелът', 'The Launch'), sfxEnter: 'thunder', noEvent: true,
    text: [
      t('Равноденствието идва с буря. Небето е мораво, после черно, после бяло от светкавици, а в центъра на всичко виси Аурелия — запалена отвътре като фенер.',
        'The Equinox arrives with a storm. The sky is purple, then black, then white with lightning, and at the centre of it all hangs Aurelia — lit from within like a lantern.'),
      t('Ръждивите те привързват за хвърчило от медузена кожа и кости. Котвата — харпунът, дебел колкото кула — вече лежи в жлеба на „Вдовицата“.',
        'The Rustfolk strap you to a kite of jellyfish hide and bone. The Anchor — the harpoon as thick as a tower — already lies in the Widow’s groove.'),
      [s => f(s, 'caught_cage'), t('— Щом толкова искаш да бягаш — ухилва се Баба Гроза, — бягай нагоре!', '“Since you’re so keen to run,” Granny grins, “run upward!”')],
      [s => f(s, 'rust_pact') && has(s, 'beacon'), t('— Като запалиш фара — крещи Баба Гроза през вятъра, — имаш време колкото да си кажеш молитвата!', '“When you light the beacon,” Granny shouts into the wind, “you’ll have time for one prayer!”')],
      [s => !has(s, 'beacon'), t('— Нямам фар! — крещиш. — Тогава поне се махни от главите ни!', '“I have no beacon!” you shout. “Then at least get off our backs!”')],
      t('Въжето се изпъва. Изстрелват те в бурята. Трябва да отвържеш хвърчилото точно когато минеш под отвора на хрилете — нито миг по-рано, нито по-късно.',
        'The rope snaps taut. They fire you into the storm. You must cut the kite loose exactly as you pass beneath the gill opening — not a moment earlier, not a moment later.')
    ],
    choices: [
      { text: t('Отвържи въжето в точния миг', 'Cut the rope at the exact moment'), icon: 'paragliding', sfx: 'whoosh',
        puzzle: { type: 'timing', label: t('Отворът на хрилете', 'The gill opening'), zone: 0.17, speed: 1.4,
          bonus: s => (has(s, 'mask') ? 0.04 : 0) + (f(s, 'rust_respect') ? 0.04 : 0) + (has(s, 'feather') ? 0.04 : 0),
          pass: 'c_vents', fail: 's1_fall' } }
    ]
  }
}
