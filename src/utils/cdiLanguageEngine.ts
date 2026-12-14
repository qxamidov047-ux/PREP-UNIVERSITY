export type CdiLanguageId =
  | 'english'
  | 'chinese'
  | 'russian'
  | 'arabic'
  | 'french'
  | 'uzbek'
  | 'turkish';

export type CdiTextDir = 'ltr' | 'rtl';

export type CdiQuestionType = 'mcq' | 'tfng' | 'fill';

export interface CdiPassageParagraph {
  label: string;
  text: string;
}

export interface CdiQuestion {
  id: string;
  number: number;
  type: CdiQuestionType;
  prompt: string;
  options?: readonly string[];
  correctAnswer: string;
  acceptedAnswers?: readonly string[];
  skillTag: string;
  explanationUz: string;
}

export interface CdiReadingTest {
  id: string;
  title: string;
  subtitle: string;
  levelLabel: string;
  durationSec: number;
  paragraphs: readonly CdiPassageParagraph[];
  questions: readonly CdiQuestion[];
}

export interface CdiWritingTask {
  id: string;
  title: string;
  prompt: string;
  recommendedMinutes: number;
  minWords: number;
  sampleStarter: string;
}

export interface CdiLanguagePack {
  id: CdiLanguageId;
  nameUz: string;
  nativeName: string;
  shortCode: string;
  flag: string;
  dir: CdiTextDir;
  examStandard: string;
  accentGradient: string;
  badgeClass: string;
  readingTest: CdiReadingTest;
  writingTask: CdiWritingTask;
}

export interface CdiGradedQuestionResult {
  questionId: string;
  number: number;
  type: CdiQuestionType;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  skillTag: string;
  explanationUz: string;
}

export interface CdiGradeSummary {
  languageId: CdiLanguageId;
  languageNameUz: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  scorePercent: number;
  estimatedCefr: 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  estimatedIeltsBand: string;
  results: CdiGradedQuestionResult[];
  wrongItems: CdiGradedQuestionResult[];
}

export interface CdiAiErrorAnalysisItem {
  questionId: string;
  whyWrongUz: string;
  ruleUz: string;
  tipUz: string;
}

export interface CdiAiErrorAnalysisReport {
  overallFeedbackUz: string;
  strengthsUz: string;
  items: CdiAiErrorAnalysisItem[];
}

export interface CdiAiWritingMistake {
  category: 'Grammar' | 'Spelling' | 'Vocabulary' | 'Coherence';
  original: string;
  correction: string;
  explanationUz: string;
}

export interface CdiAiWritingImprovement {
  phrase: string;
  reasonUz: string;
}

export interface CdiAiWritingReport {
  cefrLevel: string;
  ieltsBand: string;
  overallScorePct: number;
  overallFeedbackUz: string;
  mistakes: CdiAiWritingMistake[];
  correctedVersion: string;
  improvements: CdiAiWritingImprovement[];
}

