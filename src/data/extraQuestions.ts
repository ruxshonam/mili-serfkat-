import { OptionIndex, Question } from '../types';

type RawQ = [string, [string, string, string, string], OptionIndex, string];

function buildExtra(subjectId: string, list: RawQ[]): Question[] {
  return list.map(([text, options, correctIndex, explanation], idx) => ({
    id: `${subjectId}-extra-${idx + 1}`,
    subjectId,
    text,
    options,
    correctIndex,
    explanation,
    createdAt: '2026-01-02T00:00:00.000Z',
  }));
}

const EXTRA_STATIC: Question[] = [
  ...buildExtra('matematika', [
    ['lg(100) + lg(10) yig‘indisini hisoblang.', ['2', '3', '4', '10'], 1, 'lg(100) = 2 va lg(10) = 1, yig‘indisi 3.'],
    ['3x² − 12 = 0 tenglamaning musbat ildizini toping.', ['2', '4', '3', '6'], 0, 'x² = 4 ⇒ x = 2.'],
    ['Parallelogrammning tomonlari 5 sm va 9 sm. Perimetrini toping.', ['14 sm', '28 sm', '45 sm', '24 sm'], 1, 'P = 2(5 + 9) = 28 sm.'],
    ['cos(60°) × 8 ifodaning qiymatini toping.', ['2', '4', '6', '8'], 1, 'cos(60°) = 0,5 ⇒ 0,5 × 8 = 4.'],
    ['500 sonining 12 foizi nechaga teng?', ['50', '60', '72', '48'], 1, '500 × 0,12 = 60.'],
    ['Teng yonli uchburchakning asosi 10 sm, yon tomoni 13 sm. Perimetri?', ['33 sm', '36 sm', '23 sm', '30 sm'], 1, '10 + 13 + 13 = 36 sm.'],
    ['2⁵ − 3³ ayirmasini hisoblang.', ['5', '7', '3', '9'], 0, '32 − 27 = 5.'],
    ['Aylana radiusi 7 sm bo‘lsa, diametrini toping.', ['3,5 sm', '14 sm', '21 sm', '49 sm'], 1, 'D = 2R = 14 sm.'],
    ['x/4 = 15 tenglamadan x ni toping.', ['45', '50', '60', '75'], 2, 'x = 15 × 4 = 60.'],
    ['√196 − √64 ifodaning qiymatini toping.', ['6', '8', '4', '10'], 0, '14 − 8 = 6.'],
  ]),
  ...buildExtra('ona-tili', [
    ['Qaysi gapda teng bog‘lovchi ishtirok etgan?', ['Men kitob oldim', 'Ahmad va Karim maktabga ketdi', 'Tog‘lar baland', 'Yomg‘ir yog‘di'], 1, '"va" — teng bog‘lovchi hisoblanadi.'],
    ['"Bola" so‘zining to‘g‘ri ko‘plik shakli qaysi?', ['Bola-lar', 'Bolalar', 'Bola-chaqa', 'Bolalik'], 1, 'Ko‘plik qo‘shimchasi -lar bilan "bolalar" yasaladi.'],
    ['"O‘zbekiston" so‘zi otning qaysi turiga kiradi?', ['Turdosh ot', 'Atoqli ot', 'Sifat', 'Ravish'], 1, 'Davlat nomi bo‘lgani uchun atoqli ot hisoblanadi.'],
    ['O‘zbek adabiy tilida nechta undosh tovush bor?', ['21 ta', '23 ta', '24 ta', '26 ta'], 1, 'O‘zbek adabiy tilida 23 ta undosh tovush mavjud.'],
    ['"Qora ko‘zlar" birikmasida "qora" so‘zi qaysi so‘z turkumiga kiradi?', ['Ot', 'Sifat', 'Son', 'Fe’l'], 1, 'Rang bildirgani uchun sifat.'],
    ['So‘roq gap oxiriga qaysi tinish belgisi qo‘yiladi?', ['Nuqta', 'So‘roq belgisi (?)', 'Undov (!)', 'Vergul'], 1, 'So‘roq gap oxirida ? qo‘yiladi.'],
    ['"Tez" so‘zining antonimi qaysi?', ['Chaqqon', 'Sekin', 'Baland', 'Katta'], 1, 'Tez — sekin qarama-qarshi ma’noli so‘zlar.'],
    ['Ravish qaysi so‘roqlarga javob bo‘ladi?', ['Kim? Nima?', 'Qanday? Qaysi?', 'Qachon? Qayerda? Qanday tarzda?', 'Nechta?'], 2, 'Ravish harakatning belgisi, payti va o‘rnini bildiradi.'],
    ['Qaysi so‘z tarkibida tutuq belgisi (’) to‘g‘ri qo‘yilgan?', ['ma’no', 'ma‘no', 'ma`no', 'mano'], 0, 'Tutuq belgisi (’) "ma’no" so‘zida unlini cho‘zish vazifasini bajaradi.'],
    ['"Kitobni o‘qidim" birikmasida "kitobni" so‘zi qaysi kelishikda?', ['Bosh kelishik', 'Qaratqich kelishigi', 'Tushum kelishigi', 'Jo‘nalish kelishigi'], 2, '-ni tushum kelishigi qo‘shimchasidir.'],
  ]),
  ...buildExtra('adabiyot', [
    ['"Alpomish" dostoni xalq og‘zaki ijodining qaysi janriga kiradi?', ['Ertak', 'Qahramonlik eposi (doston)', 'Maqol', 'Latifa'], 1, '"Alpomish" — o‘zbek xalq qahramonlik dostonidir.'],
    ['Abdulla Oripovning ilk mashhur she’riy to‘plami qaysi?', ['Mitti yulduz', 'O‘tkan kunlar', 'Shum bola', 'Navro‘z'], 0, '"Mitti yulduz" — Abdulla Oripovning 1965-yilda chop etilgan ilk to‘plamidir.'],
    ['Alisher Navoiyning "Xamsa"siga nechta doston kiradi?', ['3 ta', '4 ta', '5 ta', '7 ta'], 2, '"Xamsa" beshlik ma’nosini anglatib, 5 ta dostondan iborat.'],
    ['"O‘tkan kunlar" romanining bosh qahramoni kim?', ['Anvar', 'Otabek', 'Yusufbek hoji', 'Solih mahdum'], 1, 'Abdulla Qodiriyning "O‘tkan kunlar" romanida asosiy qahramon — Otabek.'],
    ['"Boburnoma" qaysi janrda yozilgan?', ['Doston', 'Memuar (xotira-tarixiy nasr)', 'Drama', 'Masal'], 1, 'Zahiriddin Muhammad Boburning "Boburnoma" asari jahon adabiyotidagi nodir memuar asardir.'],
    ['"Shum bola" qissasining muallifi kim?', ['Oybek', 'G‘afur G‘ulom', 'Abdulla Qahhor', 'Tog‘ay Murod'], 1, '"Shum bola" — G‘afur G‘ulomning mashhur qissasi.'],
    ['Cho‘lponning "Kecha va kunduz" romani nechta qismdan iborat?', ['1 ta', '2 ta (Kecha, Kunduz)', '4 ta', '5 ta'], 1, 'Roman "Kecha" va "Kunduz" deb nomlangan ikki kitobdan iborat rejalashtirilgan.'],
    ['"Ulug‘bek xazinasi" romani muallifini aniqlang.', ['Odil Yoqubov', 'Pirimqul Qodirov', 'Said Ahmad', 'O‘tkir Hoshimov'], 0, 'Odil Yoqubov "Ulug‘bek xazinasi" tarixiy romanining muallifidir.'],
    ['Qaysi shoir "O‘zbekiston — vatanim manim" she’ri bilan mashhur?', ['Erkin Vohidov', 'Abdulla Oripov', 'Muhammad Yusuf', 'Rauf Parfi'], 2, 'Muhammad Yusuf xalqona va vatanparvar she’rlari bilan tanilgan.'],
    ['Tazkira janridagi "Majolis un-nafois" asarini kim yozgan?', ['Lutfiy', 'Alisher Navoiy', 'Jomiy', 'Mashrab'], 1, 'Alisher Navoiy turkiy tildagi ilk tazkira — "Majolis un-nafois"ni yaratgan.'],
  ]),
  ...buildExtra('ingliz-tili', [
    ['Choose the correct pronoun: This book is ___.', ['my', 'mine', 'me', 'I'], 1, 'Possessive pronoun at the end of a sentence: "mine".'],
    ['What is the opposite of "expensive"?', ['rich', 'cheap', 'costly', 'valuable'], 1, 'The antonym of "expensive" is "cheap".'],
    ['Complete: They ___ to Bukhara yesterday.', ['go', 'went', 'gone', 'going'], 1, 'Past Simple with "yesterday" uses "went".'],
    ['Which is a modal verb?', ['run', 'should', 'table', 'quickly'], 1, '"should" is a modal verb expressing advice.'],
    ['Choose the correct spelling:', ['necesary', 'necessary', 'neccessary', 'nesessary'], 1, 'Correct spelling: one "c", double "s" -> necessary.'],
    ['Complete: There ___ many students in the hall.', ['is', 'are', 'was', 'be'], 1, 'Plural noun "students" requires "are".'],
    ['What is the past participle of "eat"?', ['ate', 'eaten', 'eated', 'eating'], 1, 'eat - ate - eaten.'],
    ['Choose the right preposition: The cat is ___ the table.', ['under', 'between', 'among', 'into'], 0, '"under" indicates position below a surface.'],
    ['Complete: ___ you ever visited Khiva?', ['Did', 'Have', 'Are', 'Do'], 1, 'Present Perfect question with "ever": Have you ever visited...?'],
    ['Identify the adjective:', ['happiness', 'happy', 'happily', 'happen'], 1, '"happy" is an adjective.'],
  ]),
  ...buildExtra('rus-tili', [
    ['Укажите антоним к слову «холодный».', ['морозный', 'горячий', 'ледяной', 'свежий'], 1, 'Противоположное по смыслу слово — «горячий».'],
    ['Какого рода слово «море»?', ['Мужского', 'Женского', 'Среднего', 'Общего'], 2, '«Море» (оно моё) — среднего рода.'],
    ['Выберите правильное окончание: Я живу в красив___ городе.', ['ом', 'ый', 'ая', 'ое'], 0, 'Предложный падеж мужского рода: в красивом городе.'],
    ['Сколько согласных букв в русском алфавите?', ['20', '21', '22', '10'], 1, 'В русском алфавите 21 согласная буква.'],
    ['Найдите глагол в инфинитиве (неопределённой форме).', ['читает', 'читать', 'читал', 'прочитал'], 1, 'Инфинитив отвечает на вопрос «что делать?» — «читать».'],
    ['Укажите правильный вариант: Пять ___.', ['книга', 'книги', 'книг', 'книгу'], 2, 'После числительного «пять» ставится родительный падеж мн. ч.: пять книг.'],
    ['Кто написал поэму «Руслан и Людмила»?', ['Н. В. Гоголь', 'А. С. Пушкин', 'И. С. Тургенев', 'А. П. Чехов'], 1, 'Автор поэмы — А. С. Пушкин.'],
    ['Какое слово является местоимением?', ['ученик', 'он', 'пишет', 'быстро'], 1, '«Он» — личное местоимение.'],
    ['Выберите правильный предлог: Книга лежит ___ столе.', ['в', 'на', 'из', 'под'], 1, 'На поверхности — «на столе».'],
    ['Определите число слова «тетради».', ['Единственное', 'Множественное', 'Неизменяемое', 'Среднее'], 1, '«Тетради» — множественное число.'],
  ]),
  ...buildExtra('tarix', [
    ['Buyuk Ipak yo‘li qaysi asrlarda shakllana boshlagan?', ['Mil. avv. II asr', 'Milodiy X asr', 'XV asr', 'XVIII asr'], 0, 'Miloddan avvalgi II asrda Xitoydan G‘arbga savdo yo‘llari ochilgan.'],
    ['Qadimgi Rimda "Respublika" davri qachon boshlangan?', ['Mil. avv. 509-yil', 'Mil. avv. 753-yil', 'Milodiy 476-yil', 'Mil. avv. 27-yil'], 0, 'Mil. avv. 509-yilda podsholik ag‘darilib respublika tuzilgan.'],
    ['Salib yurishlari qaysi asrlarda bo‘lib o‘tgan?', ['XI–XIII asrlar', 'V–VII asrlar', 'XVI–XVII asrlar', 'XIX asr'], 0, '1096–1291-yillar oralig‘ida bo‘lib o‘tgan.'],
    ['Yaponiyada 1868-yilda boshlangan modernizatsiya islohotlari nima deb ataladi?', ['Meydzi islohotlari', 'Sin inqilobi', 'Renessans', 'Reformatiya'], 0, 'Meydzi tiklanishi Yaponiyani zamonaviy davlatga aylantirdi.'],
    ['Birinchi marta telefonni kim ixtiro qilgan (1876-yil)?', ['Aleksandr Bell', 'Guglielmo Markoni', 'Tomas Edison', 'Nikola Tesla'], 0, 'Aleksandr Grexem Bell 1876-yilda telefon uchun patent olgan.'],
    ['Qadimgi Spartada asosiy mashg‘ulot va tarbiya nimaga qaratilgan edi?', ['Harbiy intizom va jang san’atiga', 'Savdo floti', 'Teatr va falsafa', 'Dengizchilik'], 0, 'Sparta qat’iy harbiy davlat bo‘lgan.'],
    ['1991-yil dekabrda qaysi yirik davlat parchalandi?', ['Yugoslaviya', 'SSSR', 'Avstriya-Vengriya', 'Usmonlilar imperiyasi'], 1, '1991-yil dekabrda Sovet Ittifoqi parchalandi.'],
    ['Napoleon Bonapart 1815-yilda qaysi jangda mag‘lubiyatga uchragan?', ['Austerlits', 'Vaterloo', 'Borodino', 'Trafalgar'], 1, '1815-yil 18-iyunda Vaterloo jangida mag‘lub bo‘lgan.'],
  ]),
  ...buildExtra('ozbekiston-tarixi', [
    ['Qoraxoniylar davlati X–XII asrlarda qaysi hududlarni boshqargan?', ['Movarounnahr va Yettisuv', 'Faqat Xorazm', 'Eron va Iroq', 'Misr'], 0, 'Qoraxoniylar Movarounnahr va Sharqiy Turkistonda hukmronlik qilgan.'],
    ['Xiva shahri 1997-yilda necha yillik yubileyini nishonlagan?', ['2000 yillik', '2500 yillik', '2700 yillik', '1500 yillik'], 1, '1997-yilda Xiva va Buxoroning 2500 yilligi nishonlangan.'],
    ['Samarqanddagi Shohi Zinda majmuasi qaysi davr me’morchiligi durdonasidir?', ['Qoraxoniylar va Temuriylar davri', 'XX asr', 'Kushonlar davri', 'Somoniylar faqat'], 0, 'Shohi Zinda ansambli XI–XV asrlarda shakllangan.'],
    ['O‘zbekiston Respublikasi Konstitutsiyaviy kuni qaysi sanada nishonlanadi?', ['1-sentabr', '8-dekabr', '2-iyul', '18-noyabr'], 1, '1992-yil 8-dekabrda qabul qilingan.'],
    ['Ahmad al-Farg‘oniy astronomiyaga oid qaysi mashhur asarni yozgan?', ['Samoviy harakatlar va yulduzlar ilmi asoslari', 'Boburnoma', 'Qutadg‘u bilig', 'Xamsa'], 0, 'Yevropada "Alfraganus" nomi bilan mashhur asari.'],
    ['1991-yil 29-dekabrda O‘zbekistonda qanday muhim siyosiy voqea bo‘lib o‘tgan?', ['Birinchi umumxalq Prezident saylovi va Mustaqillik referendumi', 'BMTga a’zo bo‘lish', 'So‘m kiritilishi', 'SHHT sammiti'], 0, '1991-yil 29-dekabrda Mustaqillik referendumi va Prezident saylovi o‘tkazilgan.'],
    ['Toshkentdagi Hazrati Imom (Hastimom) majmuasida saqlanadigan noyob qo‘lyozma qaysi?', ['Usmon Mushafi', 'Avesto asl nusxasi', 'Boburnoma qo‘lyozmasi', 'Ziji Ko‘ragoniy'], 0, 'VII asrga oid Usmon Mushafi saqlanadi.'],
    ['Qadimgi Baqtriya davlati qaysi daryolar havzasida joylashgan?', ['Sirdaryo quyi oqimi', 'Amudaryo yuqori va o‘rta oqimi (Surxondaryo, Shimoliy Afg‘oniston)', 'Volga bo‘yi', 'Irtish'], 1, 'Baqtriya Amudaryoning yuqori va o‘rta oqimida joylashgan.'],
  ]),
  ...buildExtra('biologiya', [
    ['O‘simliklarning nafas olish jarayonida qaysi gaz yutiladi?', ['Azot', 'Kislorod', 'Vodorod', 'Metan'], 1, 'Nafas olishda kislorod yutilib, karbonat angidrid chiqariladi.'],
    ['Qaysi organ qonni filtrlab siydik hosil qiladi?', ['Jigar', 'Buyrak', 'Yurak', 'Taloq'], 1, 'Buyraklar qonni tozalab, siydik hosil qiladi.'],
    ['Odam ko‘zining rangli pardasi nima deyiladi?', ['Shox parda', 'Kamalak parda (radujka)', 'To‘r parda', 'Gavhar'], 1, 'Kamalak parda ko‘z rangini belgilaydi.'],
    ['Barcha tirik organizmlar uchun universal energiya manbai bo‘lgan molekula qaysi?', ['DNK', 'ATF', 'Kraxmal', 'Sellyuloza'], 1, 'ATF (adenozintrifosfat) hujayra energiya valyutasidir.'],
    ['Qaysi qon tomirlari qonni yurakdan to‘qimalarga olib boradi?', ['Venalar', 'Arteriyalar', 'Limfa tomirlari', 'Faqat kapillyarlar'], 1, 'Arteriyalar qonni yurakdan organlarga tashiydi.'],
    ['Hasharotlarda nechta oyoq bo‘ladi?', ['4 ta', '6 ta', '8 ta', '10 ta'], 1, 'Hasharotlar sinfi vakillarida 3 juft (6 ta) oyoq bo‘ladi.'],
    ['Viruslar hujayrali tuzilishga egami?', ['Ha, yadroli', 'Yo‘q, hujayrasiz hayot shakli', 'Ha, faqat devori bor', 'Bakteriya turi'], 1, 'Viruslar hujayrasiz parazitlardir.'],
    ['Qaysi mineral suyak va tishlar mustahkamligi uchun eng zarur?', ['Temir', 'Kalsiy', 'Yod', 'Natriy'], 1, 'Kalsiy va fosfor suyak to‘qimasining asosini tashkil etadi.'],
  ]),
  ...buildExtra('kimyo', [
    ['Kalsiyning kimyoviy belgisi qaysi?', ['K', 'Ca', 'Cl', 'Cu'], 1, 'Kalsiy — Ca.'],
    ['Oltingugurtning tartib raqami nechaga teng?', ['14', '16', '32', '8'], 1, 'Oltingugurt (S) davriy jadvalda 16-raqamda.'],
    ['Suvda eriydigan asoslar qanday nomlanadi?', ['Oksidlar', 'Ishqorlar', 'Tuzlar', 'Kislotalar'], 1, 'Suvda eruvchi asoslar ishqorlar (NaOH, KOH) deyiladi.'],
    ['Ozon molekulasining formulasi qaysi?', ['O₂', 'O₃', 'H₂O₂', 'CO₂'], 1, 'Ozon uchta kislorod atomidan iborat: O₃.'],
    ['Misning kimyoviy belgisi nima?', ['Mn', 'Cu', 'Mg', 'Co'], 1, 'Mis (Cuprum) — Cu.'],
    ['Phenolftalein ishqoriy muhitda qanday rangga kiradi?', ['Rangsiz', 'Malina (pushti-qizil)', 'Ko‘k', 'Yashil'], 1, 'Ishqoriy muhitda fenolftalein malina rangiga kiradi.'],
    ['Alkenlarning umumiy formulasini toping.', ['CₙH₂ₙ₊₂', 'CₙH₂ₙ', 'CₙH₂ₙ₋₂', 'CₙH₂ₙ₋₆'], 1, 'Bitta qo‘sh bog‘li alkenlar formulasi CₙH₂ₙ.'],
    ['Havoni isitish yoki yonish jarayonini qaysi gaz qo‘llab-quvvatlaydi?', ['Azot', 'Kislorod', 'Argon', 'Geliy'], 1, 'Kislorod yonish jarayonini ta’minlaydi.'],
  ]),
  ...buildExtra('fizika', [
    ['1 kilovatt necha vattga teng?', ['100 Vt', '1000 Vt', '10 000 Vt', '500 Vt'], 1, 'Kilo — 1000 ko‘paytuvchisi: 1 kVt = 1000 Vt.'],
    ['Elektr tokining kuchini qaysi asbob o‘lchaydi?', ['Voltmetr', 'Ampermetr', 'Ommetr', 'Barometr'], 1, 'Tok kuchi ampermetr bilan o‘lchanadi.'],
    ['Kuchlanishni o‘lchaydigan asbob qaysi?', ['Ampermetr', 'Voltmetr', 'Dinamometr', 'Termometr'], 1, 'Kuchlanish voltmetr bilan o‘lchanadi.'],
    ['Ishqalanish kuchi qaysi yo‘nalishda ta’sir qiladi?', ['Harakat yo‘nalishi bilan bir xil', 'Harakat yo‘nalishiga qarama-qarshi', 'Vertikal yuqoriga', 'Doim nol'], 1, 'Sirpanish ishqalanish kuchi harakatga qarshi yo‘nalgan.'],
    ['Suyuqlikning bug‘ga aylanish jarayoni nima deyiladi?', ['Kondensatsiya', 'Bug‘lanish', 'Kristallanish', 'Erish'], 1, 'Suyuqlikdan gaz holatiga o‘tish — bug‘lanish.'],
    ['Qaysi rangdagi yorug‘lik to‘lqin uzunligi eng katta?', ['Binafsha', 'Qizil', 'Yashil', 'Ko‘k'], 1, 'Ko‘rinadigan spektrda qizil nurning to‘lqin uzunligi eng katta (~700 nm).'],
    ['Jism massasi 10 kg. Yer sirtidagi og‘irlik kuchini toping (g ≈ 10 m/s²).', ['10 N', '100 N', '1000 N', '50 N'], 1, 'P = m·g = 10 × 10 = 100 N.'],
    ['Elektr zaryadlari bir xil ishorali bo‘lsa, ular qanday ta’sirlashadi?', ['Tortishadi', 'Itarishadi', 'Ta’sirlashmaydi', 'Neytrallanadi'], 1, 'Bir xil ishorali zaryadlar o‘zaro itarishadi.'],
  ]),
  ...buildExtra('geografiya', [
    ['Yerning tabiiy yo‘ldoshi nima?', ['Mars', 'Oy', 'Quyosh', 'Venera'], 1, 'Oy — Yerning yagona tabiiy yo‘ldoshi.'],
    ['Qaysi davlat "Kunchiqar mamlakat" deb ataladi?', ['Xitoy', 'Yaponiya', 'Koreya', 'Tailand'], 1, 'Yaponiya sharqiy joylashuvi sababli "Kunchiqar mamlakat" deyiladi.'],
    ['O‘zbekistonning eng g‘arbiy qismida qaysi hudud joylashgan?', ['Andijon', 'Qoraqalpog‘iston Respublikasi (Ustyurt)', 'Surxondaryo', 'Farg‘ona'], 1, 'Qoraqalpog‘iston Ustyurt platosi eng g‘arbiy hududdir.'],
    ['Bosh meridian (0° uzunlik) qaysi shahar orqali o‘tadi?', ['Parij', 'London (Grinvich)', 'Rim', 'Nyu-York'], 1, 'Grinvich observatoriyasi orqali 0° meridian o‘tadi.'],
    ['O‘zbekistondagi eng baland tog‘ tizmasi qaysi?', ['Hisor-Olay', 'Ural', 'Kavkaz', 'Alp'], 0, 'Hisor va Turkiston-Olay tizmalari O‘zbekistondagi eng baland tog‘lardir.'],
    ['Okeanlar soni nechta (zamonaviy geografiyada)?', ['3 ta', '5 ta', '2 ta', '7 ta'], 1, 'Tinch, Atlantika, Hind, Shimoliy Muz va Janubiy okean.'],
    ['Sahroi Kabir cho‘li qaysi materikda joylashgan?', ['Osiyo', 'Afrika', 'Avstraliya', 'Janubiy Amerika'], 1, 'Afrika shimolidagi eng katta issiq cho‘l.'],
    ['Shamol tezligini o‘lchaydigan asbob nima?', ['Barometr', 'Anemometr', 'Termometr', 'Kompas'], 1, 'Anemometr shamol tezligini o‘lchaydi.'],
  ]),
  ...buildExtra('informatika', [
    ['1 Terabayt (TB) necha Gigabaytga teng?', ['100 GB', '1024 GB', '512 GB', '2048 GB'], 1, '1 TB = 1024 GB.'],
    ['Python tilida izoh (kommentariya) qaysi belgi bilan yoziladi?', ['//', '#', '<!--', '/*'], 1, 'Pythonda bir qatorli izoh # belgisi bilan boshlanadi.'],
    ['Kompyuter ekranidagi eng kichik tasvir nuqtasi nima deyiladi?', ['Bayt', 'Piksel', 'Vektor', 'Kadr'], 1, 'Piksel (pixel) — rastrli tasvirning eng kichik elementi.'],
    ['Wi-Fi texnologiyasi nima uchun ishlatiladi?', ['Simsiz mahalliy tarmoqqa ulanish', 'Matn chop etish', 'Sovutish', 'Elektr ta’minoti'], 0, 'Wi-Fi — simsiz tarmoq aloqasi standarti.'],
    ['Ctrl + C tugmalar birikmasi nima vazifani bajaradi?', ['Kesib olish', 'Nusxa olish (Copy)', 'Joylashtirish', 'O‘chirish'], 1, 'Ctrl + C belgilangan obyektdan nusxa oladi.'],
    ['Ctrl + V tugmalar birikmasi nimani bajaradi?', ['Saqlash', 'Joylashtirish (Paste)', 'Qidirish', 'Bekor qilish'], 1, 'Ctrl + V buferdagi ma’lumotni joylashtiradi.'],
    ['Ma’lumotlarni arxivlash (siqish) dasturi qaysi?', ['WinRAR / 7-Zip', 'Paint', 'Calculator', 'Notepad'], 0, 'WinRAR va 7-Zip fayllarni arxivlaydi.'],
    ['URL nimani anglatadi?', ['Veb-resurs manzili', 'Protsessor turi', 'Operatsion tizim', 'Monitor o‘lchami'], 0, 'URL — Uniform Resource Locator (veb-manzil).'],
  ]),
  ...buildExtra('huquq', [
    ['O‘zbekiston Respublikasi fuqarosining asosiy shaxsini tasdiqlovchi hujjatlaridan biri?', ['ID-karta / Pasport', 'Chipta', 'Kupon', 'Diplom faqat'], 0, 'ID-karta yoki biometrik pasport shaxsni tasdiqlaydi.'],
    ['O‘zbekiston Konstitutsiyasiga ko‘ra har bir shaxs qanday huquqqa ega?', ['Sifatli ta’lim olish va tibbiy xizmatdan foydalanish', 'Qonunni buzish', 'Soliqdan bo‘yin tovlash', 'Boshqalar mulkini olish'], 0, 'Ta’lim olish va sog‘liqni saqlash Konstitutsiyaviy huquqlardir.'],
    ['Yuridik shaxs qachon huquqiy layoqatga ega bo‘ladi?', ['Davlat ro‘yxatidan o‘tkazilgan paytdan', 'Xodim olgandan keyin', 'Reklama berganda', 'Ofis ijaraga olganda'], 0, 'Davlat ro‘yxatidan o‘tgan paytdan yuridik shaxs vujudga keladi.'],
    ['O‘zbekiston Respublikasi Davlat madhiyasi qachon qabul qilingan?', ['1991-yil 1-sentabr', '1992-yil 10-dekabr', '1993-yil', '1994-yil'], 1, '1992-yil 10-dekabrda Davlat madhiyasi to‘g‘risidagi qonun qabul qilingan.'],
    ['Advokatning asosiy vazifasi nima?', ['Jismoniy va yuridik shaxslarga malakali yuridik yordam ko‘rsatish', 'Hukm chiqarish', 'Soliq yig‘ish', 'Qonun chiqarish'], 0, 'Advokatura fuqarolarning huquq va manfaatlarini himoya qiladi.'],
    ['Oilaviy munosabatlarda ota-ona farzandlariga nisbatan qanday huquqqa ega?', ['Teng huquq va majburiyatlarga', 'Faqat otada huquq bor', 'Faqat onada huquq bor', 'Majburiyat yo‘q'], 0, 'Ota va ona o‘z bolalariga nisbatan teng huquq va majburiyatlarga egadirlar.'],
    ['Ekologik huquqqa ko‘ra fuqarolar nimaga majbur?', ['Atrof tabiiy muhitga ehtiyotkorona munosabatda bo‘lishga', 'Daraxt kesishga', 'Suvni isrof qilishga', 'Majburiyat yo‘q'], 0, 'Konstitutsiya 62-moddasi: Fuqarolar atrof tabiiy muhitga ehtiyotkorona munosabatda bo‘lishga majburdirlar.'],
    ['Mehnat shartnomasi qanday shaklda tuziladi?', ['Yozma shaklda', 'Faqat og‘zaki', 'Telefon qo‘ng‘irog‘i bilan', 'Majburiy emas'], 0, 'Mehnat shartnomasi yozma shaklda tuziladi.'],
  ]),
];

