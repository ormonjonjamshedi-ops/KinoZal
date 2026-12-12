import type { Locale } from "./i18n";
import type { Event } from "./types";

type CatalogCopy = [source: string, ru: string, en: string];

// Match the seeded text as well as its ID so an administrator's edit takes precedence.
const copy = new Map<string, CatalogCopy>([
  ["last-orbit", [
    "Пас аз он ки Танос нисфи мавҷудоти коинотро нобуд мекунад, қаҳрамонҳои боқимонда ҷамъ меоянд, то зарарро баргардонанд.",
    "После того как Танос уничтожает половину живых существ во Вселенной, уцелевшие герои собираются вместе, чтобы обратить последствия вспять.",
    "After Thanos wipes out half of all life in the universe, the surviving heroes reunite to undo the damage.",
  ]],
  ["snow-echo", [
    "Қаҳрамонҳои се коинот ба ҳам меоянд, то бо Доктор Дум ва таҳдиде рӯ ба рӯ шаванд, ки мавҷудияти ҷаҳонҳояшонро зери хатар мегузорад.",
    "Герои трёх вселенных объединяются, чтобы противостоять Доктору Думу и угрозе, которая ставит под вопрос существование их миров.",
    "Heroes from three universes unite to face Doctor Doom and a threat to the very existence of their worlds.",
  ]],
  ["mountain-road", [
    "Дар боғи ҷазирае, ки динозаврҳоро ба ҳаёт баргардондаанд, меҳмонон пас аз вайрон шудани низоми амният барои зинда мондан мубориза мебаранд.",
    "В парке на острове, где оживили динозавров, посетителям приходится бороться за выживание после сбоя системы безопасности.",
    "At an island park where dinosaurs have been brought back to life, visitors fight to survive after the security system fails.",
  ]],
  ["silent-river", [
    "Қасосгирандагон ва ҳампаймононашон талош мекунанд, ки Таносро пеш аз ҷамъ кардани сангҳои беинтиҳо боздоранд.",
    "Мстители и их союзники пытаются остановить Таноса, прежде чем он соберёт Камни Бесконечности.",
    "The Avengers and their allies race to stop Thanos before he collects the Infinity Stones.",
  ]],
  ["winter-letter", [
    "Пас аз фош шудани ҳувияташ, Питер Паркер аз Доктор Стренҷ ёрӣ мепурсад, вале ҷоду душманонро аз ҷаҳонҳои дигар меорад.",
    "Когда тайна его личности раскрывается, Питер Паркер обращается за помощью к Доктору Стрэнджу, но заклинание приводит врагов из других миров.",
    "After his identity is exposed, Peter Parker turns to Doctor Strange for help, but a spell brings enemies from other worlds.",
  ]],
  ["blue-hour", [
    "Халабони ботаҷриба Маверик барои амалиёте душвор халабонҳои ҷавонро омода мекунад ва бо гузаштаи худ рӯ ба рӯ мешавад.",
    "Опытный пилот Мэверик готовит молодых лётчиков к сложной операции и сталкивается со своим прошлым.",
    "Veteran pilot Maverick trains young aviators for a difficult mission and confronts his past.",
  ]],
  ["hidden-valley", [
    "Батман ва Ҷеймс Гордон як силсила кушторро таҳқиқ мекунанд, ки фасоди пинҳонии шаҳри Готэмро ошкор месозад.",
    "Бэтмен и Джеймс Гордон расследуют серию убийств, которая выводит их на скрытую коррупцию в Готэме.",
    "Batman and James Gordon investigate a series of murders that exposes Gotham’s hidden corruption.",
  ]],
  ["last-train", [
    "Пол Атрейдес бо Чонӣ ва фременҳо муттаҳид мешавад, то бо душманони хонадонаш муқобила кунад ва ояндаи фалокатборро пешгирӣ намояд.",
    "Пол Атрейдес объединяется с Чани и фременами, чтобы противостоять врагам своего дома и предотвратить катастрофу в будущем.",
    "Paul Atreides joins Chani and the Fremen to confront his family’s enemies and avert a catastrophic future.",
  ]],
  ["northern-wind", [
    "Купер, халабони собиқ, Заминро тарк мекунад, то бо гурӯҳи кайҳоннавардон барои башарият хонаи нав биҷӯяд.",
    "Бывший пилот Купер покидает Землю с командой астронавтов, чтобы найти новый дом для человечества.",
    "Cooper, a former pilot, leaves Earth with a team of astronauts to find a new home for humanity.",
  ]],
  ["stone-city", [
    "Ҷейк Салли дар Пандора бо мардуми Наъви ошно мешавад ва бояд байни вазифаи худ ва ҳимояи ин ҷаҳон интихоб кунад.",
    "На Пандоре Джейк Салли знакомится с народом на’ви и должен выбрать между своим заданием и защитой этого мира.",
    "On Pandora, Jake Sully meets the Na’vi and must choose between his mission and protecting their world.",
  ]],

  ["city-lights", [
    "Барномаи консертии Нигина Амонқулова бо сурудҳои машҳур, таронаҳои лирикӣ ва оҳангҳои суннатии тоҷикӣ.",
    "Концерт Нигины Амонкуловой с известными песнями, лирическими композициями и традиционными таджикскими мелодиями.",
    "Nigina Amonkulova performs popular songs, lyrical ballads, and traditional Tajik melodies.",
  ]],
  ["neon-evening", [
    "Шоми консертии Шабнами Сурайё бо таронаҳои эстрадӣ, рақсӣ ва оҳангҳои дӯстдоштаи мухлисон.",
    "Концертный вечер с Шабнами Сурайё, эстрадными и танцевальными песнями и любимыми мелодиями поклонников.",
    "An evening with Shabnami Surayo featuring pop, dance songs, and fan favourites.",
  ]],
  ["dutar-evening", [
    "Консерти зиндаи Далер Назаров бо оҳангҳои асил, мусиқии этникӣ ва таронаҳои маъруф.",
    "Живой концерт Далера Назарова с авторскими композициями, этнической музыкой и известными песнями.",
    "Daler Nazarov performs original compositions, folk-inspired music, and well-known songs live.",
  ]],
  ["midnight-jazz", [
    "Барномаи консертии Садриддин Наҷмиддин бо сурудҳои маъруфи поп ва таронаҳои ошиқона.",
    "Концертная программа Садриддина Наджмиддина с известными поп-песнями и романтическими композициями.",
    "Sadriddin Najmiddin performs well-known pop songs and romantic ballads.",
  ]],
  ["orchestra-evening", [
    "Шоми консертии Меҳрнигори Рустам бо таронаҳои эстрадии муосир ва оҳангҳои миллӣ.",
    "Концертный вечер Мехрнигори Рустам с современной эстрадой и национальными мелодиями.",
    "An evening with Mehrnigori Rustam featuring modern pop and traditional melodies.",
  ]],
  ["acoustic-stories", [
    "Консерти Ҷонибек Муродов бо иҷрои зиндаи таронаҳои машҳур ва оҳангҳои попи тоҷикӣ.",
    "Концерт Джонибека Муродова с живым исполнением известных песен и таджикской поп-музыки.",
    "Jonibek Murodov performs popular songs and Tajik pop live.",
  ]],
  ["city-rhythm", [
    "Барномаи консертии Фарзонаи Хуршед бо сурудҳои эстрадии тоҷикӣ ва оҳангҳои пурэнержӣ.",
    "Концертная программа Фарзонаи Хуршед с таджикскими эстрадными песнями и энергичными мелодиями.",
    "Farzonai Khurshed performs Tajik pop songs and upbeat tunes.",
  ]],
  ["piano-afternoon", [
    "Шоми мусиқӣ бо Мадина Ақназарова ва иҷрои сурудҳои муосиру машҳури тоҷикӣ.",
    "Музыкальный вечер с Мадиной Акназаровой и её исполнением популярных современных таджикских песен.",
    "An evening with Madina Aknazarova performing popular contemporary Tajik songs.",
  ]],
  ["mountain-voices", [
    "Барномаи зиндаи Чоршанбе Аловатов бо оҳангҳои помирӣ, сурудҳои мардумӣ ва эстрада.",
    "Живая программа Чоршанбе Аловатова с памирскими мелодиями, народными песнями и эстрадой.",
    "Chorshanbe Alovatov performs Pamiri melodies, folk songs, and pop live.",
  ]],
  ["electric-waves", [
    "Консерти Мубориз Усмонов бо таронаҳои нави эстрадӣ ва мусиқии зинда.",
    "Концерт Мубориза Усмонова с новыми эстрадными песнями и живой музыкой.",
    "Muboriz Usmonov performs new pop songs with live music.",
  ]],

  ["clouds", [
    "Гру нақшаи дуздидани Моҳро дорад. Вақте ки се духтарро ба фарзандӣ мегирад, мақсадаш дигар мешавад.",
    "Грю планирует украсть Луну. Но когда он удочеряет трёх девочек, его цель меняется.",
    "Gru plans to steal the Moon, but adopting three girls changes what he wants.",
  ]],
  ["starlight", [
    "Тим дармеёбад, ки додари навзодаш бо костюм ва ҷузвдон барои иҷрои як вазифаи махфӣ ба хонаашон омадааст.",
    "Тим узнаёт, что его новорождённый брат в костюме и с портфелем появился в их доме, чтобы выполнить секретное задание.",
    "Tim discovers that his baby brother, dressed in a suit and carrying a briefcase, has arrived on a secret mission.",
  ]],
  ["moon-garden", [
    "Гру ба Лигаи зидди бадкирдорон мепайвандад ва ҳамроҳи Люси ба ҷустуҷӯи ҷинояткори нав мебарояд.",
    "Грю вступает в Антизлодейскую лигу и вместе с Люси отправляется на поиски нового преступника.",
    "Gru joins the Anti-Villain League and teams up with Lucy to track down a new criminal.",
  ]],
  ["paper-boat", [
    "Гру бо бародари дугоникаш Дру шинос мешавад ва ҳар ду бо бадкирдори нав Балтазар Братт рӯ ба рӯ мешаванд.",
    "Грю знакомится со своим братом-близнецом Дрю. Вместе они сталкиваются с новым злодеем, Бальтазаром Браттом.",
    "Gru meets his twin brother Dru, and together they face a new villain named Balthazar Bratt.",
  ]],
  ["little-dragon", [
    "Вақте ки душмани кӯҳнаи Гру аз зиндон мегурезад, Гру ва оилааш ба шаҳри дигар кӯчида, бо номҳои нав зиндагӣ мекунанд.",
    "Когда старый враг Грю сбегает из тюрьмы, Грю и его семья переезжают в другой город и живут под новыми именами.",
    "When an old enemy escapes from prison, Gru and his family move to another town and assume new identities.",
  ]],
  ["cloud-train", [
    "Бародарони ба воя расида боз ба кӯдак табдил меёбанд, то ба узви нави оила дар иҷрои як вазифаи махфӣ ёрӣ расонанд.",
    "Повзрослевшие братья снова становятся детьми, чтобы помочь новому члену семьи выполнить секретное задание.",
    "The grown-up brothers become children again to help a new member of the family on a secret mission.",
  ]],
  ["firefly-forest", [
    "Кевин, Стюарт ва Боб ба ҷустуҷӯи сарвари нав мераванд ва бо Скарлет Оверкилл шинос мешаванд.",
    "Кевин, Стюарт и Боб отправляются на поиски нового предводителя и знакомятся со Скарлет Оверкилл.",
    "Kevin, Stuart, and Bob set out to find a new leader and meet Scarlet Overkill.",
  ]],
  ["clockwork-bird", [
    "Груи ҷавон мехоҳад ба гурӯҳи бадкирдорони машҳур ҳамроҳ шавад ва барои амалӣ кардани нақшааш ба минёнҳо такя мекунад.",
    "Юный Грю хочет вступить в знаменитую команду злодеев и рассчитывает на миньонов, чтобы осуществить свой замысел.",
    "Young Gru wants to join a famous group of villains and counts on the Minions to make his plan work.",
  ]],
  ["sea-song", [
    "Гурбаи мӯзапӯш дарк мекунад, ки аз нӯҳ ҷонаш танҳо якто мондааст ва ба дунболи Ситораи орзуҳо меравад.",
    "Кот в сапогах узнаёт, что у него осталась всего одна из девяти жизней, и отправляется на поиски Звезды желаний.",
    "Puss in Boots learns that he has only one of his nine lives left and goes in search of the Wishing Star.",
  ]],
  ["polar-friends", [
    "Райли ба наврасӣ мерасад ва дар зеҳнаш эҳсосоти нав пайдо мешаванд. Шодӣ ва дӯстонаш бояд бо Изтироб забон ёбанд.",
    "Райли вступает в подростковый возраст, и у неё появляются новые эмоции. Радости и её друзьям предстоит найти общий язык с Тревожностью.",
    "As Riley enters her teens, new emotions arrive in her mind. Joy and her friends have to learn to get along with Anxiety.",
  ]],
]);

export function eventDescription(event: Event, locale: Locale): string {
  const entry = copy.get(event.id);
  if (!entry || locale === "tg" || event.description !== entry[0]) return event.description;
  return locale === "ru" ? entry[1] : entry[2];
}