export const CDI_LANGUAGE_PACKS: readonly CdiLanguagePack[] = [
  {
    id: 'english',
    nameUz: 'Ingliz tili',
    nativeName: 'English',
    shortCode: 'EN',
    flag: '🇬🇧',
    dir: 'ltr',
    examStandard: 'IELTS Academic / C1',
    accentGradient: 'from-sky-500/20 to-indigo-500/15',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-200 border-sky-400/30',
    readingTest: {
      id: 'en-cdi-01',
      title: 'Urban Microclimates and Biophilic Architecture',
      subtitle: 'Academic Reading & Applied Grammar · Passage 1',
      levelLabel: 'IELTS Band 6.5–8.5',
      durationSec: 25 * 60,
      paragraphs: [
        {
          label: 'A',
          text: 'Rapid metropolitan expansion over the past half-century has intensified the urban heat island effect, causing dense city centres to remain up to 4°C warmer at night than surrounding rural landscapes. Impervious asphalt roads and dark glass facades absorb solar radiation throughout the afternoon and release thermal energy slowly after sunset.',
        },
        {
          label: 'B',
          text: 'To counteract rising summer temperatures without escalating air-conditioning demand, urban planners increasingly adopt biophilic design. Rather than treating vegetation as decorative landscaping, architects integrate vertical sky-gardens, permeable pavements, and shaded water courtyards directly into high-rise structures.',
        },
        {
          label: 'C',
          text: 'Longitudinal measurements in Singapore and Milan reveal that buildings draped in structured plant canopies reduce facade surface heat by nearly 12°C. Moreover, street-level humidity becomes more balanced, encouraging pedestrian mobility and lowering peak grid electricity consumption during heatwaves.',
        },
      ],
      questions: [
        {
          id: 'en-q1',
          number: 1,
          type: 'mcq',
          prompt: 'Why do dense city centres stay warmer at night according to Paragraph A?',
          options: [
            'A. Rural winds blow warm air toward urban skyscrapers.',
            'B. Impervious roads and dark facades release stored solar heat slowly.',
            'C. Nighttime traffic doubles electricity output across the grid.',
            'D. Street vegetation traps infrared radiation underground.',
          ],
          correctAnswer: 'B. Impervious roads and dark facades release stored solar heat slowly.',
          skillTag: 'Reading Detail & Cause',
          explanationUz:
            'A xatboshida asfalt yo‘llar va to‘q rangli shisha fasadlar kunduzi quyosh nurini yutib, kechasi issiqlikni sekin chiqarishi aytilgan.',
        },
        {
          id: 'en-q2',
          number: 2,
          type: 'tfng',
          prompt:
            'Modern biophilic architects treat plants purely as optional surface decoration.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          skillTag: 'True / False / Not Given',
          explanationUz:
            'B xatboshida "Rather than treating vegetation as decorative landscaping" deb aynan teskarisi aytilgan — ya’ni javob FALSE.',
        },
        {
          id: 'en-q3',
          number: 3,
          type: 'tfng',
          prompt:
            'Milan has invested more money in biophilic skyscrapers than Singapore.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'NOT GIVEN',
          skillTag: 'True / False / Not Given',
          explanationUz:
            'C xatboshida Singapur va Milandagi o‘lchovlar tilga olingan, lekin qaysi shahar ko‘proq mablag‘ sarflagani haqida ma’lumot berilmagan.',
        },
        {
          id: 'en-q4',
          number: 4,
          type: 'fill',
          prompt:
            'Complete using ONE WORD from Paragraph C: Plant canopies can lower facade surface heat by nearly 12°C and improve pedestrian ______.',
          correctAnswer: 'mobility',
          acceptedAnswers: ['mobility'],
          skillTag: 'Vocabulary Completion',
          explanationUz:
            'C xatboshidagi "encouraging pedestrian mobility" iborasidan aynan "mobility" so‘zi mos tushadi.',
        },
        {
          id: 'en-q5',
          number: 5,
          type: 'mcq',
          prompt:
            'Grammar check: "Had planners installed permeable pavements earlier, peak energy demand ______ dramatically."',
          options: [
            'A. will fall',
            'B. would have fallen',
            'C. falls',
            'D. has been falling',
          ],
          correctAnswer: 'B. would have fallen',
          skillTag: 'Third Conditional (Grammar)',
          explanationUz:
            'Inversiyali Third Conditional ("Had + S + V3") qoidasiga ko‘ra asosiy gapda "would have + V3" (would have fallen) ishlatiladi.',
        },
      ],
    },
    writingTask: {
      id: 'en-wr-01',
      title: 'IELTS Writing Task 2 · Future Cities',
      prompt:
        'Some urban planners believe all new city buildings should include green roofs and vertical gardens, even if construction costs rise. To what extent do you agree or disagree? Give reasons and relevant examples.',
      recommendedMinutes: 30,
      minWords: 120,
      sampleStarter:
        'Rapid urbanization has made environmental sustainability a top priority for modern cities. Although integrating vertical gardens into new buildings increases initial construction budgets, I strongly agree that such green mandates deliver far greater long-term economic and ecological rewards.',
    },
  },
  {
    id: 'chinese',
    nameUz: 'Xitoy tili',
    nativeName: '中文 (汉语)',
    shortCode: 'ZH',
    flag: '🇨🇳',
    dir: 'ltr',
    examStandard: 'HSK 5 / Academic',
    accentGradient: 'from-rose-500/20 to-amber-500/15',
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-200 border-rose-400/30',
    readingTest: {
      id: 'zh-cdi-01',
      title: '数字时代的阅读习惯与深度思考',
      subtitle: 'HSK 5–6 Reading & Grammar · 阅读理解',
      levelLabel: 'HSK 4–6 · B2/C1',
      durationSec: 25 * 60,
      paragraphs: [
        {
          label: 'A',
          text: '随着智能手机和平板电脑的普及，人们获取信息的方式发生了巨大的变化。如今，越来越多的人习惯在地铁或午休时间阅读电子新闻，这种方式不仅携带方便，而且更新速度非常快。',
        },
        {
          label: 'B',
          text: '然而，研究学者指出，碎片化的快速浏览虽然能让人在短时间内了解大量资讯，却容易削弱读者进行深度思考的能力。相比之下，静下心来阅读纸质书籍，更容易帮助大脑建立完整的知识结构。',
        },
        {
          label: 'C',
          text: '因此，教育专家建议将两种方式结合起来：日常查找资料时可以利用数字工具提高效率，而在系统学习专业知识时，则应当保留每天至少三十分钟的专注阅读时间。',
        },
      ],
      questions: [
        {
          id: 'zh-q1',
          number: 1,
          type: 'mcq',
          prompt: '根据第一段（A），电子阅读最突出的优点是什么？',
          options: [
            'A. 价格完全免费且不需要网络',
            'B. 携带方便并且信息更新快',
            'C. 能够自动提高记忆力',
            'D. 只有在办公室才能使用',
          ],
          correctAnswer: 'B. 携带方便并且信息更新快',
          skillTag: 'Reading Comprehension (HSK)',
          explanationUz:
            'A xatboshida "不仅携带方便，而且更新速度非常快" (nafaqat olib yurishga qulay, balki yangilanishi ham juda tez) deb aniq yozilgan.',
        },
        {
          id: 'zh-q2',
          number: 2,
          type: 'tfng',
          prompt: '碎片化阅读非常有利于大脑建立完整的知识结构。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          skillTag: 'True / False / Not Given',
          explanationUz:
            'B xatboshida parchalanib o‘qish chuqur fikrlashni susaytirishi, aksincha qog‘oz kitob to‘liq bilim tizimini qurishi aytilgan. Demak javob FALSE.',
        },
        {
          id: 'zh-q3',
          number: 3,
          type: 'tfng',
          prompt: '大部分年轻人已经完全停止购买任何纸质书籍。',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'NOT GIVEN',
          skillTag: 'True / False / Not Given',
          explanationUz:
            'Matnda elektron yangiliklar ommalashgani aytilgan, ammo yoshlar qog‘oz kitob sotib olishni butunlay to‘xtatgani haqida fakt yo‘q.',
        },
        {
          id: 'zh-q4',
          number: 4,
          type: 'fill',
          prompt:
            'Fill in the blank from Paragraph C (Pinyin or Hanzi): 专家建议每天保留至少三十分钟的 ______ 阅读时间。 (Hint: focus / concentrated)',
          correctAnswer: '专注',
          acceptedAnswers: ['专注', 'zhuanzhu', 'zhuan zhu'],
          skillTag: 'HSK Vocabulary',
          explanationUz:
            'C xatboshi oxirida "三十分钟的专注阅读时间" (30 daqiqa diqqat bilan o‘qish vaqti) iborasi berilgan.',
        },
        {
          id: 'zh-q5',
          number: 5,
          type: 'mcq',
          prompt: 'Grammar: 选择最恰当的关联词 — “碎片化阅读______方便快捷，______不利于深度思考。”',
          options: [
            'A. 虽然 …… 但是 ……',
            'B. 因为 …… 所以 ……',
            'C. 只要 …… 就 ……',
            'D. 不仅 …… 而且 ……',
          ],
          correctAnswer: 'A. 虽然 …… 但是 ……',
          skillTag: 'Conjunction Grammar (关联词)',
          explanationUz:
            'Gapning birinchi qismida afzallik (qulay), ikkinchi qismida qarama-qarshi kamchilik berilgani uchun "虽然…但是…" (garchi… lekin…) juftligi to‘g‘ri.',
        },
      ],
    },
    writingTask: {
      id: 'zh-wr-01',
      title: 'HSK 5 写作 · 电子书与纸质书',
      prompt:
        '有人喜欢用手机看电子书，也有人更喜欢读纸质书。你更喜欢哪一种方式？请结合学习效率与生活习惯写一段短文（建议100汉字以上）。',
      recommendedMinutes: 25,
      minWords: 80,
      sampleStarter:
        '在现代社会中，电子书和纸质书各有各的优势。对我个人而言，在日常通勤时我会选择电子书，因为手机很轻便；但在周末深入学习时，我更喜欢翻开纸质书做笔记。',
    },
  },
  {
    id: 'russian',
    nameUz: 'Rus tili',
    nativeName: 'Русский язык',
    shortCode: 'RU',
    flag: '🇷🇺',
    dir: 'ltr',
    examStandard: 'ТРКИ-2 (B2/C1)',
    accentGradient: 'from-blue-500/20 to-cyan-500/15',
    badgeClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-200 border-blue-400/30',
    readingTest: {
      id: 'ru-cdi-01',
      title: 'Экология внимания и осознанная работа в мегаполисе',
      subtitle: 'ТРКИ Reading & Grammar · Текст 1',
      levelLabel: 'ТРКИ-2 / C1',
      durationSec: 25 * 60,
      paragraphs: [
        {
          label: 'A',
          text: 'Современные специалисты ежедневно сталкиваются с десятками уведомлений, писем и срочных сообщений. Психологи отмечают, что постоянное переключение между задачами снижает продуктивность почти на сорок процентов, поскольку мозгу требуется дополнительное время для возвращения к глубокой концентрации.',
        },
        {
          label: 'B',
          text: 'Чтобы решить эту проблему, многие технологические компании внедряют «тихие часы» — утренние интервалы без совещаний и чатов. В это время сотрудники занимаются исключительно стратегическими проектами или анализом сложных данных.',
        },
        {
          label: 'C',
          text: 'По результатам наблюдений, даже два часа спокойной работы без цифрового шума повышают качество принимаемых решений и заметно уменьшают уровень вечерней усталости у команды.',
        },
      ],
      questions: [
        {
          id: 'ru-q1',
          number: 1,
          type: 'mcq',
          prompt: 'Почему постоянное переключение между задачами снижает продуктивность (абзац A)?',
          options: [
            'A. Компьютеры начинают работать медленнее.',
            'B. Мозгу нужно время, чтобы снова войти в глубокую концентрацию.',
            'C. Сотрудники забывают пароли от корпоративной почты.',
            'D. Уведомления приходят только в ночное время.',
          ],
          correctAnswer: 'B. Мозгу нужно время, чтобы снова войти в глубокую концентрацию.',
          skillTag: 'Детальное понимание текста',
          explanationUz:
            'A xatboshida miya chuqur diqqatga qaytishi uchun qo‘shimcha vaqt kerakligi sababli unumdorlik 40% gacha pasayishi aytilgan.',
        },
        {
          id: 'ru-q2',
          number: 2,
          type: 'tfng',
          prompt: 'Во время «тихих часов» сотрудники обязаны участвовать во всех коротких совещаниях.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          skillTag: 'True / False / Not Given',
          explanationUz:
            'B xatboshida "тихие часы" — yig‘ilishlar va chatlarsiz (без совещаний и чатов) vaqt oralig‘i ekani ko‘rsatilgan. Javob FALSE.',
        },
        {
          id: 'ru-q3',
          number: 3,
          type: 'tfng',
          prompt: 'Большинство европейских университетов уже полностью запретили смартфоны на лекциях.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'NOT GIVEN',
          skillTag: 'True / False / Not Given',
          explanationUz:
            'Matnda texnologik kompaniyalar haqida gap ketgan, Yevropa universitetlari haqida umuman ma’lumot berilmagan.',
        },
        {
          id: 'ru-q4',
          number: 4,
          type: 'fill',
          prompt:
            'Дополните ОДНИМ СЛОВОМ из абзаца C: Два часа работы без цифрового ______ повышают качество решений.',
          correctAnswer: 'шума',
          acceptedAnswers: ['шума', 'шум'],
          skillTag: 'Лексика и падежи',
          explanationUz:
            'C xatboshida "без цифрового шума" (raqamli shovqinsiz) iborasi berilgan; "без" predlogidan keyin родительный падеж — "шума".',
        },
        {
          id: 'ru-q5',
          number: 5,
          type: 'mcq',
          prompt: 'Грамматика: Выберите правильную форму — «Благодаря внедрению тихих часов усталость команды заметно ______».',
          options: [
            'A. уменьшилась',
            'B. уменьшился',
            'C. уменьшились',
            'D. уменьшилось',
          ],
          correctAnswer: 'A. уменьшилась',
          skillTag: 'Согласование рода (Грамматика)',
          explanationUz:
            '"Усталость" — женский род (ayol jinsi), shuning uchun o‘tgan zamon fe’li "уменьшилась" shaklida moslashadi.',
        },
      ],
    },
    writingTask: {
      id: 'ru-wr-01',
      title: 'ТРКИ Эссе · Цифровой баланс',
      prompt:
        'Должны ли компании и учебные заведения ограничивать рабочие сообщения после окончания рабочего дня? Аргументируйте свою точку зрения (не менее 100 слов).',
      recommendedMinutes: 30,
      minWords: 100,
      sampleStarter:
        'В эпоху постоянной онлайн-связи граница между работой и отдыхом становится всё менее заметной. Я убеждён, что ограничение рабочих сообщений в вечернее время положительно влияет как на здоровье сотрудников, так и на долгосрочную эффективность всей организации.',
    },
  },
  {
    id: 'arabic',
    nameUz: 'Arab tili',
    nativeName: 'العربية (الفصحى)',
    shortCode: 'AR',
    flag: '🇸🇦',
    dir: 'rtl',
    examStandard: 'CEFR B2/C1 · RTL Mode',
    accentGradient: 'from-emerald-500/20 to-teal-500/15',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-200 border-emerald-400/30',
    readingTest: {
      id: 'ar-cdi-01',
      title: 'العمارة المستدامة وحكمة المدن التاريخية',
      subtitle: 'فهم المقروء والقواعد · العربية الفصحى',
      levelLabel: 'C1 Arabic · RTL',
      durationSec: 25 * 60,
      paragraphs: [
        {
          label: 'أ',
          text: 'اعتمد المعماريون في المدن العربية القديمة على حلول طبيعية ذكية لمواجهة حرارة الصيف الشديدة، من أبرزها بناء الأزقة الضيقة والأفنية الداخلية التي تحافظ على الظل وتسمح بتدفق النسيم البارد طوال النهار.',
        },
        {
          label: 'ب',
          text: 'ولم تكن هذه التصاميم مجرد تقليد جمالي، بل كانت هندسة بيئية متكاملة تُقلّل استهلاك الطاقة وتُعزّز الروابط الاجتماعية بين الجيران داخل الأحياء السكنية الهادئة.',
        },
        {
          label: 'ج',
          text: 'اليوم، يعود كثير من المهندسين المعاصرين إلى دراسة تقنية الملقف الهوائي والزجاج العاكس لدمج الحكمة التراثية مع المواد الحديثة الصديقة للبيئة.',
        },
      ],
      questions: [
        {
          id: 'ar-q1',
          number: 1,
          type: 'mcq',
          prompt: 'ما الدور الرئيسي للأفنية الداخلية والأزقة الضيقة في الفقرة (أ)؟',
          options: [
            'أ. زيادة الإضاءة الصناعية في الشوارع ليلاً',
            'ب. الحفاظ على الظل وتدفق الهواء البارد نهاراً',
            'ج. توسيع الطرق المخصصة للمركبات الحديثة',
            'د. تقليل عدد السكان في الأحياء القديمة',
          ],
          correctAnswer: 'ب. الحفاظ على الظل وتدفق الهواء البارد نهاراً',
          skillTag: 'فهم المضمون',
          explanationUz:
            'A (أ) xatboshida tor ko‘chalar va ichki hovlilar soya saqlash hamda kunduzi salqin shabada oqimini ta’minlash uchun qurilgani yozilgan.',
        },
        {
          id: 'ar-q2',
          number: 2,
          type: 'tfng',
          prompt: 'كانت تصاميم المدن القديمة مجرد تقليد شكلي دون فائدة بيئية أو اجتماعية.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          skillTag: 'True / False / Not Given',
          explanationUz:
            'B (ب) xatboshida "ولم تكن هذه التصاميم مجرد تقليد جمالي، بل كانت هندسة بيئية متكاملة" (bu shunchaki chiroy taqlidi emas, balki ekologik muhandislik edi) deyilgan.',
        },
        {
          id: 'ar-q3',
          number: 3,
          type: 'tfng',
          prompt: 'تم تطبيق تقنية الملقف الهوائي في أكثر من مئتي مطار دولي حتى الآن.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'NOT GIVEN',
          skillTag: 'True / False / Not Given',
          explanationUz:
            'J (ج) xatboshida muhandislar "ملقف هوائي" texnologiyasini o‘rganayotgani aytilgan, lekin xalqaro aeroportlar soni haqida gap yo‘q.',
        },
        {
          id: 'ar-q4',
          number: 4,
          type: 'fill',
          prompt:
            'أكمل بكلمة واحدة من الفقرة (ج): يدمج المهندسون اليوم الحكمة التراثية مع المواد الحديثة الصديقة ______.',
          correctAnswer: 'للبيئة',
          acceptedAnswers: ['للبيئة', 'البيئة'],
          skillTag: 'المفردات والسياق',
          explanationUz:
            'Oxirgi xatboshida "المواد الحديثة الصديقة للبيئة" (ekologik toza / atrof-muhitga do‘st zamonaviy materiallar) birikmasi kelgan.',
        },
        {
          id: 'ar-q5',
          number: 5,
          type: 'mcq',
          prompt: 'القواعد: اختر الإعراب الصحيح — «إنَّ العمارةَ المستدامةَ ______ مستقبلَ المدن».',
          options: ['أ. تصنعُ', 'ب. تصنعَ', 'ج. تصنعْ', 'د. صانعٍ'],
          correctAnswer: 'أ. تصنعُ',
          skillTag: 'النحو (المضارع المرفوع)',
          explanationUz:
            'Gapda "تصنعُ" fe’li oldida nasb yoki jazm yuklamasi yo‘qligi uchun fe’l muzori marfu (damma bilan: تصنعُ) holatida bo‘ladi.',
        },
      ],
    },
    writingTask: {
      id: 'ar-wr-01',
      title: 'الكتابة الأكاديمية · التعليم والتكنولوجيا',
      prompt:
        'كيف يمكن للتعليم الرقمي أن يحافظ على جودة اللغة العربية مع مواكبة العلوم الحديثة؟ اكتب فقرة منظمة بلغة فصحى سليمة (من اليمين إلى اليسار).',
      recommendedMinutes: 30,
      minWords: 80,
      sampleStarter:
        'يشهد العالم اليوم تحولاً رقمياً متسارعاً يجعل دمج التقنية في تعليم اللغة العربية ضرورةً ملحة. فمن خلال المنصات التفاعلية والقراءة الموجهة، يستطيع الطلاب تطوير مهارات التعبير الكتابي بفاعلية أكبر.',
    },
  },
  {
    id: 'french',
    nameUz: 'Fransuz tili',
    nativeName: 'Français',
    shortCode: 'FR',
    flag: '🇫🇷',
    dir: 'ltr',
    examStandard: 'DALF C1 / DELF B2',
    accentGradient: 'from-indigo-500/20 to-violet-500/15',
    badgeClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 border-indigo-400/30',
    readingTest: {
      id: 'fr-cdi-01',
      title: 'La ville du quart d’heure et la mobilité douce',
      subtitle: 'DELF/DALF Compréhension écrite · Texte 1',
      levelLabel: 'DELF B2 / DALF C1',
      durationSec: 25 * 60,
      paragraphs: [
        {
          label: 'A',
          text: 'Inspirée par les travaux de chercheurs urbains, la notion de « ville du quart d’heure » propose que chaque habitant puisse accéder à ses besoins essentiels — travail, écoles, commerces et espaces verts — en moins de quinze minutes à pied ou à vélo.',
        },
        {
          label: 'B',
          text: 'L’objectif ne consiste pas à fermer les quartiers sur eux-mêmes, mais à réduire les déplacements subis qui génèrent stress et pollution. En réaménageant les rues scolaires et les places publiques, les municipalités redonnent de l’espace à la vie communautaire.',
        },
        {
          label: 'C',
          text: 'Toutefois, plusieurs économistes rappellent que ce modèle exige une offre équitable de logements abordables, faute de quoi seuls les arrondissements centraux profiteraient de cette qualité de vie.',
        },
      ],
      questions: [
        {
          id: 'fr-q1',
          number: 1,
          type: 'mcq',
          prompt: 'Selon le paragraphe A, quel est le principe de la « ville du quart d’heure » ?',
          options: [
            'A. Limiter la vitesse des trains régionaux à 15 km/h.',
            'B. Accéder aux services essentiels en moins de 15 minutes à pied ou à vélo.',
            'C. Interdire tous les commerces au centre-ville.',
            'D. Construire uniquement des immeubles de quinze étages.',
          ],
          correctAnswer:
            'B. Accéder aux services essentiels en moins de 15 minutes à pied ou à vélo.',
          skillTag: 'Compréhension globale',
          explanationUz:
            'A xatboshida har bir fuqaro asosiy ehtiyojlariga piyoda yoki velosipedda 15 daqiqadan kam vaqtda yetib borishi kerakligi yozilgan.',
        },
        {
          id: 'fr-q2',
          number: 2,
          type: 'tfng',
          prompt: 'Le modèle vise à isoler complètement chaque quartier du reste de la ville.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          skillTag: 'Vrai / Faux / Non donné',
          explanationUz:
            'B xatboshida "L’objectif ne consiste pas à fermer les quartiers sur eux-mêmes" (maqsad mahallalarni yopib qo‘yish emas) deb aniq rad etilgan.',
        },
        {
          id: 'fr-q3',
          number: 3,
          type: 'tfng',
          prompt: 'Paris a réduit ses émissions de CO₂ de 62 % grâce à ce plan en 2025.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'NOT GIVEN',
          skillTag: 'Vrai / Faux / Non donné',
          explanationUz:
            'Matnda Parij yoki 62% ko‘rsatkichi haqida raqamli statistika keltirilmagan.',
        },
        {
          id: 'fr-q4',
          number: 4,
          type: 'fill',
          prompt:
            'Complétez avec UN MOT du paragraphe C : Le succès du modèle demande une offre équitable de ______ abordables.',
          correctAnswer: 'logements',
          acceptedAnswers: ['logements', 'logement'],
          skillTag: 'Lexique en contexte',
          explanationUz:
            'C xatboshida "une offre équitable de logements abordables" (hamyonbop uy-joylar taklifi) iborasi qo‘llangan.',
        },
        {
          id: 'fr-q5',
          number: 5,
          type: 'mcq',
          prompt:
            'Grammaire : « Bien que ce projet ______ ambitieux, son financement reste complexe. »',
          options: ['A. est', 'B. soit', 'C. sera', 'D. était'],
          correctAnswer: 'B. soit',
          skillTag: 'Subjonctif après « Bien que »',
          explanationUz:
            '"Bien que" bog‘lovchisi har doim Subjonctif présent talab qiladi; "être" fe’lining shakli "soit" bo‘ladi.',
        },
      ],
    },
    writingTask: {
      id: 'fr-wr-01',
      title: 'DELF B2 · Essai argumenté',
      prompt:
        'Pensez-vous que les transports en commun gratuits suffisent à convaincre les citoyens d’abandonner leur voiture personnelle en ville ? Rédigez un essai structuré (120 mots minimum).',
      recommendedMinutes: 30,
      minWords: 120,
      sampleStarter:
        'Face aux défis climatiques actuels, de nombreuses métropoles envisagent la gratuité des transports publics. Si cette mesure représente un progrès social indéniable, elle doit néanmoins s’accompagner d’une amélioration de la ponctualité et de la fréquence du réseau.',
    },
  },
  {
    id: 'uzbek',
    nameUz: "O'zbek tili",
    nativeName: "O'zbek tili",
    shortCode: 'UZ',
    flag: '🇺🇿',
    dir: 'ltr',
    examStandard: 'Milliy Sertifikat · C1',
    accentGradient: 'from-cyan-500/20 to-emerald-500/15',
    badgeClass: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-200 border-cyan-400/30',
    readingTest: {
      id: 'uz-cdi-01',
      title: 'Raqamli kutubxonalar va akademik mutolaa madaniyati',
      subtitle: 'Milliy Sertifikat · O‘qish va Grammatika',
      levelLabel: 'C1 Ona tili va Adabiyot',
      durationSec: 25 * 60,
      paragraphs: [
        {
          label: 'A',
          text: 'So‘nggi yillarda elektron ma’lumotlar bazalarining kengayishi talaba va tadqiqotchilarning noyob qo‘lyozmalar hamda xalqaro ilmiy jurnallarga kirish imkoniyatini keskin oshirdi. Avvallari bir necha hafta davomida izlanadigan manbalarni bugun sanoqli soniyalarda topish mumkin.',
        },
        {
          label: 'B',
          text: 'Biroq mutaxassislar qidiruv tezligi tahliliy o‘qish o‘rnini bosa olmasligini ta’kidlaydilar. Matnni shunchaki ko‘zdan kechirish emas, balki uning mantiqiy dalillarini solishtirish va tanqidiy xulosa chiqarish haqiqiy akademik savodxonlik mezoni hisoblanadi.',
        },
        {
          label: 'C',
          text: 'Shuning uchun zamonaviy universitetlarda talabalarga avvalo manbaning ishonchliligini tekshirish, iqtiboslarni to‘g‘ri rasmiylashtirish va o‘qilgan matn yuzasidan qisqa konspekt yozish ko‘nikmalari o‘rgatilmoqda.',
        },
      ],
      questions: [
        {
          id: 'uz-q1',
          number: 1,
          type: 'mcq',
          prompt: 'A xatboshiga ko‘ra elektron bazalar tadqiqotchilarga qanday asosiy qulaylik berdi?',
          options: [
            'A. Barcha ilmiy maqolalarni avtomatik tarjima qilib beradi.',
            'B. Noyob manbalar va jurnallarni sanoqli soniyalarda topish imkonini oshirdi.',
            'C. Universitet imtihonlarini butunlay bekor qildi.',
            'D. Bosma kitoblarni saqlash xarajatini nolga tushirdi.',
          ],
          correctAnswer:
            'B. Noyob manbalar va jurnallarni sanoqli soniyalarda topish imkonini oshirdi.',
          skillTag: 'Matn mazmunini anglash',
          explanationUz:
            'A xatboshida noyob qo‘lyozmalar va ilmiy jurnallarga kirish oshgani hamda manbalarni sanoqli soniyalarda topish mumkinligi yozilgan.',
        },
        {
          id: 'uz-q2',
          number: 2,
          type: 'tfng',
          prompt: 'Qidiruv tezligi yuqori bo‘lsa, matnni tahliliy o‘qishga zarurat qolmaydi.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          skillTag: 'To‘g‘ri / Noto‘g‘ri / Berilmagan',
          explanationUz:
            'B xatboshida "qidiruv tezligi tahliliy o‘qish o‘rnini bosa olmasligi" aniq ta’kidlangan. Javob FALSE.',
        },
        {
          id: 'uz-q3',
          number: 3,
          type: 'tfng',
          prompt: 'O‘zbekistondagi barcha maktablarda 2027-yildan faqat elektron darsliklar qoladi.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'NOT GIVEN',
          skillTag: 'To‘g‘ri / Noto‘g‘ri / Berilmagan',
          explanationUz:
            'Matnda maktab darsliklari haqida bunday qaror yoki ma’lumot berilmagan.',
        },
        {
          id: 'uz-q4',
          number: 4,
          type: 'fill',
          prompt:
            'C xatboshidan BITTA SO‘Z bilan to‘ldiring: Talabalarga avvalo manbaning ______ tekshirish ko‘nikmasi o‘rgatilmoqda.',
          correctAnswer: 'ishonchliligini',
          acceptedAnswers: ['ishonchliligini', 'ishonchliligi'],
          skillTag: 'So‘z boyligi va qo‘shimchalar',
          explanationUz:
            'C xatboshida "manbaning ishonchliligini tekshirish" birikmasi kelgan.',
        },
        {
          id: 'uz-q5',
          number: 5,
          type: 'mcq',
          prompt: 'Imlo va uslubiyat: Qaysi gapda imlo qoidalariga to‘liq rioya qilingan?',
          options: [
            'A. Talabalar maqolani sinchkovlik bilan tahlil qildilar.',
            'B. Talabalar maqolani sinchikovlik bilan taxlil qildilar.',
            'C. Talabalar maqolani sinchkovlik bilan taxlil qildi lar.',
            'D. Talabalar maqolani sinchkovlik blan tahlil qildilar.',
          ],
          correctAnswer: 'A. Talabalar maqolani sinchkovlik bilan tahlil qildilar.',
          skillTag: 'O‘zbek tili imlosi',
          explanationUz:
            '"Sinchkovlik" va "tahlil" so‘zlari aynan A variantda imlo lug‘atiga mos to‘g‘ri yozilgan.',
        },
      ],
    },
    writingTask: {
      id: 'uz-wr-01',
      title: 'Akademik Esse · Sun’iy intellekt va ta’lim',
      prompt:
        'Sun’iy intellekt vositalaridan ta’lim jarayonida foydalanish talabalarning mustaqil fikrlashiga qanday ta’sir ko‘rsatadi? Ijobiy va xavfli jihatlarini tahlil qilib esse yozing.',
      recommendedMinutes: 30,
      minWords: 120,
      sampleStarter:
        'Bugungi raqamli asrda sun’iy intellekt texnologiyalari o‘quv jarayonining ajralmas qismiga aylanib bormoqda. Agar ushbu vositalardan tayyor javob ko‘chirish emas, balki xatolarni tahlil qilish va g‘oyalarni chuqurlashtirish uchun foydalanilsa, ular mustaqil fikrlashni sezilarli darajada rivojlantiradi.',
    },
  },
  {
    id: 'turkish',
    nameUz: 'Turk tili',
    nativeName: 'Türkçe',
    shortCode: 'TR',
    flag: '🇹🇷',
    dir: 'ltr',
    examStandard: 'TÖMER C1 / YDS',
    accentGradient: 'from-amber-500/20 to-orange-500/15',
    badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-200 border-amber-400/30',
    readingTest: {
      id: 'tr-cdi-01',
      title: 'Anadolu’da Su Yönetimi ve İklim Direnci',
      subtitle: 'TÖMER / YDS Okuma ve Dil Bilgisi · Metin 1',
      levelLabel: 'TÖMER B2–C1',
      durationSec: 25 * 60,
      paragraphs: [
        {
          label: 'A',
          text: 'Tarih boyunca kurak dönemlerle karşılaşan Anadolu şehirleri, yağmur suyunu boşa harcamamak için yer altı sarnıçları ve taş kanallar inşa etmiştir. Bu yapılar sadece su depolamakla kalmamış, aynı zamanda yaz aylarında suyun serin ve temiz kalmasını sağlamıştır.',
        },
        {
          label: 'B',
          text: 'Günümüzde iklim değişikliğinin etkisiyle düzensiz yağışların artması, belediyeleri yeniden yağmur hasadı projelerine yönlendirmektedir. Yeni parklarda suyu doğrudan toprağa geçiren geçirgen zeminler tercih edilmektedir.',
        },
        {
          label: 'C',
          text: 'Uzmanlara göre geleneksel su toplama tekniklerinin akıllı sensörlerle birleştirilmesi, tarımsal sulamada su kaybını yüzde otuza kadar azaltabilir.',
        },
      ],
      questions: [
        {
          id: 'tr-q1',
          number: 1,
          type: 'mcq',
          prompt: 'A paragrafına göre yer altı sarnıçlarının ikinci önemli faydası neydi?',
          options: [
            'A. Şehirler arası ulaşımı hızlandırması',
            'B. Yaz aylarında suyun serin ve temiz kalmasını sağlaması',
            'C. Kışın binaları elektrikle ısıtması',
            'D. Deniz suyunu tuza dönüştürmesi',
          ],
          correctAnswer: 'B. Yaz aylarında suyun serin ve temiz kalmasını sağlaması',
          skillTag: 'Okuduğunu Anlama',
          explanationUz:
            'A xatboshida "yaz aylarında suyun serin ve temiz kalmasını sağlamıştır" (yoz oylarida suvning salqin va toza qolishini ta’minlagan) deb yozilgan.',
        },
        {
          id: 'tr-q2',
          number: 2,
          type: 'tfng',
          prompt: 'Yeni yapılan parklarda suyun toprağa geçmesini engelleyen sert beton zeminler tercih ediliyor.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'FALSE',
          skillTag: 'Doğru / Yanlış / Verilmemiş',
          explanationUz:
            'B xatboshida "suyu doğrudan toprağa geçiren geçirgen zeminler" (suvni to‘g‘ridan-to‘g‘ri yerga o‘tkazuvchi qoplamalar) tanlanishi aytilgan. Javob FALSE.',
        },
        {
          id: 'tr-q3',
          number: 3,
          type: 'tfng',
          prompt: 'İstanbul Belediyesi 2027 yılında yer altı sarnıçlarının tamamını müzeye dönüştürecektir.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctAnswer: 'NOT GIVEN',
          skillTag: 'Doğru / Yanlış / Verilmemiş',
          explanationUz:
            'Matnda Istanbul munitsipaliteti yoki sardobalarni muzeyga aylantirish rejasi haqida ma’lumot berilmagan.',
        },
        {
          id: 'tr-q4',
          number: 4,
          type: 'fill',
          prompt:
            'C paragrafından TEK KELİME ile tamamlayınız: Akıllı sensörler tarımsal sulamada su ______ yüzde otuza kadar azaltabilir.',
          correctAnswer: 'kaybını',
          acceptedAnswers: ['kaybını', 'kaybini', 'kayıp'],
          skillTag: 'Kelime ve Ünsüz Yumuşaması',
          explanationUz:
            'C xatboshidagi "su kaybını" (suv yo‘qotilishini) so‘zi tushirib qoldirilgan.',
        },
        {
          id: 'tr-q5',
          number: 5,
          type: 'mcq',
          prompt: 'Dil Bilgisi: «Yağışlar düzensizleşse ______ şehirler suyu verimli kullanmayı öğrenmelidir.»',
          options: ['A. de', 'B. ki', 'C. ile', 'D. için'],
          correctAnswer: 'A. de',
          skillTag: 'Bağlaç «de» (Grammatika)',
          explanationUz:
            'Shart mayli (-se) dan keyin "...sa ham" ma’nosini berish uchun alohida yoziladigan "de" bog‘lovchisi ishlatiladi.',
        },
      ],
    },
    writingTask: {
      id: 'tr-wr-01',
      title: 'TÖMER C1 Kompozisyon · Sürdürülebilir Şehirler',
      prompt:
        'Büyük şehirlerde su ve enerji tasarrufunu artırmak için bireysel alışkanlıklar mı yoksa devlet politikaları mı daha etkilidir? Örneklerle açıklayınız.',
      recommendedMinutes: 30,
      minWords: 110,
      sampleStarter:
        'İklim krizinin derinleştiği günümüzde kaynakların verimli kullanımı her zamankinden daha büyük önem taşımaktadır. Bireysel farkındalık önemli bir başlangıç olsa da kalıcı bir dönüşüm için şehir yönetimlerinin altyapı yatırımları belirleyici rol oynar.',
    },
  },
];

