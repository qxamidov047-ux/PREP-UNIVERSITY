import {
  resolveTextDirection,
  type StudyLanguageCode,
} from './communityExperienceEngine';
import type { ResourceItem, ResourceCategory, StudySubject } from './learningHubEngine';

export type ResourcePlusType =
  | 'Cheat Sheet'
  | 'Study Template'
  | 'Vocabulary List'
  | 'Exam Guide'
  | 'Audio / Media Link'
  | 'External Tool / Reference';

export const RESOURCE_PLUS_TYPES: readonly ResourcePlusType[] = [
  'Cheat Sheet',
  'Study Template',
  'Vocabulary List',
  'Exam Guide',
  'Audio / Media Link',
  'External Tool / Reference',
];

export interface ExtendedResourceItem extends ResourceItem {
  languageCode?: StudyLanguageCode;
  resourceType?: ResourcePlusType;
  tags?: string[];
  xpBonus?: number;
  previewContent?: string;
}

export const USED_RESOURCES_STORAGE_KEY = 'ios27_resources_used_xp_v1';

export const MULTI_LANG_SEED_RESOURCES: readonly ExtendedResourceItem[] = [
  {
    id: 'res-plus-en-sheet',
    title: 'IELTS Writing Task 2 Band 8 Structure Cheat Sheet',
    category: 'Docs',
    resourceType: 'Cheat Sheet',
    languageCode: 'EN',
    note: 'Thesis, topic sentence, concession paragraph, and linking formulas.',
    url: 'https://ieltsliz.com/ielts-writing-task-2',
    isFree: true,
    addedAt: '2026-12-11',
    subjectTag: 'IELTS',
    tags: ['ielts', 'writing', 'band-8'],
    xpBonus: 25,
    previewContent:
      '1. Introduction (2 sentences): Paraphrase prompt + clear thesis.\n2. Body 1 (Main claim): Topic sentence → Explanation → Concrete example → Mini-link.\n3. Body 2 (Concession/Alternative): Acknowledge opposite view + counter-evidence.\n4. Conclusion: Restate thesis in fresh academic register.',
  },
  {
    id: 'res-plus-sa-vocab',
    title: 'قائمة المفردات الأكاديمية الأساسية للاختبارات (RTL)',
    category: 'Books',
    resourceType: 'Vocabulary List',
    languageCode: 'SA',
    note: 'أهم المصطلحات الأكاديمية العربية مع أمثلة تطبيقية مختصرة.',
    url: 'https://www.almaany.com',
    isFree: true,
    addedAt: '2026-12-10',
    subjectTag: 'General',
    tags: ['arabic', 'rtl', 'vocabulary'],
    xpBonus: 25,
    previewContent:
      '• التحليل النقدي — Critical analysis\n• المنهجية العلمية — Scientific methodology\n• الاستدامة البيئية — Environmental sustainability\n• التكامل المعرفي — Knowledge integration',
  },
  {
    id: 'res-plus-zh-template',
    title: 'HSK 4–5 写作万能模板 (Writing Template + Pinyin)',
    category: 'Practice',
    resourceType: 'Study Template',
    languageCode: 'ZH',
    note: '结构化段落模板与高频连接词清单 (jiégòuhuà duànluò múbǎn)。',
    url: 'https://www.chinesetest.cn',
    isFree: true,
    addedAt: '2026-12-09',
    subjectTag: 'General',
    tags: ['hsk', 'chinese', 'template'],
    xpBonus: 25,
    previewContent:
      '随着…的发展 (Suízhe… de fāzhǎn) — With the development of…\n一方面…另一方面… (Yì fāngmiàn… lìng yì fāngmiàn…) — On one hand… on the other…\n总而言之 (Zǒng ér yán zhī) — In conclusion…',
  },
  {
    id: 'res-plus-ru-guide',
    title: 'ТРКИ B2: Полный гид по письменной части',
    category: 'Docs',
    resourceType: 'Exam Guide',
    languageCode: 'RU',
    note: 'Критерии оценивания, клише и план проверки эссе перед сдачей.',
    url: 'https://pushkininstitute.ru',
    isFree: true,
    addedAt: '2026-12-08',
    subjectTag: 'General',
    tags: ['torfl', 'russian', 'guide'],
    xpBonus: 20,
    previewContent:
      '1. Чёткое введение (актуальность проблемы).\n2. Аргумент 1 + статистический или культурный пример.\n3. Контраргумент + опровержение.\n4. Логичный вывод с использованием «таким образом», «следовательно».',
  },
  {
    id: 'res-plus-fr-audio',
    title: 'RFI Savoirs — DELF B2 Audio & Transcript Archive',
    category: 'Video',
    resourceType: 'Audio / Media Link',
    languageCode: 'FR',
    note: 'Authentic French news audio clips with interactive comprehension sheets.',
    url: 'https://savoirs.rfi.fr',
    isFree: true,
    addedAt: '2026-12-07',
    subjectTag: 'General',
    tags: ['french', 'delf', 'listening'],
    xpBonus: 20,
    previewContent:
      'Listen once for gist, note 5 key connectors (« cependant », « en revanche », « par conséquent »), then replay with transcript visible.',
  },
  {
    id: 'res-plus-uz-sheet',
    title: 'Milliy Sertifikat va Ona tili — Tezkor Qoidalar Varaqasi',
    category: 'Docs',
    resourceType: 'Cheat Sheet',
    languageCode: 'UZ',
    note: 'Tinish belgilari, so‘z turkumlari va insho baholash mezonlari.',
    url: 'https://uzbmb.uz',
    isFree: true,
    addedAt: '2026-12-06',
    subjectTag: 'General',
    tags: ['uzbek', 'grammar', 'certificate'],
    xpBonus: 20,
    previewContent:
      '• Ko‘chirma gap: Muallif gapi: «Ko‘chirma gap».\n• Ajratilgan bo‘laklar vergul yoki tire bilan ajratiladi.\n• Rasmiy inshoda aniq dalil va mantiqiy xulosa shart.',
  },
  {
    id: 'res-plus-tr-tool',
    title: 'TDK Sözlük & TÖMER Academic Reference Tool',
    category: 'Design',
    resourceType: 'External Tool / Reference',
    languageCode: 'TR',
    note: 'Official Turkish dictionary, spelling rules, and academic idioms.',
    url: 'https://sozluk.gov.tr',
    isFree: true,
    addedAt: '2026-12-05',
    subjectTag: 'General',
    tags: ['turkish', 'tomer', 'dictionary'],
    xpBonus: 15,
    previewContent:
      'Use TDK Sözlük to confirm suffix harmony (-de/-da, -e/-a) and academic synonyms before submitting TÖMER essays.',
  },
];

