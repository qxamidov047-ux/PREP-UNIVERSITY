import { resolveTextDirection, type StudyLanguageCode } from './communityExperienceEngine';
import { isSafeHttpsUrl } from './upgradeEngine';

export type NewsSourcePreset = 'NYT' | 'BBC' | 'Euronews' | 'Custom';
export type NewsPublishMode = 'auto' | 'review';
export type NewsStatus = 'published' | 'pending';
export type NewsCategory = 'World' | 'Education' | 'Technology' | 'Culture' | 'Exams';

export interface NewsSourceFeedConfig {
  id: string;
  sourceName: NewsSourcePreset;
  label: string;
  feedUrl: string;
  defaultLanguage: StudyLanguageCode;
  enabled: boolean;
}

export interface NewsArticleItem {
  id: string;
  title: string;
  summary: string;
  bodyParagraphs: readonly string[];
  sourceName: NewsSourcePreset | string;
  sourceUrl: string;
  languageCode: StudyLanguageCode;
  category: NewsCategory;
  publishedAt: string;
  status: NewsStatus;
  editorNote?: string;
  bookmarked?: boolean;
  readByMe?: boolean;
  xpReward: number;
}

export const NEWS_ITEMS_STORAGE_KEY = 'ios27_news_items_v1';
export const NEWS_SOURCES_STORAGE_KEY = 'ios27_news_sources_v1';
export const NEWS_PUBLISH_MODE_STORAGE_KEY = 'ios27_news_publish_mode_v1';

export const INITIAL_NEWS_SOURCES: readonly NewsSourceFeedConfig[] = [
  {
    id: 'src-nyt',
    sourceName: 'NYT',
    label: 'The New York Times — Education & Tech RSS',
    feedUrl: 'https://rss.nytimes.com/services/xml/rss/nyt/Education.xml',
    defaultLanguage: 'EN',
    enabled: true,
  },
  {
    id: 'src-bbc',
    sourceName: 'BBC',
    label: 'BBC News — World & Future Desk',
    feedUrl: 'https://feeds.bbci.co.uk/news/education/rss.xml',
    defaultLanguage: 'EN',
    enabled: true,
  },
  {
    id: 'src-euronews',
    sourceName: 'Euronews',
    label: 'Euronews — Europe & Culture Feed',
    feedUrl: 'https://www.euronews.com/rss?level=theme&name=next',
    defaultLanguage: 'FR',
    enabled: true,
  },
];

