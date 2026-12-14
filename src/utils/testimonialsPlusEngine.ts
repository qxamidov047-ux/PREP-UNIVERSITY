import { resolveTextDirection, type StudyLanguageCode } from './communityExperienceEngine';
import type { TestimonialFilterTab, TestimonialItem } from './showcaseEngine';

export const TESTIMONIAL_ROLE_PRESETS = [
  'ALL',
  'CDI Candidate',
  'University Student',
  'Language Tutor',
  'Mentor / Organizer',
] as const;

export type TestimonialRoleFilter = (typeof TESTIMONIAL_ROLE_PRESETS)[number];

export interface ExtendedTestimonialFilterOptions {
  filterTab: TestimonialFilterTab | 'featured';
  language: 'ALL' | StudyLanguageCode;
  roleFilter: TestimonialRoleFilter;
  query: string;
}

export const MULTI_LANG_SEED_TESTIMONIALS: readonly TestimonialItem[] = [
  {
    id: 'test-lang-en',
    headline: 'CDI Mock & Reading drills pushed my score to Band 8.0',
    text: 'The timed practice tracks, curated books, and clear review metrics helped me fix False/Not Given mistakes before my real exam.',
    authorName: 'Jason Miller',
    authorRole: 'CDI Candidate',
    company: 'Manchester Cohort',
    avatarUrl: '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
    rating: 5,
    date: '2026-12-04',
    outcome: 'IELTS Band 8.0',
    category: 'education',
    mediaType: 'none',
    featured: true,
    moderationStatus: 'approved',
    languageCode: 'EN',
  },
  {
    id: 'test-lang-sa',
    headline: 'تجربة ممتازة في القراءة السريعة وبناء المفردات العربية',
    text: 'المنصة منظمة جداً وتدعم العرض من اليمين إلى اليسار بسلاسة مع كتب ومقالات عملية ساعدتني في اختبار المستوى الأكاديمي.',
    authorName: 'عبدالله المنصور',
    authorRole: 'University Student',
    company: 'Al-Fusha Circle',
    avatarUrl: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
    rating: 5,
    date: '2026-12-03',
    outcome: 'ALPT C1 · 94%',
    category: 'education',
    mediaType: 'none',
    featured: false,
    moderationStatus: 'approved',
    languageCode: 'SA',
  },
  {
    id: 'test-lang-zh',
    headline: 'HSK 5 备考效率显著提升',
    text: '通过分等级书库和每周学习挑战，我能在两周内系统梳理高频词根与真题策略。',
    authorName: 'Lin Chen (林晨)',
    authorRole: 'University Student',
    company: 'Silk Road Scholars',
    avatarUrl: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
    rating: 5,
    date: '2026-12-01',
    outcome: 'HSK 5 · 268/300',
    category: 'education',
    mediaType: 'none',
    featured: false,
    moderationStatus: 'approved',
    languageCode: 'ZH',
  },
  {
    id: 'test-lang-fr',
    headline: 'Une préparation structurée pour le DELF B2',
    text: 'Les articles d’actualité et les ateliers hebdomadaires m’ont permis de gagner en aisance à l’oral et en synthèse écrite.',
    authorName: 'Claire Moreau',
    authorRole: 'Language Tutor',
    company: 'Alliance Atelier',
    avatarUrl: '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg',
    rating: 5,
    date: '2026-11-29',
    outcome: 'DELF B2 · 89/100',
    category: 'education',
    mediaType: 'none',
    featured: false,
    moderationStatus: 'approved',
    languageCode: 'FR',
  },
  {
    id: 'test-lang-ru',
    headline: 'Чёткая система отслеживания прогресса и марафонов',
    text: 'Используем платформу со студентами для подготовки к ТРКИ и университетским грантам — геймификация XP реально мотивирует.',
    authorName: 'Алексей Волков',
    authorRole: 'Mentor / Organizer',
    company: 'Central Asia Mentors',
    avatarUrl: '/src/assets/images/project_audio_concept_1796479353728.jpg',
    rating: 4,
    date: '2026-11-25',
    outcome: 'ТРКИ B2 · 91%',
    category: 'education',
    mediaType: 'none',
    featured: false,
    moderationStatus: 'approved',
    languageCode: 'RU',
  },
  {
    id: 'test-lang-tr',
    headline: 'TÖMER ve yurtdışı üniversite turları için harika rehber',
    text: 'Kitaplık, haber akışı ve gezi planlayıcı tek bir akıcı arayüzde birleşmiş. Öğrencilerimle aktif olarak kullanıyoruz.',
    authorName: 'Emre Yılmaz',
    authorRole: 'Language Tutor',
    company: 'Istanbul Language Lab',
    avatarUrl: '/src/assets/images/liquid_glass_dark_wallpaper_1796475600132.jpg',
    rating: 5,
    date: '2026-11-20',
    outcome: 'TÖMER C1',
    category: 'business',
    mediaType: 'none',
    featured: false,
    moderationStatus: 'approved',
    languageCode: 'TR',
  },
];

export function mergeWithMultiLangTestimonials(
  stored: readonly TestimonialItem[],
): TestimonialItem[] {
  const seen = new Set(stored.map((t) => t.id));
  const merged = [...stored];
  for (const seed of MULTI_LANG_SEED_TESTIMONIALS) {
    if (!seen.has(seed.id)) {
      merged.push(seed);
    }
  }
  return merged;
}

export function inferTestimonialLanguage(item: TestimonialItem): StudyLanguageCode {
  if (item.languageCode) return item.languageCode;
  if (resolveTextDirection('EN', `${item.headline} ${item.text}`) === 'rtl') return 'SA';
  return 'UZ';
}

export function filterExtendedTestimonials(
  items: readonly TestimonialItem[],
  options: ExtendedTestimonialFilterOptions,
): TestimonialItem[] {
  const q = options.query.trim().toLowerCase();
  return items.filter((item) => {
    if (item.moderationStatus !== 'approved') return false;
    if (options.filterTab === 'featured' && !item.featured) return false;
    if (options.filterTab === '5star' && item.rating < 5) return false;
    if (options.filterTab === 'video' && item.mediaType !== 'video') return false;
    if (
      (options.filterTab === 'business' || options.filterTab === 'education') &&
      item.category !== options.filterTab
    ) {
      return false;
    }

    const lang = inferTestimonialLanguage(item);
    if (options.language !== 'ALL' && lang !== options.language) return false;
    if (
      options.roleFilter !== 'ALL' &&
      !item.authorRole.toLowerCase().includes(options.roleFilter.toLowerCase())
    ) {
      return false;
    }

    if (!q) return true;
    return (
      item.headline.toLowerCase().includes(q) ||
      item.text.toLowerCase().includes(q) ||
      item.authorName.toLowerCase().includes(q) ||
      item.outcome.toLowerCase().includes(q) ||
      item.company.toLowerCase().includes(q)
    );
  });
}