export function mapCategoryToResourcePlusType(cat: ResourceCategory): ResourcePlusType {
  switch (cat) {
    case 'Video':
      return 'Audio / Media Link';
    case 'Practice':
      return 'Study Template';
    case 'Books':
      return 'Vocabulary List';
    case 'Design':
      return 'External Tool / Reference';
    default:
      return 'Exam Guide';
  }
}

export function normalizeResourceRecord(item: ResourceItem): ExtendedResourceItem {
  const ext = item as ExtendedResourceItem;
  return {
    ...item,
    languageCode: ext.languageCode ?? 'EN',
    resourceType: ext.resourceType ?? mapCategoryToResourcePlusType(item.category),
    tags: ext.tags ?? [item.subjectTag.toLowerCase(), item.category.toLowerCase()],
    xpBonus: ext.xpBonus ?? 15,
  };
}

export function mergeWithMultiLangResources(
  base: readonly ResourceItem[],
): ExtendedResourceItem[] {
  const existingIds = new Set(base.map((b) => b.id));
  const merged = [
    ...MULTI_LANG_SEED_RESOURCES.filter((r) => !existingIds.has(r.id)),
    ...base.map(normalizeResourceRecord),
  ];
  return merged;
}

export function filterPlusResources(
  items: readonly ExtendedResourceItem[],
  opts: {
    language: 'ALL' | StudyLanguageCode;
    resourceType: 'ALL' | ResourcePlusType;
    query: string;
    onlySaved: boolean;
    savedIds: readonly string[];
  },
): ExtendedResourceItem[] {
  const q = opts.query.trim().toLowerCase();
  return [...items]
    .filter((item) => {
      const lang = item.languageCode ?? 'EN';
      const rType = item.resourceType ?? mapCategoryToResourcePlusType(item.category);
      if (opts.language !== 'ALL' && lang !== opts.language) return false;
      if (opts.resourceType !== 'ALL' && rType !== opts.resourceType) return false;
      if (opts.onlySaved && !opts.savedIds.includes(item.id)) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.note.toLowerCase().includes(q) &&
        !item.subjectTag.toLowerCase().includes(q) &&
        !(item.tags ?? []).some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export function resolveResourceDirection(item: Pick<ExtendedResourceItem, 'languageCode' | 'title'>): 'ltr' | 'rtl' {
  if (item.languageCode === 'SA') return 'rtl';
  return resolveTextDirection(item.languageCode, item.title);
}

export function buildResourceDownloadText(item: ExtendedResourceItem): string {
  return [
    item.title,
    `Type: ${item.resourceType ?? mapCategoryToResourcePlusType(item.category)}`,
    `Language: ${item.languageCode ?? 'EN'} | Track: ${item.subjectTag}`,
    `URL: ${item.url}`,
    `Tags: ${(item.tags ?? []).join(', ')}`,
    '',
    item.note,
    '',
    item.previewContent ?? '',
  ].join('\n');
}

export function mapResourcePlusTypeToCategory(type: ResourcePlusType): ResourceCategory {
  switch (type) {
    case 'Audio / Media Link':
      return 'Video';
    case 'Study Template':
      return 'Practice';
    case 'Vocabulary List':
      return 'Books';
    case 'External Tool / Reference':
      return 'Design';
    default:
      return 'Docs';
  }
}

export function inferSubjectFromLanguage(lang: StudyLanguageCode): StudySubject {
  return lang === 'EN' ? 'IELTS' : 'General';
}