export const INITIAL_NEWS_ITEMS: readonly NewsArticleItem[] = [
  {
    id: 'news-nyt-1',
    title: 'Universities Expand Computer-Delivered Language Benchmarks for 2027 Admissions',
    summary:
      'Top international faculties report faster adaptive diagnostics and fairer speaking verification under updated CDI testing protocols.',
    bodyParagraphs: [
      'Admissions boards across North America and Europe confirmed new equivalency guidance recognizing verified Computer-Delivered IELTS and hybrid CEFR portfolios.',
      'Students preparing across structured reading, timed synthesis, and speaking fluency labs reduced retake cycles by nearly one-third in pilot cohorts.',
    ],
    sourceName: 'NYT',
    sourceUrl: 'https://www.nytimes.com/section/education',
    languageCode: 'EN',
    category: 'Exams',
    publishedAt: '2026-12-11 09:30',
    status: 'published',
    bookmarked: true,
    xpReward: 25,
  },
  {
    id: 'news-bbc-1',
    title: 'How Bilingual Note-Taking Accelerates Academic Retention in STEM',
    summary:
      'BBC Future Education tracks university freshmen using active recall and dual-language glossaries across Asia and Europe.',
    bodyParagraphs: [
      'Researchers observed students studying complex engineering terms while mapping short native-language cues alongside English academic abstracts.',
      'Spaced recall sessions lasting 20 minutes per day outperformed passive re-reading during midterm assessments.',
    ],
    sourceName: 'BBC',
    sourceUrl: 'https://www.bbc.com/news/education',
    languageCode: 'EN',
    category: 'Education',
    publishedAt: '2026-12-10 18:15',
    status: 'published',
    xpReward: 20,
  },
  {
    id: 'news-euronews-fr',
    title: 'Erasmus+ 2027 : Nouvelles bourses numériques pour les chercheurs multilingues',
    summary:
      'La Commission européenne ouvre des parcours hybrides favorisant la maîtrise du français, de l’anglais et de l’allemand.',
    bodyParagraphs: [
      'Les nouveaux crédits de mobilité récompensent les candidats ayant validé des certifications DELF/DALF et des projets collaboratifs.',
      'Les universités partenaires proposent des ateliers préparatoires en ligne avant le départ sur campus.',
    ],
    sourceName: 'Euronews',
    sourceUrl: 'https://www.euronews.com/next',
    languageCode: 'FR',
    category: 'World',
    publishedAt: '2026-12-10 14:00',
    status: 'published',
    xpReward: 20,
  },
  {
    id: 'news-bbc-sa',
    title: 'مبادرات جامعية جديدة لتعزيز تعليم اللغة العربية الرقمية والترجمة الأكاديمية',
    summary:
      'إطلاق منصات تفاعلية متخصصة لدعم مهارات القراءة السريعة والتحليل اللغوي في الاختبارات الدولية.',
    bodyParagraphs: [
      'تركز المناهج الحديثة على الجمع بين القواعد التطبيقية ومهارات الاستماع الفوري لمساعدة الطلبة في المسارات الأكاديمية.',
      'كما توفر المكتبات الرقمية مصادر مفتوحة للتدريب اليومي وبناء المفردات العلمية.',
    ],
    sourceName: 'BBC',
    sourceUrl: 'https://www.bbc.com/arabic',
    languageCode: 'SA',
    category: 'Culture',
    publishedAt: '2026-12-09 16:40',
    status: 'published',
    xpReward: 25,
  },
  {
    id: 'news-euronews-tr',
    title: 'İstanbul Tasarım ve EdTech Zirvesi 2027 Programı Açıklandı',
    summary:
      'Genç yazılımcılar ve dil eğitmenleri için yapay zekâ destekli öğrenme araçları vitrine çıkıyor.',
    bodyParagraphs: [
      'Zirve kapsamında üniversite kulüpleri ve uluslararası mentorlar ortak atölyeler düzenleyecek.',
      'Katılımcılar açık kaynak eğitim projelerini sergileme fırsatı bulacak.',
    ],
    sourceName: 'Euronews',
    sourceUrl: 'https://tr.euronews.com',
    languageCode: 'TR',
    category: 'Technology',
    publishedAt: '2026-12-08 11:20',
    status: 'published',
    xpReward: 20,
  },
  {
    id: 'news-uz-1',
    title: 'O‘zbekistonda Raqamli Kutubxonalar va Milliy Sertifikat Tayyorlov Markazlari Kengaymoqda',
    summary:
      'Yangi o‘quv platformalari 7 ta xorijiy til va CDI standartlari bo‘yicha ochiq mashqlarni taqdim etdi.',
    bodyParagraphs: [
      'Talabalar va abituriyentlar uchun o‘qish tezligini oshiruvchi interaktiv maqola va kitob kutubxonalari joriy qilinmoqda.',
      'Har bir o‘qilgan material uchun tajriba ballari (XP) tizimi motivatsiyani saqlashga yordam beradi.',
    ],
    sourceName: 'Custom',
    sourceUrl: 'https://kun.uz',
    languageCode: 'UZ',
    category: 'Education',
    publishedAt: '2026-12-11 08:00',
    status: 'published',
    xpReward: 20,
  },
  {
    id: 'news-zh-1',
    title: 'HSK 考试数字化改革与智能阅读训练趋势',
    summary:
      '国际中文教育机构推出分级阅读与听力同步训练方案，助力考生高效备考。',
    bodyParagraphs: [
      '新版机考系统注重真实语境下的阅读理解与词汇搭配能力。',
      '通过每日精读新闻与短篇分析，学习者能够稳步提升阅读速度。',
    ],
    sourceName: 'NYT',
    sourceUrl: 'https://cn.nytimes.com',
    languageCode: 'ZH',
    category: 'Exams',
    publishedAt: '2026-12-07 19:00',
    status: 'published',
    xpReward: 25,
  },
  {
    id: 'news-ru-pending',
    title: 'Новые стандарты академического письма для международных грантов 2027',
    summary:
      'Обзор ключевых требований к мотивационным эссе и исследовательским заявкам в европейских вузах.',
    bodyParagraphs: [
      'Эксперты советуют структурировать аргументацию вокруг конкретных измеримых достижений и реальных проектов.',
    ],
    sourceName: 'BBC',
    sourceUrl: 'https://www.bbc.com/russian',
    languageCode: 'RU',
    category: 'Education',
    publishedAt: '2026-12-11 10:15',
    status: 'pending',
    editorNote: 'Review queue: tekshiruvdan so‘ng chop etishga tayyor.',
    xpReward: 20,
  },
];

