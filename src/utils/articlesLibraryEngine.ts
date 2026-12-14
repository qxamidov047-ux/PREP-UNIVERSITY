import type { StudyLanguageCode } from './communityExperienceEngine';

export type ArticleDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'CDI / Exam Prep';
export type ArticleCategory = 'CDI Guide' | 'Grammar' | 'Vocabulary' | 'Exam Tips';
export type ArticleStatusFilter = 'all' | 'bookmarked' | 'completed';

export interface ArticleQuizQuestion {
  id: string;
  question: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
}

export interface ArticleVocabItem {
  id: string;
  term: string;
  translation: string;
  example: string;
  languageCode: StudyLanguageCode;
}

export interface LibraryArticleItem {
  id: string;
  title: string;
  summary: string;
  languageCode: StudyLanguageCode;
  difficulty: ArticleDifficulty;
  category: ArticleCategory;
  pageCount: number;
  readMinutes: number;
  authorName: string;
  publishedAt: string;
  takeaways: readonly string[];
  bodyParagraphs: readonly string[];
  pdfUrl?: string;
  pdfDataUrl?: string;
  pdfFileName?: string;
  pdfSizeLabel?: string;
  viewsCount: number;
  downloadsCount: number;
  helpfulCount: number;
  helpfulByMe?: boolean;
  bookmarked?: boolean;
  completed?: boolean;
  quizPassed?: boolean;
  xpReward: number;
  vocab: readonly ArticleVocabItem[];
  quiz: readonly ArticleQuizQuestion[];
}

export interface SavedVocabFlashcard {
  id: string;
  articleId: string;
  articleTitle: string;
  term: string;
  translation: string;
  example: string;
  languageCode: StudyLanguageCode;
  mastered: boolean;
  savedAt: string;
}

export const ARTICLES_LIBRARY_STORAGE_KEY = 'ios27_articles_library_v1';
export const ARTICLES_SAVED_VOCAB_STORAGE_KEY = 'ios27_articles_vocab_v1';

export const MAX_LOCAL_PDF_BYTES = 1_500_000;