export function getCdiLanguagePack(id: CdiLanguageId): CdiLanguagePack {
  return CDI_LANGUAGE_PACKS.find((item) => item.id === id) ?? CDI_LANGUAGE_PACKS[0];
}

export function normalizeCdiAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"'«»“”`‘’]/g, '')
    .replace(/\s+/g, ' ');
}

export function gradeCdiTest(
  pack: CdiLanguagePack,
  answers: Readonly<Record<string, string>>,
): CdiGradeSummary {
  const results: CdiGradedQuestionResult[] = pack.readingTest.questions.map((q) => {
    const rawUser = (answers[q.id] ?? '').trim();
    let isCorrect = false;
    if (rawUser) {
      if (q.type === 'fill') {
        const normUser = normalizeCdiAnswer(rawUser);
        const accepted = (q.acceptedAnswers ?? [q.correctAnswer]).map(normalizeCdiAnswer);
        isCorrect = accepted.includes(normUser);
      } else {
        isCorrect = normalizeCdiAnswer(rawUser) === normalizeCdiAnswer(q.correctAnswer);
      }
    }
    return {
      questionId: q.id,
      number: q.number,
      type: q.type,
      prompt: q.prompt,
      userAnswer: rawUser,
      correctAnswer: q.correctAnswer,
      isCorrect,
      skillTag: q.skillTag,
      explanationUz: q.explanationUz,
    };
  });

  const totalQuestions = results.length;
  const correctCount = results.filter((r) => r.isCorrect).length;
  const unansweredCount = results.filter((r) => !r.userAnswer).length;
  const wrongCount = totalQuestions - correctCount;
  const scorePercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  let estimatedCefr: CdiGradeSummary['estimatedCefr'] = 'A2';
  let estimatedIeltsBand = '4.5';
  if (scorePercent >= 95) {
    estimatedCefr = 'C2';
    estimatedIeltsBand = '8.5';
  } else if (scorePercent >= 78) {
    estimatedCefr = 'C1';
    estimatedIeltsBand = '7.5';
  } else if (scorePercent >= 58) {
    estimatedCefr = 'B2';
    estimatedIeltsBand = '6.5';
  } else if (scorePercent >= 38) {
    estimatedCefr = 'B1';
    estimatedIeltsBand = '5.5';
  }

  return {
    languageId: pack.id,
    languageNameUz: pack.nameUz,
    totalQuestions,
    correctCount,
    wrongCount,
    unansweredCount,
    scorePercent,
    estimatedCefr,
    estimatedIeltsBand,
    results,
    wrongItems: results.filter((r) => !r.isCorrect),
  };
}

