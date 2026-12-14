import { INITIAL_BOOKS, type BookCategory, type BookShelfItem } from './booksLibrary';
import {
  STUDY_LANGUAGE_TRACKS,
  resolveTextDirection,
  type StudyLanguageCode,
} from './communityExperienceEngine';

export const BOOK_TYPES_25 = [
  'CDI / IELTS Prep',
  'CEFR Guides',
  'HSK Series',
  'Grammar',
  'Vocabulary & Phrasebooks',
  'Reading Comprehension',
  'Writing & Essays',
  'Listening & Pronunciation',
  'National Certificate',
  'University Entrance',
  'Literature & Fiction',
  'Science & Tech',
  'History & Culture',
  'Business & Case Studies',
  'Psychology & Mindset',
  'Translation Guides',
  'Spelling & Style',
  'Beginner / Foundations',
  'Mock Exam Collections',
  'Quick Study Notes',
  'Academic Readers',
  'Exam Strategies',
  'Dictionaries & Reference',
  'Speaking & Dialogue',
  'Specialized Tracks',
] as const;

export type BookType25 = (typeof BOOK_TYPES_25)[number];
export type BookReadingStatusFilter = 'all' | 'saved' | 'reading' | 'completed' | 'pdf';
export type BookSortOrder = 'featured' | 'title' | 'pages' | 'progress';
export type BookCefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'CDI';

export interface BookUserProgressState {
  readPages?: number;
  saved?: boolean;
  completed?: boolean;
  xpAwarded?: boolean;
}

export interface CatalogBookItem extends BookShelfItem {
  languageCode: StudyLanguageCode;
  bookType: BookType25;
  level: BookCefrLevel;
  year: number;
  saved: boolean;
  completed: boolean;
  sampleChapter: string;
  highlights: readonly string[];
  xpReward: number;
  isGeneratedCatalog?: boolean;
  isCustom?: boolean;
}

export const BOOKS_USER_STATE_STORAGE_KEY = 'ios27_books_user_state_v1';
export const BOOKS_CUSTOM_STORAGE_KEY = 'ios27_books_custom_v1';

const CATEGORY_TO_BOOK_TYPE: Record<BookCategory, BookType25> = {
  spiritual: 'History & Culture',
  literature: 'Literature & Fiction',
  study: 'CDI / IELTS Prep',
  strategy: 'Psychology & Mindset',
  design: 'Science & Tech',
};

const INITIAL_BOOK_META_BY_ID: Record<
  string,
  { languageCode: StudyLanguageCode; bookType: BookType25; level: BookCefrLevel; year: number }
> = {
  'pdf-qurondan-farzand-duo': {
    languageCode: 'SA',
    bookType: 'History & Culture',
    level: 'C1',
    year: 2024,
  },
  'pdf-bu-ummatning-qizi': {
    languageCode: 'UZ',
    bookType: 'Psychology & Mindset',
    level: 'B2',
    year: 2024,
  },
  'pdf-hokimyatning-48-qonuni': {
    languageCode: 'UZ',
    bookType: 'Business & Case Studies',
    level: 'C1',
    year: 2025,
  },
  'pdf-ikki-turkiston-gururi': {
    languageCode: 'UZ',
    bookType: 'Literature & Fiction',
    level: 'C1',
    year: 2024,
  },
  'pdf-speaking-a1-a2': {
    languageCode: 'EN',
    bookType: 'Speaking & Dialogue',
    level: 'A2',
    year: 2025,
  },
  'pdf-birinchi-muhabbatim': {
    languageCode: 'UZ',
    bookType: 'Literature & Fiction',
    level: 'B1',
    year: 2023,
  },
  'pdf-nikoh-va-oila': {
    languageCode: 'UZ',
    bookType: 'History & Culture',
    level: 'B2',
    year: 2024,
  },
  'pdf-men-ham-namoz-oqiyman': {
    languageCode: 'UZ',
    bookType: 'Beginner / Foundations',
    level: 'A1',
    year: 2024,
  },
  'pdf-imomning-maneken-qizi': {
    languageCode: 'TR',
    bookType: 'Literature & Fiction',
    level: 'B2',
    year: 2024,
  },
  b1: { languageCode: 'EN', bookType: 'Science & Tech', level: 'C1', year: 2023 },
  b2: { languageCode: 'EN', bookType: 'Psychology & Mindset', level: 'B2', year: 2024 },
  b3: { languageCode: 'EN', bookType: 'University Entrance', level: 'C2', year: 2025 },
};