export const INITIAL_LIBRARY_ARTICLES: LibraryArticleItem[] = [
  {
    id: 'art-en-cdi-reading',
    title: 'IELTS & CDI Academic Reading: Skimming, Scanning & Trap Avoidance',
    summary:
      'Computer-Delivered IELTS va CEFR reading bo‘limlarida True/False/Not Given savollarini xatosiz yechish bo‘yicha bosqichma-bosqich qo‘llanma.',
    languageCode: 'EN',
    difficulty: 'CDI / Exam Prep',
    category: 'CDI Guide',
    pageCount: 16,
    readMinutes: 6,
    authorName: 'Azizbek Karimov',
    publishedAt: '2026-12-08',
    takeaways: [
      'Savol kalit so‘zlarini matndagi sinonimlar bilan bog‘lang (paraphrase radar).',
      'FALSE va NOT GIVEN orasidagi farq: qarama-qarshi fakt vs matnda umuman yo‘q ma’lumot.',
      'Har bir passage uchun qat’iy 18–20 daqiqa limit qo‘ying.',
    ],
    bodyParagraphs: [
      'Kompyuter asosidagi CDI imtihonida ekranning chap qismida matn, o‘ng qismida savollar joylashadi. Matnni boshidan oxirigacha so‘zma-so‘z tarjima qilish o‘rniga dastlab har bir xatboshining birinchi va oxirgi jumlasini o‘qib chiqing.',
      'True/False/Not Given savollarida "always", "never", "only" kabi qat’iy modifikatorlarga e’tibor bering. Ko‘pincha aynan shu so‘zlar to‘g‘ri jumlani FALSE ga aylantiradi.',
      'Matnda uchragan muhim iboralarni o‘zingizning lug‘at kartochkalaringizga saqlab borish orqali akademik so‘z boyligingizni 3 hafta ichida sezilarli kuchaytirasiz.',
    ],
    pdfUrl: '/assets/aistudio/19778_Speaking_A1_A2_f96fd81a.pdf',
    pdfFileName: 'Speaking_A1_A2_Guide.pdf',
    pdfSizeLabel: '611 KB',
    viewsCount: 184,
    downloadsCount: 67,
    helpfulCount: 42,
    bookmarked: true,
    completed: false,
    xpReward: 40,
    vocab: [
      {
        id: 'v-en-1',
        term: 'Mitigate',
        translation: 'Yumshatmoq, zararini kamaytirmoq',
        example: 'Green roofs mitigate urban heat during summer.',
        languageCode: 'EN',
      },
      {
        id: 'v-en-2',
        term: 'Longitudinal study',
        translation: 'Uzoq muddatli ilmiy kuzatuv',
        example: 'Longitudinal studies track changes over years.',
        languageCode: 'EN',
      },
    ],
    quiz: [
      {
        id: 'q-en-1',
        question: 'Qachon javob NOT GIVEN deb belgilanadi?',
        options: [
          'Matndagi ma’lumot savolga to‘g‘ridan-to‘g‘ri zid bo‘lsa',
          'Matnda savol haqida tasdiqlovchi ham, inkor qiluvchi ham fakt bo‘lmasa',
          'Savolda raqamlar uchrasa',
        ],
        correctIndex: 1,
        explanation: 'Matnda umuman zikr qilinmagan yoki tasdiqlab bo‘lmaydigan da’vo NOT GIVEN bo‘ladi.',
      },
      {
        id: 'q-en-2',
        question: 'CDI Reading da har bir passage uchun tavsiya etilgan vaqt qancha?',
        options: ['10 daqiqa', '18–20 daqiqa', '35 daqiqa'],
        correctIndex: 1,
        explanation: '3 ta passage uchun 60 daqiqani 18–20 daqiqadan taqsimlash eng muvozanatli usul.',
      },
    ],
  },
  {
    id: 'art-zh-hsk4',
    title: 'HSK 4: Xitoy tili murakkab bog‘lovchilari va iyeroglif strategiyasi',
    summary:
      '不仅...而且..., 虽然...但是... kabi HSK 4 darajasidagi eng muhim konstruksiyalar va kontekstdan ma’no topish usullari.',
    languageCode: 'ZH',
    difficulty: 'Intermediate',
    category: 'Grammar',
    pageCount: 10,
    readMinutes: 5,
    authorName: 'Malika Rakhimova',
    publishedAt: '2026-12-06',
    takeaways: [
      'Juft bog‘lovchilarni (不仅...而且...) yagona blok sifatida yodlang.',
      'Yangi iyerogliflarni radikal (kalit qism) orqali eslab qolish samaradorlikni oshiradi.',
      'Matn o‘qishda gap egasi va kesimini birinchi bo‘lib ajrating.',
    ],
    bodyParagraphs: [
      'Xitoy tilida gap tarkibini tez anglash uchun bog‘lovchi juftliklarni (关联词) bilish hal qiluvchi ahamiyatga ega. Masalan, 虽然 (garchi) kelgan joyda odatda 但是 (lekin) ergashib keladi.',
      'HSK 4 imtihonining o‘qish qismida bo‘sh joyni to‘ldirish uchun fe’l va sifatlarning odatiy birikmalariga (搭配) e’tibor bering.',
    ],
    viewsCount: 112,
    downloadsCount: 39,
    helpfulCount: 28,
    xpReward: 35,
    vocab: [
      {
        id: 'v-zh-1',
        term: '不仅...而且...',
        translation: 'Nafaqat..., balki...',
        example: '学习不仅需要努力，而且需要方法。',
        languageCode: 'ZH',
      },
      {
        id: 'v-zh-2',
        term: '习惯 (xíguàn)',
        translation: 'Odat / odatlanmoq',
        example: '每天复习是一个好习惯。',
        languageCode: 'ZH',
      },
    ],
    quiz: [
      {
        id: 'q-zh-1',
        question: '“不仅...而且...” konstruksiyasi qanday ma’noni anglatadi?',
        options: ['Garchi... lekin...', 'Nafaqat..., balki...', 'Agar... unda...'],
        correctIndex: 1,
        explanation: '不仅...而且... ikkinchi fikrni kuchaytirib qo‘shishda ishlatiladi.',
      },
    ],
  },
  {
    id: 'art-sa-arabic-rtl',
    title: 'قواعد القراءة السريعة وفهم النصوص العربية المعاصرة',
    summary:
      'دليل عملي لفهم المقالات الأكاديمية باللغة العربية الفصحى، مع مفردات أساسية وتدريبات تفاعلية.',
    languageCode: 'SA',
    difficulty: 'Advanced',
    category: 'CDI Guide',
    pageCount: 12,
    readMinutes: 7,
    authorName: 'عمر الفاروق',
    publishedAt: '2026-12-05',
    takeaways: [
      'تحديد الفكرة الرئيسية في الجملة الافتتاحية لكل فقرة.',
      'التمييز بين الجذر الثلاثي للكلمات المشتقة لفهم المعنى دون قاموس.',
      'استخدام أدوات الربط المنطقية مثل (علاوة على ذلك، في المقابل).',
    ],
    bodyParagraphs: [
      'تعتمد قراءة النصوص العربية الفصحى بسرعة ودقة على فهم البنية الصرفية للكلمة والجذر اللغوي. عندما يتعرف الطالب على الجذر، يستطيع تخمين معنى الكلمات الجديدة بسهولة.',
      'في الاختبارات الحديثة، تركز الأسئلة على استنتاج هدف الكاتب والعلاقات السببية بين الفقرات، لذلك من المهم الانتباه إلى الروابط النصية.',
    ],
    viewsCount: 98,
    downloadsCount: 34,
    helpfulCount: 31,
    xpReward: 45,
    vocab: [
      {
        id: 'v-sa-1',
        term: 'الاستنتاج',
        translation: 'Xulosa chiqarish (Inference)',
        example: 'يعتمد السؤال على الاستنتاج المنطقي.',
        languageCode: 'SA',
      },
      {
        id: 'v-sa-2',
        term: 'البنية الصرفية',
        translation: 'Morfologik tuzilish',
        example: 'فهم البنية الصرفية يسهل القراءة.',
        languageCode: 'SA',
      },
    ],
    quiz: [
      {
        id: 'q-sa-1',
        question: 'ما الذي يساعد على تخمين معنى الكلمات العربية الجديدة بسرعة؟',
        options: ['حفظ الأرقام فقط', 'التعرف على الجذر اللغوي للكلمة', 'تجاهل أدوات الربط'],
        correctIndex: 1,
        explanation: 'معرفة الجذر الثلاثي للكلمة يفتح الباب لفهم عشرات المشتقات.',
      },
    ],
  },
  {
    id: 'art-ru-torfl',
    title: 'ТРКИ B2: Причастные обороты и структура академического эссе',
    summary:
      'Rus tilida ilmiy matnlarni tahlil qilish, sifatdosh oborotlari hamda argumentativ insho yozish qoidalari.',
    languageCode: 'RU',
    difficulty: 'Intermediate',
    category: 'Grammar',
    pageCount: 14,
    readMinutes: 6,
    authorName: 'Alina Sultonova',
    publishedAt: '2026-12-04',
    takeaways: [
      'В академическом стиле важно разделять тезис, аргумент и вывод.',
      'Проверяйте согласование причастий в роде, числе и падеже.',
      'Используйте вводные конструкции: «во-первых», «таким образом».',
    ],
    bodyParagraphs: [
      'При подготовке к сертификационному экзамену ТРКИ-2 (B2) особое внимание уделяется точности грамматических связей. Причастные и деепричастные обороты делают речь более компактной и выразительной.',
      'Чтобы избежать ошибок, всегда определяйте главное слово оборота и задавайте от него падежный вопрос.',
    ],
    viewsCount: 91,
    downloadsCount: 28,
    helpfulCount: 19,
    xpReward: 35,
    vocab: [
      {
        id: 'v-ru-1',
        term: 'Обоснование',
        translation: 'Asoslash / Dalillash',
        example: 'Приведите чёткое обоснование своего мнения.',
        languageCode: 'RU',
      },
    ],
    quiz: [
      {
        id: 'q-ru-1',
        question: 'С чем согласуется причастие в русском языке?',
        options: ['С глаголом', 'С определяемым существительным в роде, числе и падеже', 'Только с наречием'],
        correctIndex: 1,
        explanation: 'Причастие всегда согласуется с определяемым существительным.',
      },
    ],
  },
  {
    id: 'art-fr-delf',
    title: 'DELF B2 : Maîtriser les connecteurs logiques à l’écrit',
    summary:
      'Fransuz tilida rasmiy xat va esse yozishda fikrlarni mantiqiy bog‘lovchi eng sara iboralar to‘plami.',
    languageCode: 'FR',
    difficulty: 'Intermediate',
    category: 'Exam Tips',
    pageCount: 9,
    readMinutes: 4,
    authorName: 'Laylo Rustamova',
    publishedAt: '2026-12-03',
    takeaways: [
      'Utilisez « En revanche » et « Néanmoins » pour nuancer votre argumentation.',
      'Structurez chaque paragraphe : Idée directrice + Exemple concret.',
      'Relisez toujours les accords du participe passé.',
    ],
    bodyParagraphs: [
      'À l’examen du DELF B2, la cohérence et la cohésion représentent une part majeure de la note finale. Remplacer « mais » par « toutefois » ou « cependant » élève immédiatement le registre linguistique.',
      'Planifiez votre production écrite en 5 minutes avant de rédiger afin de garder un fil conducteur clair.',
    ],
    viewsCount: 77,
    downloadsCount: 23,
    helpfulCount: 17,
    xpReward: 30,
    vocab: [
      {
        id: 'v-fr-1',
        term: 'Néanmoins',
        translation: 'Shunga qaramay / Biroq',
        example: 'Ce projet est ambitieux ; néanmoins, il reste réalisable.',
        languageCode: 'FR',
      },
    ],
    quiz: [
      {
        id: 'q-fr-1',
        question: 'Quel connecteur exprime une opposition nuancée ?',
        options: ['Par conséquent', 'Néanmoins', 'De plus'],
        correctIndex: 1,
        explanation: '« Néanmoins » signifie « cependant / shunga qaramay ».',
      },
    ],
  },
  {
    id: 'art-uz-milliy',
    title: 'O‘zbek tili Milliy Sertifikat: Badiiy va ilmiy matn tahlili',
    summary:
      'Milliy sertifikat imtihonida matn sarlavhasini topish, uslubiy vositalar va imlo tuzoqlarini yengish bo‘yicha qo‘llanma.',
    languageCode: 'UZ',
    difficulty: 'CDI / Exam Prep',
    category: 'Exam Tips',
    pageCount: 14,
    readMinutes: 5,
    authorName: 'Sardorbek Alimov',
    publishedAt: '2026-12-02',
    takeaways: [
      'Asosiy g‘oyani aniqlashda kirish va xulosa qismini taqqoslang.',
      'Ko‘chma ma’noli so‘zlar va metaforalarni kontekstda tekshiring.',
      'Imlo testlarida qo‘shma so‘zlar va tutuq belgisi qoidalariga diqqat qiling.',
    ],
    bodyParagraphs: [
      'Milliy sertifikat imtihonida matn bilan ishlash qismi nafaqat grammatika, balki mantiqiy tafakkurni ham tekshiradi. Savolga javob berishda matndagi yashirin ishoralarni fakt bilan aralashtirib yubormaslik muhim.',
      'Ilmiy-ommabop matnlarda atamalar aniq ma’noda, badiiy matnlarda esa obrazli va hissiy bo‘yoqdor shaklda qo‘llanadi.',
    ],
    pdfUrl: '/assets/aistudio/13309_Ikki_Turkiston_g_ururi._Alixonto_ra_Sog_uniy_f275c970.pdf',
    pdfFileName: 'Ikki_Turkiston_gururi.pdf',
    pdfSizeLabel: '188 KB',
    viewsCount: 165,
    downloadsCount: 74,
    helpfulCount: 49,
    bookmarked: true,
    xpReward: 40,
    vocab: [
      {
        id: 'v-uz-1',
        term: 'Uslubiy bo‘yoqdorlik',
        translation: 'So‘zning hissiy-ekspressiv ma’no ottenkasi',
        example: 'Badiiy uslubda uslubiy bo‘yoqdor so‘zlar keng qo‘llanadi.',
        languageCode: 'UZ',
      },
    ],
    quiz: [
      {
        id: 'q-uz-1',
        question: 'Qaysi uslubda so‘zlar ko‘proq ko‘chma va obrazli ma’noda ishlatiladi?',
        options: ['Rasmiy-idoraviy uslub', 'Badiiy uslub', 'Ilmiy uslub'],
        correctIndex: 1,
        explanation: 'Obrazlilik va ko‘chma ma’no badiiy uslubning asosiy belgisidir.',
      },
    ],
  },
  {
    id: 'art-tr-tomer',
    title: 'TÖMER C1: Türkçe Bağlaçlar ve Akademik Okuma Teknikleri',
    summary:
      'Turk tilida "Bununla birlikte", "Dolayısıyla" kabi bog‘lovchilar va C1 darajasidagi matn savollarini tez yechish.',
    languageCode: 'TR',
    difficulty: 'Beginner',
    category: 'Vocabulary',
    pageCount: 11,
    readMinutes: 4,
    authorName: 'Dilnoza Ergasheva',
    publishedAt: '2026-12-01',
    takeaways: [
      '“Dolayısıyla” va “Bu nedenle” sabab-natija aloqasini bildiradi.',
      'Fe’l qo‘shimchalarini ildizdan ajratib o‘qish o‘qish tezligini oshiradi.',
      'Har kun 5 ta yangi iborani misol gapi bilan saqlang.',
    ],
    bodyParagraphs: [
      'Türkçe sondan eklemeli bir dil olduğu için uzun kelimeleri kök ve eklerine ayırarak okumak okuma hızını ciddi şekilde artırır.',
      'Akademik makalelerde “Bununla birlikte” (shu bilan birga) gibi ifadeler genellikle yazarın ek bir bakış açısı veya istisna sunduğunu gösterir.',
    ],
    viewsCount: 84,
    downloadsCount: 29,
    helpfulCount: 22,
    xpReward: 30,
    vocab: [
      {
        id: 'v-tr-1',
        term: 'Dolayısıyla',
        translation: 'Shu sababli / Binobarin',
        example: 'Düzenli çalıştı, dolayısıyla yüksek puan aldı.',
        languageCode: 'TR',
      },
    ],
    quiz: [
      {
        id: 'q-tr-1',
        question: '“Dolayısıyla” bog‘lovchisi qanday munosabatni bildiradi?',
        options: ['Zidlik', 'Sabab-natija', 'Vaqt'],
        correctIndex: 1,
        explanation: 'Dolayısıyla — “shu sababli / natijada” degan ma’noni beradi.',
      },
    ],
  },
];