/**
 * Counts space-separated words across Latin/Cyrillic/Arabic scripts
 * and falls back gracefully for CJK ideograph characters (Chinese).
 */
export function countWritingWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  const cjkMatches = trimmed.match(/[\u4E00-\u9FFF]/g);
  const withoutCjk = trimmed.replace(/[\u4E00-\u9FFF]+/g, ' ').trim();
  const spaceWords = withoutCjk
    ? withoutCjk.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length
    : 0;

  return spaceWords + (cjkMatches ? cjkMatches.length : 0);
}

export function formatCdiClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface AnalyzeErrorsPayloadInput {
  languageId: CdiLanguageId;
  languageNameUz: string;
  passageTitle: string;
  passageText: string;
  mistakes: Array<{
    questionId: string;
    number: number;
    prompt: string;
    userAnswer: string;
    correctAnswer: string;
    skillTag: string;
  }>;
}

export interface CheckWritingPayloadInput {
  languageId: CdiLanguageId;
  languageNameUz: string;
  nativeName: string;
  promptTitle: string;
  promptText: string;
  essayText: string;
}

const VALID_LANGUAGE_IDS = new Set<string>(CDI_LANGUAGE_PACKS.map((p) => p.id));

export function isValidCdiLanguageId(val: unknown): val is CdiLanguageId {
  return typeof val === 'string' && VALID_LANGUAGE_IDS.has(val);
}