const LANGUAGE_TITLE_TEMPLATES: Record<
  StudyLanguageCode,
  {
    prefix: readonly string[];
    authorPool: readonly string[];
    chapterIntro: string;
  }
> = {
  EN: {
    prefix: ['Cambridge Mastery', 'Academic Companion', 'CDI Studio Edition', 'Oxford Method', 'Global Track'],
    authorPool: ['Dr. Eleanor Vance', 'Prof. Marcus Sterling', 'Azizbek Karimov', 'Claire Beaumont', 'David Hale'],
    chapterIntro: 'Structured academic breakdown with timed CDI drills, annotated passages, and answer rationales.',
  },
  ZH: {
    prefix: ['汉语精读 (Hanyu Jingdu)', 'HSK 实战指南', '中文思维手册', '丝路汉语库', '现代汉语表达'],
    authorPool: ['Prof. Lin Wei (林伟)', 'Chen Minghao (陈明浩)', 'Zhang Yue (张悦)', 'Wang Lei (王磊)'],
    chapterIntro: 'Character stroke patterns, tone-pair listening drills, and high-frequency HSK reading passages.',
  },
  RU: {
    prefix: ['Академический курс', 'Практикум ТРКИ', 'Сборник эссе', 'Мастерство речи', 'Интенсивный трек'],
    authorPool: ['Д. А. Соколов', 'Е. В. Морозова', 'А. Н. Волков', 'М. И. Кузнецова'],
    chapterIntro: 'Системный разбор грамматических конструкций, лексические модели и тренировочные тесты.',
  },
  SA: {
    prefix: ['الموسوعة اللغوية', 'دليل الإتقان الأكاديمي', 'البيان والفصاحة', 'مسار الشهادة الدولية', 'قراءات مختارة'],
    authorPool: ['د. أحمد المنصور', 'أ. سارة الهاشمي', 'د. طارق الشريف', 'أ. ليلى القحطاني'],
    chapterIntro: 'نص تعليمي متكامل باللغة العربية الفصحى مع تدريبات الفهم والمفردات الأساسية للاختبارات.',
  },
  FR: {
    prefix: ['Méthode DELF/DALF', 'Atelier Académique', 'Cahier Pratique', 'Horizons Francophones', 'Référence C1'],
    authorPool: ['Camille Laurent', 'Julien Moreau', 'Sophie Delacroix', 'Antoine Mercier'],
    chapterIntro: 'Approche progressive pour maîtriser la compréhension écrite, les connecteurs logiques et l’expression.',
  },
  UZ: {
    prefix: ['Milliy Sertifikat Yo‘riqnomasi', 'Akademik Qo‘llanma', 'Ilmiy Tahlil To‘plami', 'Zamonaviy Metodika', 'O‘zbek Adabiyoti'],
    authorPool: ['Azizbek Karimov', 'Dilnoza Rahimova', 'Sardorbek Tursunov', 'Malika Azizova'],
    chapterIntro: 'Bosqichma-bosqich tushuntirishlar, amaliy mashqlar va test strategiyalari jamlangan qo‘llanma.',
  },
  TR: {
    prefix: ['TÖMER Akademi Serisi', 'Türkçe İleri Düzey', 'Sınav Stratejileri', 'Edebiyat Seçkisi', 'Dil ve Kültür'],
    authorPool: ['Prof. Kerem Yılmaz', 'Elif Demirci', 'Burak Kaya', 'Zeynep Arslan'],
    chapterIntro: 'Kapsamlı konu anlatımı, örnek çözümlemeler ve sınav odaklı pratik alıştırmalar içerir.',
  },
};