export function filterLibraryArticles(
  articles: readonly LibraryArticleItem[],
  opts: {
    query: string;
    language: 'all' | StudyLanguageCode;
    status: ArticleStatusFilter;
    difficulty: 'all' | ArticleDifficulty;
  },
): LibraryArticleItem[] {
  const q = opts.query.trim().toLowerCase();
  return articles.filter((art) => {
    if (opts.language !== 'all' && art.languageCode !== opts.language) return false;
    if (opts.status === 'bookmarked' && !art.bookmarked) return false;
    if (opts.status === 'completed' && !art.completed) return false;
    if (opts.difficulty !== 'all' && art.difficulty !== opts.difficulty) return false;
    if (q) {
      const hay = `${art.title} ${art.summary} ${art.authorName} ${art.category} ${art.takeaways.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getRelatedArticles(
  articles: readonly LibraryArticleItem[],
  currentId: string,
  languageCode: StudyLanguageCode,
): LibraryArticleItem[] {
  const others = articles.filter((a) => a.id !== currentId);
  return others
    .sort((a, b) => {
      const aSame = a.languageCode === languageCode ? 1 : 0;
      const bSame = b.languageCode === languageCode ? 1 : 0;
      if (aSame !== bSame) return bSame - aSame;
      return b.helpfulCount - a.helpfulCount;
    })
    .slice(0, 3);
}

export function gradeArticleQuiz(
  quiz: readonly ArticleQuizQuestion[],
  selectedAnswers: Record<string, number>,
): { total: number; correct: number; passed: boolean } {
  if (!quiz.length) return { total: 0, correct: 0, passed: true };
  let correct = 0;
  for (const q of quiz) {
    if (selectedAnswers[q.id] === q.correctIndex) correct += 1;
  }
  return {
    total: quiz.length,
    correct,
    passed: correct >= Math.ceil(quiz.length * 0.6),
  };
}

export function buildPrintableArticleHtml(article: LibraryArticleItem): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  const dir = article.languageCode === 'SA' ? 'rtl' : 'ltr';
  return `<!doctype html>
<html lang="${article.languageCode.toLowerCase()}" dir="${dir}">
<head>
<meta charset="utf-8" />
<title>${esc(article.title)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; margin: 40px auto; max-width: 760px; color: #0f172a; line-height: 1.65; }
  .meta { font-size: 12px; color: #475569; margin-bottom: 10px; }
  h1 { font-size: 26px; margin: 0 0 12px; }
  .summary { font-size: 15px; color: #334155; padding: 14px; background: #f1f5f9; border-radius: 12px; }
  h2 { font-size: 16px; margin-top: 24px; }
  ul { padding-inline-start: 20px; }
  p { margin: 12px 0; }
</style>
</head>
<body>
  <div class="meta">${esc(article.languageCode)} · ${esc(article.category)} · ${esc(article.difficulty)} · ${esc(article.authorName)} · ${esc(article.publishedAt)}</div>
  <h1>${esc(article.title)}</h1>
  <div class="summary">${esc(article.summary)}</div>
  ${
    article.takeaways.length
      ? `<h2>Key Takeaways</h2><ul>${article.takeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
      : ''
  }
  ${article.bodyParagraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
</body>
</html>`;
}

export function validatePdfUploadSize(bytes: number): { ok: boolean; error?: string } {
  if (bytes > MAX_LOCAL_PDF_BYTES) {
    return {
      ok: false,
      error: `PDF fayl hajmi 1.5 MB dan katta (${Math.round(bytes / 1024)} KB). Brauzer xotirasi uchun 1.5 MB gacha PDF yuklang yoki tashqi PDF URL kiriting.`,
    };
  }
  return { ok: true };
}
