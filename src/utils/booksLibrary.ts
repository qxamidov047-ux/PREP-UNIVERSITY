import type { LocalizedText } from './i18n';

export type BookCategory = 'spiritual' | 'literature' | 'study' | 'strategy' | 'design';
export type BookFilterId = 'all' | 'pdf' | BookCategory;

export interface BookShelfItem {
  id: string;
  title: string;
  author: string;
  readPages: number;
  totalPages: number;
  pdfUrl?: string;
  category?: BookCategory;
  fileSizeLabel?: string;
  description?: string;
}

export const BOOK_CATEGORY_LABELS: Record<BookFilterId, LocalizedText> = {
  all: { uz: 'Hammasi', en: 'All', ru: 'Все' },
  pdf: { uz: 'PDF Kutubxona', en: 'PDF Library', ru: 'PDF Библиотека' },
  spiritual: { uz: 'Ma’naviyat', en: 'Spiritual', ru: 'Духовное' },
  literature: { uz: 'Adabiyot', en: 'Literature', ru: 'Литература' },
  study: { uz: 'Ta’lim & Til', en: 'Study & Lang', ru: 'Учёба и язык' },
  strategy: { uz: 'Strategiya', en: 'Strategy', ru: 'Стратегия' },
  design: { uz: 'Dizayn & Fan', en: 'Design & STEM', ru: 'Дизайн и наука' },
};

export const INITIAL_BOOKS: readonly BookShelfItem[] = [
  {
    id: 'pdf-qurondan-farzand-duo',
    title: 'Qur’ondan farzand duolari',
    author: 'Duolar to‘plami',
    readPages: 0,
    totalPages: 5,
    pdfUrl: '/assets/aistudio/6942_Qur_ondan_farzand_duo_d481fea1.pdf',
    category: 'spiritual',
    fileSizeLabel: '165 KB',
    description: 'Qur’oni karim oyatlaridan saralangan farzand va oila haqidagi muborak duolar.',
  },
  {
    id: 'pdf-bu-ummatning-qizi',
    title: 'Bu Ummatning qizi',
    author: 'Nuriddin Yildiz',
    readPages: 0,
    totalPages: 91,
    pdfUrl: '/assets/aistudio/9596_Bu_Ummatning_qizi._Nuriddin_Yildiz_0d254d9b.pdf',
    category: 'spiritual',
    fileSizeLabel: '792 KB',
    description: 'Ma’naviy tarbiya, shaxsiy kamolot va hayotiy mas’uliyat haqida risola.',
  },
  {
    id: 'pdf-hokimyatning-48-qonuni',
    title: 'Hokimyatning 48 qonuni',
    author: 'Robert Greene',
    readPages: 0,
    totalPages: 8,
    pdfUrl: '/assets/aistudio/9789_Hokimyatning_48_qonuni_0c3a8187.pdf',
    category: 'strategy',
    fileSizeLabel: '474 KB',
    description: 'Muzokara, strategik tafakkur va liderlik tamoyillari bo‘yicha qisqacha konspekt.',
  },
  {
    id: 'pdf-ikki-turkiston-gururi',
    title: 'Ikki Turkiston g‘ururi',
    author: 'Alixonto‘ra Sog‘uniy',
    readPages: 0,
    totalPages: 14,
    pdfUrl: '/assets/aistudio/13309_Ikki_Turkiston_g_ururi._Alixonto_ra_Sog_uniy_f275c970.pdf',
    category: 'literature',
    fileSizeLabel: '188 KB',
    description: 'Tarixiy xotira, ma’rifat va yurt g‘ururini tarannum etuvchi adabiy-tarixiy asar.',
  },
  {
    id: 'pdf-speaking-a1-a2',
    title: 'Speaking A1–A2',
    author: 'English Practice Guide',
    readPages: 0,
    totalPages: 16,
    pdfUrl: '/assets/aistudio/19778_Speaking_A1_A2_f96fd81a.pdf',
    category: 'study',
    fileSizeLabel: '611 KB',
    description: 'Boshlang‘ich (A1–A2) darajalar uchun ingliz tili og‘zaki nutq va savol-javob mashqlari.',
  },
  {
    id: 'pdf-birinchi-muhabbatim',
    title: 'Birinchi muhabbatim',
    author: 'O‘zbek adabiyoti',
    readPages: 0,
    totalPages: 64,
    pdfUrl: '/assets/aistudio/20941___Birinchi_muhabbatim___66a318ba.pdf',
    category: 'literature',
    fileSizeLabel: '1.2 MB',
    description: 'Samimiy tuyg‘ular, yoshlik va ma’naviy qadriyatlarni aks ettiruvchi badiiy to‘plam.',
  },
  {
    id: 'pdf-nikoh-va-oila',
    title: 'Nikoh va Oila risolasi',
    author: 'Ma’naviy risola',
    readPages: 0,
    totalPages: 38,
    pdfUrl: '/assets/aistudio/22281_Nikoh_va_Oila_risolasi_9e1807ad.pdf',
    category: 'spiritual',
    fileSizeLabel: '200 KB',
    description: 'Oila mustahkamligi, o‘zaro hurmat va mas’uliyat odoblari haqida qo‘llanma.',
  },
  {
    id: 'pdf-men-ham-namoz-oqiyman',
    title: 'Men ham namoz o‘qiyman',
    author: 'Ibodat qo‘llanmasi',
    readPages: 0,
    totalPages: 42,
    pdfUrl: '/assets/aistudio/30870_Men_ham_namoz_o_qiyman_f032c572.pdf',
    category: 'spiritual',
    fileSizeLabel: '400 KB',
    description: 'Tahorat va namoz tartib-qoidalarini bosqichma-bosqich o‘rgatuvchi qo‘llanma.',
  },
  {
    id: 'pdf-imomning-maneken-qizi',
    title: 'Imomning maneken qizi',
    author: 'Badiiy asar',
    readPages: 0,
    totalPages: 160,
    pdfUrl: '/assets/aistudio/35410_Imomning_maneken_qizi_bb364d82.pdf',
    category: 'literature',
    fileSizeLabel: '558 KB',
    description: 'Zamonaviy sinovlar, e’tiqod va tanlov haqida ta’sirchan badiiy qissa.',
  },
  {
    id: 'b1',
    title: 'The Design of Everyday Things',
    author: 'Don Norman',
    readPages: 195,
    totalPages: 368,
    category: 'design',
  },
  {
    id: 'b2',
    title: 'Atomic Habits',
    author: 'James Clear',
    readPages: 240,
    totalPages: 320,
    category: 'strategy',
  },
  {
    id: 'b3',
    title: 'Calculus: Early Transcendentals',
    author: 'James Stewart',
    readPages: 410,
    totalPages: 890,
    category: 'study',
  },
];