const LEVELS: readonly BookCefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'CDI'];

let cachedBaseCatalog: readonly CatalogBookItem[] | null = null;

export function getGeneratedCatalogBooks(): readonly CatalogBookItem[] {
  if (cachedBaseCatalog) return cachedBaseCatalog;

  const list: CatalogBookItem[] = [];
  const totalBookTypes = BOOK_TYPES_25.length; // 25
  const totalLanguages = STUDY_LANGUAGE_TRACKS.length; // 7
  const editionsPerPair = 17; // 7 * 25 * 17 = 2,975 + 25 bonus = 3,000 generated books!

  let seq = 1;
  for (let lIdx = 0; lIdx < totalLanguages; lIdx++) {
    const lang = STUDY_LANGUAGE_TRACKS[lIdx];
    const tpl = LANGUAGE_TITLE_TEMPLATES[lang.code];
    for (let tIdx = 0; tIdx < totalBookTypes; tIdx++) {
      const bookType = BOOK_TYPES_25[tIdx];
      for (let ed = 1; ed <= editionsPerPair; ed++) {
        const prefix = tpl.prefix[(seq + ed) % tpl.prefix.length];
        const author = tpl.authorPool[(seq + tIdx) % tpl.authorPool.length];
        const level = LEVELS[(seq + lIdx + tIdx) % LEVELS.length];
        const year = 2021 + ((seq + ed) % 6);
        const totalPages = 90 + ((seq * 17 + ed * 29) % 410);
        const id = `cat-${lang.code.toLowerCase()}-${tIdx + 1}-${ed}`;
        const title =
          lang.code === 'SA'
            ? `${prefix}: ${bookType} — المستوى ${level} (#${ed})`
            : `${prefix}: ${bookType} · ${level} Vol.${ed}`;

        list.push({
          id,
          title,
          author,
          readPages: 0,
          totalPages,
          languageCode: lang.code,
          bookType,
          level,
          year,
          saved: false,
          completed: false,
          description: `${lang.nativeName} · ${bookType} (${level}). ${tpl.chapterIntro}`,
          sampleChapter: `${title}\n\n${tpl.chapterIntro}\n\n1-bo‘lim / Module 1: ${bookType} asosiy tamoyillari va tezkor eslab qolish texnikasi (${totalPages} sahifa).`,
          highlights: [
            `${level} darajadagi amaliy mashqlar`,
            `${bookType} bo‘yicha saralangan misollar`,
            `${lang.examStandard} standartiga mos`,
          ],
          xpReward: 25 + (totalPages > 260 ? 15 : 0),
          isGeneratedCatalog: true,
        });
        seq += 1;
      }
    }
  }

  // Add 25 capstone flagship editions so generated count is exactly 3,000 (+ 12 INITIAL_BOOKS = 3,012+)
  for (let i = 0; i < 25; i++) {
    const lang = STUDY_LANGUAGE_TRACKS[i % totalLanguages];
    const bookType = BOOK_TYPES_25[i];
    const tpl = LANGUAGE_TITLE_TEMPLATES[lang.code];
    const level: BookCefrLevel = i % 2 === 0 ? 'CDI' : 'C1';
    const totalPages = 220 + i * 8;
    const title =
      lang.code === 'SA'
        ? `الإصدار الشامل: ${bookType} (${lang.code})`
        : `Complete Studio Omnibus: ${bookType} (${lang.code})`;

    list.push({
      id: `cat-flagship-${i + 1}`,
      title,
      author: tpl.authorPool[i % tpl.authorPool.length],
      readPages: 0,
      totalPages,
      languageCode: lang.code,
      bookType,
      level,
      year: 2026,
      saved: i < 2,
      completed: false,
      description: `Capstone compendium for ${bookType} in ${lang.fullLabelUz}.`,
      sampleChapter: `${title}\n\n${tpl.chapterIntro}`,
      highlights: [
        `${bookType} to‘liq tizimli qo‘llanma`,
        `${lang.examStandard} tayyorgarlik moduli`,
        `Qisqa konspekt va mashqlar`,
      ],
      xpReward: 40,
      isGeneratedCatalog: true,
    });
  }

  cachedBaseCatalog = list;
  return cachedBaseCatalog;
}