export function validateAnalyzeErrorsPayload(
  body: unknown,
): { ok: true; data: AnalyzeErrorsPayloadInput } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'So‘rov ma’lumotlari yuborilmadi.' };
  }
  const obj = body as Record<string, unknown>;
  const languageId = isValidCdiLanguageId(obj.languageId) ? obj.languageId : null;
  if (!languageId) {
    return { ok: false, error: 'Til identifikatori noto‘g‘ri.' };
  }
  const pack = getCdiLanguagePack(languageId);
  const passageText =
    typeof obj.passageText === 'string' && obj.passageText.trim()
      ? obj.passageText.trim().slice(0, 6000)
      : pack.readingTest.paragraphs.map((p) => `${p.label}. ${p.text}`).join('\n');
  const passageTitle =
    typeof obj.passageTitle === 'string' && obj.passageTitle.trim()
      ? obj.passageTitle.trim().slice(0, 200)
      : pack.readingTest.title;

  if (!Array.isArray(obj.mistakes) || obj.mistakes.length === 0) {
    return { ok: false, error: 'Tahlil qilish uchun xato javoblar ro‘yxati bo‘sh.' };
  }

  const mistakes = obj.mistakes
    .slice(0, 20)
    .map((raw, idx) => {
      const m = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
      return {
        questionId: typeof m.questionId === 'string' ? m.questionId.slice(0, 60) : `q-${idx + 1}`,
        number: typeof m.number === 'number' ? m.number : idx + 1,
        prompt: typeof m.prompt === 'string' ? m.prompt.trim().slice(0, 600) : '',
        userAnswer:
          typeof m.userAnswer === 'string' && m.userAnswer.trim()
            ? m.userAnswer.trim().slice(0, 400)
            : '(Javob belgilanmagan)',
        correctAnswer:
          typeof m.correctAnswer === 'string' ? m.correctAnswer.trim().slice(0, 400) : '',
        skillTag: typeof m.skillTag === 'string' ? m.skillTag.trim().slice(0, 120) : 'Reading & Grammar',
      };
    })
    .filter((m) => m.prompt && m.correctAnswer);

  if (mistakes.length === 0) {
    return { ok: false, error: 'Xato savollar tafsiloti to‘liq emas.' };
  }

  return {
    ok: true,
    data: {
      languageId,
      languageNameUz: pack.nameUz,
      passageTitle,
      passageText,
      mistakes,
    },
  };
}