export function ingestIncomingNewsItem(
  draft: {
    title: string;
    summary: string;
    bodyText?: string;
    sourceName: NewsSourcePreset | string;
    sourceUrl?: string;
    languageCode: StudyLanguageCode;
    category: NewsCategory;
    editorNote?: string;
  },
  publishMode: NewsPublishMode,
): NewsArticleItem {
  const cleanUrl =
    draft.sourceUrl && isSafeHttpsUrl(draft.sourceUrl.trim())
      ? draft.sourceUrl.trim()
      : 'https://www.bbc.com/news';
  const paragraphs = (draft.bodyText ?? '')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    id: `news-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: draft.title.trim(),
    summary: draft.summary.trim(),
    bodyParagraphs: paragraphs.length > 0 ? paragraphs : [draft.summary.trim()],
    sourceName: draft.sourceName || 'Custom',
    sourceUrl: cleanUrl,
    languageCode: draft.languageCode,
    category: draft.category,
    publishedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    status: publishMode === 'auto' ? 'published' : 'pending',
    editorNote: draft.editorNote?.trim() || undefined,
    xpReward: 20,
  };
}

export function parseFeedPayloadJson(
  rawJson: string,
  fallbackSource: NewsSourcePreset | string,
  defaultLanguage: StudyLanguageCode,
  publishMode: NewsPublishMode,
): { items: NewsArticleItem[]; error?: string } {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    const list: unknown[] = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { items?: unknown[] }).items)
        ? ((parsed as { items: unknown[] }).items)
        : [parsed];

    const validLangs = new Set<string>(['EN', 'ZH', 'RU', 'SA', 'FR', 'UZ', 'TR']);
    const validCats = new Set<string>(['World', 'Education', 'Technology', 'Culture', 'Exams']);
    const result: NewsArticleItem[] = [];

    for (const raw of list) {
      if (!raw || typeof raw !== 'object') continue;
      const obj = raw as Record<string, unknown>;
      const title = typeof obj.title === 'string' ? obj.title.trim() : '';
      if (title.length < 4) continue;
      const summary =
        typeof obj.summary === 'string' && obj.summary.trim()
          ? obj.summary.trim()
          : typeof obj.description === 'string' && obj.description.trim()
            ? obj.description.trim()
            : title;
      const rawLang = typeof obj.languageCode === 'string' ? obj.languageCode.toUpperCase() : defaultLanguage;
      const languageCode = (validLangs.has(rawLang) ? rawLang : defaultLanguage) as StudyLanguageCode;
      const rawCat = typeof obj.category === 'string' ? obj.category : 'World';
      const category = (validCats.has(rawCat) ? rawCat : 'World') as NewsCategory;
      const sourceUrl =
        typeof obj.sourceUrl === 'string'
          ? obj.sourceUrl
          : typeof obj.link === 'string'
            ? obj.link
            : 'https://www.nytimes.com';

      result.push(
        ingestIncomingNewsItem(
          {
            title,
            summary,
            bodyText: typeof obj.content === 'string' ? obj.content : summary,
            sourceName: typeof obj.sourceName === 'string' ? obj.sourceName : fallbackSource,
            sourceUrl,
            languageCode,
            category,
          },
          publishMode,
        ),
      );
    }

    if (result.length === 0) {
      return { items: [], error: 'Feed JSON ichida yaroqli yangilik topilmadi.' };
    }
    return { items: result };
  } catch {
    return { items: [], error: 'Feed JSON formatini tekshiring.' };
  }
}

export function filterNewsItems(
  items: readonly NewsArticleItem[],
  options: {
    status: NewsStatus;
    query: string;
    source: 'ALL' | string;
    language: 'ALL' | StudyLanguageCode;
    bookmarkedOnly: boolean;
  },
): NewsArticleItem[] {
  const q = options.query.trim().toLowerCase();
  return items.filter((item) => {
    if (item.status !== options.status) return false;
    if (options.source !== 'ALL' && item.sourceName !== options.source) return false;
    if (options.language !== 'ALL' && item.languageCode !== options.language) return false;
    if (options.bookmarkedOnly && !item.bookmarked) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.sourceName.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });
}

export function resolveNewsDirection(item: Pick<NewsArticleItem, 'languageCode' | 'title'>): 'ltr' | 'rtl' {
  return resolveTextDirection(item.languageCode, item.title);
}