export function buildFullBooksCatalog(options: {
  baseShelfBooks?: readonly BookShelfItem[];
  customBooks?: readonly CatalogBookItem[];
  userStateMap?: Readonly<Record<string, BookUserProgressState>>;
}): CatalogBookItem[] {
  const baseShelf = options.baseShelfBooks ?? INITIAL_BOOKS;
  const custom = options.customBooks ?? [];
  const stateMap = options.userStateMap ?? {};

  const applyProgress = (book: CatalogBookItem): CatalogBookItem => {
    const override = stateMap[book.id];
    const rawRead = override?.readPages ?? book.readPages;
    const readPages = Math.max(0, Math.min(book.totalPages, rawRead));
    const completed = override?.completed ?? (book.completed || readPages >= book.totalPages);
    const saved = override?.saved ?? book.saved;
    return {
      ...book,
      readPages: completed ? Math.max(readPages, book.totalPages) : readPages,
      saved,
      completed,
    };
  };

  const featuredBase: CatalogBookItem[] = baseShelf.map((b) => {
    const meta = INITIAL_BOOK_META_BY_ID[b.id] ?? {
      languageCode: 'UZ' as StudyLanguageCode,
      bookType: (b.category ? CATEGORY_TO_BOOK_TYPE[b.category] : 'Academic Readers') as BookType25,
      level: 'B2' as BookCefrLevel,
      year: 2025,
    };
    return applyProgress({
      ...b,
      languageCode: meta.languageCode,
      bookType: meta.bookType,
      level: meta.level,
      year: meta.year,
      saved: Boolean(b.pdfUrl) && b.id === 'pdf-speaking-a1-a2',
      completed: b.readPages >= b.totalPages,
      sampleChapter:
        b.description ??
        `${b.title} — ${b.author} (${b.totalPages} sahifa). PDF yoki o‘quv rejimida ko‘rish mumkin.`,
      highlights: [
        b.pdfUrl ? 'Haqiqiy PDF fayl biriktirilgan' : 'O‘quv shelf kitobi',
        `${meta.bookType} yo‘nalishi`,
        `${b.totalPages} sahifa`,
      ],
      xpReward: b.pdfUrl ? 40 : 30,
    });
  });

  const normalizedCustom = custom.map((c) => applyProgress({ ...c, isCustom: true }));
  const generated = getGeneratedCatalogBooks().map(applyProgress);

  return [...normalizedCustom, ...featuredBase, ...generated];
}

export function filterAndSortCatalogBooks(options: {
  books: readonly CatalogBookItem[];
  query: string;
  language: 'ALL' | StudyLanguageCode;
  bookType: 'ALL' | BookType25;
  status: BookReadingStatusFilter;
  sortBy: BookSortOrder;
}): CatalogBookItem[] {
  const q = options.query.trim().toLowerCase();

  const filtered = options.books.filter((book) => {
    if (options.language !== 'ALL' && book.languageCode !== options.language) return false;
    if (options.bookType !== 'ALL' && book.bookType !== options.bookType) return false;
    if (options.status === 'saved' && !book.saved) return false;
    if (options.status === 'completed' && !book.completed) return false;
    if (options.status === 'reading' && (book.readPages <= 0 || book.completed)) return false;
    if (options.status === 'pdf' && !book.pdfUrl) return false;

    if (!q) return true;
    return (
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q) ||
      book.bookType.toLowerCase().includes(q) ||
      book.level.toLowerCase().includes(q) ||
      (book.description?.toLowerCase().includes(q) ?? false)
    );
  });

  if (options.sortBy === 'featured') {
    return [...filtered].sort((a, b) => {
      const score = (x: CatalogBookItem) =>
        (x.isCustom ? 40 : 0) + (x.pdfUrl ? 20 : 0) + (x.saved ? 5 : 0);
      return score(b) - score(a);
    });
  }
  if (options.sortBy === 'title') {
    return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
  }
  if (options.sortBy === 'pages') {
    return [...filtered].sort((a, b) => b.totalPages - a.totalPages);
  }
  return [...filtered].sort((a, b) => {
    const pctA = a.readPages / Math.max(1, a.totalPages);
    const pctB = b.readPages / Math.max(1, b.totalPages);
    return pctB - pctA;
  });
}