export function validateCheckWritingPayload(
  body: unknown,
): { ok: true; data: CheckWritingPayloadInput } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Writing matni yuborilmadi.' };
  }
  const obj = body as Record<string, unknown>;
  const languageId = isValidCdiLanguageId(obj.languageId) ? obj.languageId : null;
  if (!languageId) {
    return { ok: false, error: 'Til identifikatori noto‘g‘ri.' };
  }
  const pack = getCdiLanguagePack(languageId);
  const essayText = typeof obj.essayText === 'string' ? obj.essayText.trim() : '';
  if (essayText.length < 20) {
    return {
      ok: false,
      error: 'Tekshiruv uchun kamida 20 ta belgidan iborat matn yoki insho kiriting.',
    };
  }
  if (essayText.length > 10000) {
    return {
      ok: false,
      error: 'Matn juda uzun (maksimum 10 000 belgi).',
    };
  }

  return {
    ok: true,
    data: {
      languageId,
      languageNameUz: pack.nameUz,
      nativeName: pack.nativeName,
      promptTitle:
        typeof obj.promptTitle === 'string' && obj.promptTitle.trim()
          ? obj.promptTitle.trim().slice(0, 200)
          : pack.writingTask.title,
      promptText:
        typeof obj.promptText === 'string' && obj.promptText.trim()
          ? obj.promptText.trim().slice(0, 1200)
          : pack.writingTask.prompt,
      essayText,
    },
  };
}