// Dynamic parameterized generator so STEM & language exams generate fresh numeric problems every attempt
export function generateDynamicQuestions(subjectId: string, count = 8): Question[] {
  const result: Question[] = [];
  const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  if (subjectId === 'matematika') {
    for (let i = 0; i < count; i++) {
      const type = i % 4;
      if (type === 0) {
        const a = randInt(2, 9);
        const x = randInt(3, 14);
        const b = randInt(4, 25);
        const c = a * x + b;
        const wrongs = new Set<number>([x + 1, x - 1, x + 2, x + 3].filter((v) => v > 0));
        const w = Array.from(wrongs).slice(0, 3);
        result.push({
          id: `dyn-math-${Date.now()}-${i}`,
          subjectId,
          text: `Tenglamani yeching: ${a}x + ${b} = ${c}`,
          options: [`${x}`, `${w[0]}`, `${w[1]}`, `${w[2]}`],
          correctIndex: 0,
          explanation: `${a}x = ${c} − ${b} = ${c - b} ⇒ x = ${x}.`,
          createdAt: new Date().toISOString(),
        });
      } else if (type === 1) {
        const base = randInt(2, 12) * 100;
        const pct = [10, 15, 20, 25, 30, 40][randInt(0, 5)];
        const ans = (base * pct) / 100;
        result.push({
          id: `dyn-math-${Date.now()}-${i}`,
          subjectId,
          text: `${base} sonining ${pct} foizi nechaga teng?`,
          options: [`${ans}`, `${ans + 10}`, `${Math.max(5, ans - 15)}`, `${ans + 25}`],
          correctIndex: 0,
          explanation: `${base} × ${pct} / 100 = ${ans}.`,
          createdAt: new Date().toISOString(),
        });
      } else if (type === 2) {
        const a = randInt(4, 15);
        const b = randInt(5, 18);
        const area = a * b;
        result.push({
          id: `dyn-math-${Date.now()}-${i}`,
          subjectId,
          text: `To‘g‘ri to‘rtburchakning tomonlari ${a} sm va ${b} sm bo‘lsa, uning yuzini toping.`,
          options: [`${area} sm²`, `${2 * (a + b)} sm²`, `${area + a} sm²`, `${Math.max(10, area - b)} sm²`],
          correctIndex: 0,
          explanation: `S = ${a} × ${b} = ${area} sm².`,
          createdAt: new Date().toISOString(),
        });
      } else {
        const a1 = randInt(2, 10);
        const d = randInt(2, 7);
        const n = randInt(5, 9);
        const an = a1 + (n - 1) * d;
        result.push({
          id: `dyn-math-${Date.now()}-${i}`,
          subjectId,
          text: `Arifmetik progressiyada a₁ = ${a1} va d = ${d} bo‘lsa, a_${n} hadini toping.`,
          options: [`${an}`, `${an + d}`, `${an - d}`, `${an + 2}`],
          correctIndex: 0,
          explanation: `a_${n} = ${a1} + (${n} − 1) × ${d} = ${an}.`,
          createdAt: new Date().toISOString(),
        });
      }
    }
  } else if (subjectId === 'fizika') {
    for (let i = 0; i < count; i++) {
      const type = i % 3;
      if (type === 0) {
        const v = randInt(4, 18);
        const t = randInt(5, 25);
        const s = v * t;
        result.push({
          id: `dyn-phys-${Date.now()}-${i}`,
          subjectId,
          text: `Tekis harakatlanayotgan jism ${t} soniyada ${s} metr yo‘l bosdi. Tezligini aniqlang.`,
          options: [`${v} m/s`, `${v + 2} m/s`, `${Math.max(1, v - 2)} m/s`, `${v * 2} m/s`],
          correctIndex: 0,
          explanation: `v = s / t = ${s} / ${t} = ${v} m/s.`,
          createdAt: new Date().toISOString(),
        });
      } else if (type === 1) {
        const m = randInt(2, 12);
        const a = randInt(2, 8);
        const f = m * a;
        result.push({
          id: `dyn-phys-${Date.now()}-${i}`,
          subjectId,
          text: `Massasi ${m} kg bo‘lgan jismga ta’sir etuvchi kuch unga ${a} m/s² tezlanish bermoqda. Kuch miqdorini toping.`,
          options: [`${f} N`, `${m + a} N`, `${f + 6} N`, `${Math.max(2, f - 4)} N`],
          correctIndex: 0,
          explanation: `F = m × a = ${m} × ${a} = ${f} N.`,
          createdAt: new Date().toISOString(),
        });
      } else {
        const u = randInt(4, 24) * 5;
        const r = randInt(2, 10);
        const iVal = u / r;
        result.push({
          id: `dyn-phys-${Date.now()}-${i}`,
          subjectId,
          text: `Qarshiligi ${r} Om bo‘lgan o‘tkazgich uchlaridagi kuchlanish ${u} V bo‘lsa, tok kuchini toping.`,
          options: [`${iVal} A`, `${iVal + 1} A`, `${r + u} A`, `${Math.max(0.5, iVal - 1)} A`],
          correctIndex: 0,
          explanation: `Om qonuni: I = U / R = ${u} / ${r} = ${iVal} A.`,
          createdAt: new Date().toISOString(),
        });
      }
    }
  } else if (subjectId === 'informatika') {
    for (let i = 0; i < count; i++) {
      const dec = randInt(9, 63);
      const bin = dec.toString(2);
      const w1 = (dec + 1).toString(2);
      const w2 = (dec - 1).toString(2);
      const w3 = (dec + 3).toString(2);
      result.push({
        id: `dyn-cs-${Date.now()}-${i}`,
        subjectId,
        text: `O‘nlik sanoq sistemasidagi ${dec} soni ikkilik sanoq sistemasida qanday yoziladi?`,
        options: [bin, w1, w2, w3],
        correctIndex: 0,
        explanation: `${dec}₁₀ = ${bin}₂.`,
        createdAt: new Date().toISOString(),
      });
    }
  }

  return result;
}

export { EXTRA_STATIC as EXTRA_QUESTIONS };