export function paginateCatalogBooks<T>(
  items: readonly T[],
  visibleCount: number,
): { visibleItems: T[]; hasMore: boolean; remainingCount: number } {
  const safeCount = Math.max(1, visibleCount);
  const visibleItems = items.slice(0, safeCount);
  return {
    visibleItems,
    hasMore: items.length > safeCount,
    remainingCount: Math.max(0, items.length - safeCount),
  };
}

export function parseImportedBooksJson(rawJson: string): {
  imported: CatalogBookItem[];
  error?: string;
} {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    const validLangs = new Set<StudyLanguageCode>(STUDY_LANGUAGE_TRACKS.map((l) => l.code));
    const validTypes = new Set<string>(BOOK_TYPES_25);

    const imported: CatalogBookItem[] = [];
    for (let i = 0; i < arr.length; i++) {
      const raw = arr[i];
      if (!raw || typeof raw !== 'object') continue;
      const obj = raw as Record<string, unknown>;
      const title = typeof obj.title === 'string' ? obj.title.trim() : '';
      const author = typeof obj.author === 'string' ? obj.author.trim() : '';
      if (title.length < 2) continue;

      const rawLang = typeof obj.languageCode === 'string' ? obj.languageCode.toUpperCase() : 'EN';
      const languageCode: StudyLanguageCode = validLangs.has(rawLang as StudyLanguageCode)
        ? (rawLang as StudyLanguageCode)
        : 'EN';

      const rawType = typeof obj.bookType === 'string' ? obj.bookType.trim() : '';
      const bookType: BookType25 = validTypes.has(rawType)
        ? (rawType as BookType25)
        : 'Specialized Tracks';

      const totalPages =
        typeof obj.totalPages === 'number' && Number.isFinite(obj.totalPages)
          ? Math.max(5, Math.min(2500, Math.round(obj.totalPages)))
          : 120;

      const description =
        typeof obj.description === 'string' && obj.description.trim()
          ? obj.description.trim()
          : `${title} — ${bookType} (${languageCode}).`;

      imported.push({
        id: `custom-book-${Date.now()}-${i}`,
        title,
        author: author || 'Independent Author',
        readPages: 0,
        totalPages,
        languageCode,
        bookType,
        level: 'B2',
        year: new Date().getFullYear(),
        saved: true,
        completed: false,
        description,
        sampleChapter:
          typeof obj.sampleChapter === 'string' && obj.sampleChapter.trim()
            ? obj.sampleChapter.trim()
            : description,
        highlights: [`${bookType}`, `${languageCode} Track`, `${totalPages} pages`],
        xpReward: 35,
        isCustom: true,
      });
    }

    if (imported.length === 0) {
      return {
        imported: [],
        error: 'JSON ichida kamida bitta to‘g‘ri "title" maydonli kitob topilmadi.',
      };
    }
    return { imported };
  } catch {
    return { imported: [], error: 'JSON formati noto‘g‘ri.' };
  }
}

export function buildBookNoteDownloadText(book: CatalogBookItem): string {
  const dir = resolveTextDirection(book.languageCode, book.title);
  return [
    `${book.title}`,
    `Author: ${book.author}`,
    `Language: ${book.languageCode} (${dir.toUpperCase()}) · Category: ${book.bookType} · Level: ${book.level}`,
    `Progress: ${book.readPages}/${book.totalPages} pages (${book.completed ? 'Completed' : 'In Progress'})`,
    '',
    'Summary:',
    book.description ?? '',
    '',
    'Sample Chapter / Study Extract:',
    book.sampleChapter,
    '',
    'Key Highlights:',
    ...book.highlights.map((h) => `- ${h}`),
  ].join('\n');
}