export function buildCdiAnalyzeErrorsPrompt(input: AnalyzeErrorsPayloadInput): string {
  const mistakesText = input.mistakes
    .map(
      (m) =>
        `Savol #${m.number} (${m.questionId}) [${m.skillTag}]\nSavol matni: ${m.prompt}\nFoydalanuvchi javobi: ${m.userAnswer}\nTo'g'ri javob: ${m.correctAnswer}`,
    )
    .join('\n\n');

  return `Til: ${input.languageNameUz}
Matn sarlavhasi: ${input.passageTitle}

O'qish matni konteksti:
${input.passageText}

Quyidagi xato qilingan yoki bo'sh qoldirilgan savollarni tahlil qil:
${mistakesText}

Talablar:
- Barcha tushuntirishlarni aniq, rag'batlantiruvchi va professional O'ZBEK tilida yoz.
- Har bir savol bo'yicha: nega xato bo'lganini (whyWrongUz), uning ortidagi aniq grammatika yoki lug'at qoidasini (ruleUz), va keyingi safar xatoni takrorlamaslik uchun amaliy maslahatni (tipUz) qaytar.`;
}

export function buildCdiCheckWritingPrompt(input: CheckWritingPayloadInput): string {
  return `Maqsadli til: ${input.languageNameUz} (${input.nativeName})
Topshiriq: ${input.promptTitle}
Topshiriq sharti: ${input.promptText}

Talabaning yozgan matni / inshosi:
"""
${input.essayText}
"""

Vazifa:
1. CEFR darajasi (A1–C2) va IELTS Band ekvivalentini (1.0–9.0) aniq bahola.
2. Barcha izohlarni O'ZBEK tilida yoz: umumiy iliq va konstruktiv tahlil (overallFeedbackUz).
3. Aniq xatolarni toifalarga (Grammar, Spelling, Vocabulary, Coherence) ajratib, original xato parcha, to'g'ri shakli va o'zbekcha sababini ko'rsat.
4. Matnni ${input.languageNameUz} (${input.nativeName}) tilida tabiiy, akademik va mukammallashtirilgan shaklda qayta yoz (correctedVersion) hamda qilingan asosiy yaxshilanishlarni (improvements) sanab ber.`;
}