export function mergeStoredBooks(
  stored: readonly BookShelfItem[],
  defaults: readonly BookShelfItem[] = INITIAL_BOOKS,
): BookShelfItem[] {
  const defaultById = new Map(defaults.map((item) => [item.id, item]));
  const seenIds = new Set<string>();
  const seenPdfUrls = new Set<string>();
  const merged: BookShelfItem[] = [];

  for (const item of stored) {
    if (!item || typeof item.id !== 'string' || typeof item.title !== 'string') continue;
    const def = defaultById.get(item.id);
    const pdfUrl = item.pdfUrl ?? def?.pdfUrl;
    if (pdfUrl && seenPdfUrls.has(pdfUrl)) continue;
    if (seenIds.has(item.id)) continue;

    seenIds.add(item.id);
    if (pdfUrl) seenPdfUrls.add(pdfUrl);

    merged.push({
      ...def,
      ...item,
      pdfUrl,
      category: item.category ?? def?.category,
      fileSizeLabel: item.fileSizeLabel ?? def?.fileSizeLabel,
      description: item.description ?? def?.description,
      readPages: Math.max(0, Math.min(item.totalPages, item.readPages)),
    });
  }

  // Ensure newly bundled PDF books appear ahead of legacy books if missing from prior localStorage
  const missingDefaults = defaults.filter(
    (def) => !seenIds.has(def.id) && (!def.pdfUrl || !seenPdfUrls.has(def.pdfUrl)),
  );
  const missingPdfs = missingDefaults.filter((d) => Boolean(d.pdfUrl));
  const missingOther = missingDefaults.filter((d) => !d.pdfUrl);

  return [...missingPdfs, ...merged, ...missingOther];
}

export function filterBooksLibrary(options: {
  books: readonly BookShelfItem[];
  query: string;
  filter: BookFilterId;
}): BookShelfItem[] {
  const q = options.query.trim().toLowerCase();
  return options.books.filter((book) => {
    if (options.filter === 'pdf' && !book.pdfUrl) return false;
    if (
      options.filter !== 'all' &&
      options.filter !== 'pdf' &&
      book.category !== options.filter
    ) {
      return false;
    }
    if (!q) return true;
    return (
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q) ||
      (book.description?.toLowerCase().includes(q) ?? false)
    );
  });
}
