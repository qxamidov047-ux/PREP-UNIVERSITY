import type { StudyLanguageCode } from './communityExperienceEngine';
import type {
  GoalPriorityTag,
  SmartGoalItem,
  TimelineMilestone,
  TimelineStatus,
} from './portfolioEngine';
import type {
  CertificateItem,
  CertificateSourceType,
  CertificateUnlockStatus,
} from './showcaseEngine';

export const MAX_CERT_IMAGE_BYTES = 750_000;
export const CERTIFICATE_HOLDER_NAME_KEY = 'ios27_certificate_holder_v1';

export const LANGUAGE_GOAL_SEEDS: SmartGoalItem[] = [
  {
    id: 'gl-en-cdi',
    title: {
      uz: 'Reach Band 7.5 in CDI Reading & Complete 30 Tests',
      en: 'Reach Band 7.5 in CDI Reading & Complete 30 Tests',
      ru: 'Достичь Band 7.5 в CDI Reading (30 тестов)',
    },
    category: { uz: 'Ta’lim', en: 'Study', ru: 'Учёба' },
    categoryKey: 'study',
    languageCode: 'EN',
    targetValue: 30,
    currentValue: 24,
    unitLabel: 'tests',
    priorityTag: 'Exam Prep',
    xpReward: 150,
    done: false,
    status: 'active',
    progress: 80,
    deadline: '2027-02-15',
    year: 2027,
    horizon: 'monthly',
    featured: true,
    whyMatters: 'CDI Reading bo‘limida barqaror 7.5+ ball universitet granti uchun hal qiluvchi mezon.',
    nextAction: 'Bugun 1 ta to‘liq Passage 3 + True/False/Not Given mashqini yechish',
    checklist: [
      { id: 'gl-en-1', text: '15 ta akademik passage skimming mashqi', done: true },
      { id: 'gl-en-2', text: '24/30 mock test natijalarini tahlil qilish', done: true },
      { id: 'gl-en-3', text: 'Oxirgi 6 ta timed mock testni 85%+ yopish', done: false },
    ],
    streakDays: 14,
    weeklyCheckIn: '24 / 30 CDI Reading test yakunlandi',
    beforeAfter: '6.5 → 7.5 Band',
    proofLink: 'languages',
    updatedAt: '2026-12-10',
  },
  {
    id: 'gl-zh-hsk',
    title: {
      uz: 'Learn 150 Chinese Characters for HSK 4',
      en: 'Learn 150 Chinese Characters for HSK 4',
      ru: 'Выучить 150 иероглифов для HSK 4',
    },
    category: { uz: 'Ko‘nikma', en: 'Skill', ru: 'Навыки' },
    categoryKey: 'skill',
    languageCode: 'ZH',
    targetValue: 150,
    currentValue: 110,
    unitLabel: 'chars',
    priorityTag: 'Vocabulary',
    xpReward: 120,
    done: false,
    status: 'active',
    progress: 73,
    deadline: '2027-03-01',
    year: 2027,
    horizon: 'monthly',
    featured: true,
    whyMatters: 'HSK 4 matnlarini lug‘atsiz o‘qish va Xitoy universitetlari stipendiyasi uchun.',
    nextAction: 'Bugun 10 ta yangi radikal va bog‘lovchi iyeroglif yodlash',
    checklist: [
      { id: 'gl-zh-1', text: 'Birinchi 100 ta asosiy HSK 4 iyerogliflari', done: true },
      { id: 'gl-zh-2', text: '50 ta murakkab bog‘lovchi ibora mashqi', done: false },
    ],
    streakDays: 11,
    weeklyCheckIn: '110 / 150 iyeroglif o‘zlashtirildi',
    updatedAt: '2026-12-10',
  },
  {
    id: 'gl-sa-arabic',
    title: {
      uz: 'إتقان 200 مفردة عربية وقراءة النصوص الأكاديمية',
      en: 'Master 200 Arabic Academic Vocabulary & RTL Reading',
      ru: 'Освоить 200 арабских академических слов',
    },
    category: { uz: 'Ta’lim', en: 'Study', ru: 'Учёба' },
    categoryKey: 'study',
    languageCode: 'SA',
    targetValue: 200,
    currentValue: 140,
    unitLabel: 'so‘z',
    priorityTag: 'Vocabulary',
    xpReward: 140,
    done: false,
    status: 'active',
    progress: 70,
    deadline: '2027-02-28',
    year: 2027,
    horizon: 'monthly',
    featured: true,
    whyMatters: 'Arab tilidagi ilmiy va madaniy matnlarni tez anglash va Fusha darajasini oshirish.',
    nextAction: 'قراءة مقالين باللغة العربية الفصحى وحفظ 15 مفردة',
    checklist: [
      { id: 'gl-sa-1', text: 'حفظ 100 جذر لغوي ثلاثي', done: true },
      { id: 'gl-sa-2', text: 'إتمام 5 اختبارات فهم المقروء', done: false },
    ],
    streakDays: 9,
    weeklyCheckIn: '140 / 200 مفردة تم حفظها',
    updatedAt: '2026-12-10',
  },
  {
    id: 'gl-ru-torfl',
    title: {
      uz: 'ТРКИ B2: 12 ta akademik grammatik blokni yakunlash',
      en: 'TORFL B2: Complete 12 Academic Grammar Drills',
      ru: 'ТРКИ B2: Завершить 12 грамматических модулей',
    },
    category: { uz: 'Ta’lim', en: 'Study', ru: 'Учёба' },
    categoryKey: 'study',
    languageCode: 'RU',
    targetValue: 12,
    currentValue: 12,
    unitLabel: 'blocks',
    priorityTag: 'Mock Test',
    xpReward: 120,
    done: true,
    status: 'done',
    progress: 100,
    deadline: '2026-12-20',
    year: 2026,
    horizon: 'weekly',
    featured: false,
    whyMatters: 'Rus tilida ravon akademik nutq va sifatdosh konstruksiyalarini mustahkamlash.',
    nextAction: 'Barcha 12 modul muvaffaqiyatli yakunlandi',
    checklist: [
      { id: 'gl-ru-1', text: 'Падежи va причастный оборот modullari', done: true },
      { id: 'gl-ru-2', text: '3 ta yakuniy B2 mock testi', done: true },
    ],
    streakDays: 16,
    weeklyCheckIn: '12 / 12 modul 100% bajarildi',
    updatedAt: '2026-12-09',
  },
  {
    id: 'gl-fr-delf',
    title: {
      uz: 'DELF B2: 500 XP+ fransuz tili yozma mashqlari',
      en: 'DELF B2: Earn 500 XP+ in French Writing & Reading',
      ru: 'DELF B2: Набрать 500 XP по французскому языку',
    },
    category: { uz: 'Ko‘nikma', en: 'Skill', ru: 'Навыки' },
    categoryKey: 'skill',
    languageCode: 'FR',
    targetValue: 500,
    currentValue: 350,
    unitLabel: 'XP+',
    priorityTag: 'Daily Habit',
    xpReward: 130,
    done: false,
    status: 'active',
    progress: 70,
    deadline: '2027-01-30',
    year: 2027,
    horizon: 'monthly',
    featured: false,
    whyMatters: 'Fransuz universitetlari va DELF B2 yozma qismini yuqori ballga topshirish.',
    nextAction: 'Bugun 1 ta argumentativ esse va 25 XP mashq bajarish',
    checklist: [
      { id: 'gl-fr-1', text: 'Bog‘lovchi so‘zlar lug‘ati (Connecteurs)', done: true },
      { id: 'gl-fr-2', text: '500 XP+ marrasiga yetish', done: false },
    ],
    streakDays: 8,
    weeklyCheckIn: '350 / 500 XP+ to‘plandi',
    updatedAt: '2026-12-10',
  },
  {
    id: 'gl-uz-milliy',
    title: {
      uz: 'O‘zbek tili Milliy Sertifikat: 20 ta badiiy tahlil testi',
      en: 'Uzbek National Certificate: 20 Literary Analysis Tests',
      ru: 'Узбекский язык: 20 тестов анализа текста',
    },
    category: { uz: 'Ta’lim', en: 'Study', ru: 'Учёба' },
    categoryKey: 'study',
    languageCode: 'UZ',
    targetValue: 20,
    currentValue: 16,
    unitLabel: 'tests',
    priorityTag: 'Exam Prep',
    xpReward: 120,
    done: false,
    status: 'active',
    progress: 80,
    deadline: '2027-01-20',
    year: 2027,
    horizon: 'weekly',
    featured: false,
    whyMatters: 'Davlat imtihonida ona tili va adabiyotdan maksimal ballni kafolatlash.',
    nextAction: 'Keyingi 4 ta matn tahlilini 90%+ aniqlik bilan ishlash',
    checklist: [
      { id: 'gl-uz-1', text: '16 ta diagnostika va matn tahlili', done: true },
      { id: 'gl-uz-2', text: 'Imlo qoidalari yakuniy takrorlash', done: false },
    ],
    streakDays: 15,
    weeklyCheckIn: '16 / 20 test yakunlandi',
    updatedAt: '2026-12-10',
  },
  {
    id: 'gl-tr-tomer',
    title: {
      uz: 'TÖMER C1: 10 ta to‘liq turk tili mock imtihoni',
      en: 'TÖMER C1: Complete 10 Full Turkish Mock Exams',
      ru: 'TÖMER C1: 10 пробных экзаменов по турецкому',
    },
    category: { uz: 'Karyera', en: 'Career', ru: 'Карьера' },
    categoryKey: 'career',
    languageCode: 'TR',
    targetValue: 10,
    currentValue: 7,
    unitLabel: 'mock',
    priorityTag: 'Mock Test',
    xpReward: 120,
    done: false,
    status: 'active',
    progress: 70,
    deadline: '2027-02-10',
    year: 2027,
    horizon: 'monthly',
    featured: false,
    whyMatters: 'Turkiya Bursları granti va TÖMER C1 sertifikatiga tayyorgarlik.',
    nextAction: '8-mock testning Okuma va Dilbilgisi qismini topshirish',
    checklist: [
      { id: 'gl-tr-1', text: '7 ta mock imtihon tahlili', done: true },
      { id: 'gl-tr-2', text: 'Oxirgi 3 ta C1 sinovini topshirish', done: false },
    ],
    streakDays: 10,
    weeklyCheckIn: '7 / 10 mock bajarildi',
    updatedAt: '2026-12-10',
  },
];

export function mergeLanguageGoals(existing: readonly SmartGoalItem[]): SmartGoalItem[] {
  const byId = new Map<string, SmartGoalItem>();
  for (const item of existing) {
    byId.set(item.id, item);
  }
  const merged = [...existing];
  for (const seed of LANGUAGE_GOAL_SEEDS) {
    if (!byId.has(seed.id)) {
      merged.push(seed);
    }
  }
  return merged;
}

export function computeGoalDaysLeft(deadline: string, now = new Date()): number | null {
  if (!deadline) return null;
  const target = new Date(`${deadline}T23:59:59`);
  if (Number.isNaN(target.getTime())) return null;
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / 86_400_000);
}

export function incrementGoalMetric(goal: SmartGoalItem, delta: number): SmartGoalItem {
  const target = Math.max(1, goal.targetValue ?? 100);
  const currentBase =
    typeof goal.currentValue === 'number'
      ? goal.currentValue
      : Math.round((goal.progress / 100) * target);
  const nextValue = Math.max(0, Math.min(target, currentBase + delta));
  const nextProgress = Math.max(0, Math.min(100, Math.round((nextValue / target) * 100)));
  const isDone = nextProgress >= 100;

  return {
    ...goal,
    currentValue: nextValue,
    targetValue: target,
    progress: nextProgress,
    done: isDone,
    status: isDone ? 'done' : 'active',
    weeklyCheckIn: `${nextValue} / ${target} ${goal.unitLabel || '%'} yangilandi`,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}

export function computeGoalSummaryMetrics(goals: readonly SmartGoalItem[]): {
  totalCount: number;
  activeCount: number;
  completedCount: number;
  averageCompletion: number;
  totalXpEarned: number;
} {
  if (!goals.length) {
    return {
      totalCount: 0,
      activeCount: 0,
      completedCount: 0,
      averageCompletion: 0,
      totalXpEarned: 0,
    };
  }
  const completed = goals.filter((g) => g.done || g.progress >= 100);
  const active = goals.filter((g) => !g.done && g.status !== 'paused');
  const avg = Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length);
  const xpEarned = completed.reduce((s, g) => s + (g.xpReward ?? 120), 0);

  return {
    totalCount: goals.length,
    activeCount: active.length,
    completedCount: completed.length,
    averageCompletion: avg,
    totalXpEarned: xpEarned,
  };
}

export const LANGUAGE_TIMELINE_SEEDS: TimelineMilestone[] = [
  {
    id: 'tl-lang-en',
    date: '2026-12',
    year: 2026,
    title: 'EN — CDI Academic Reading & Writing 7.5+ Bosqichi',
    description: '7 tillik CDI Split-Screen simulyatori va tezkor xato tahlili bo‘yicha 24 ta test muvaffaqiyatli yechildi.',
    kind: 'education',
    tags: ['EN', 'CDI Prep', 'IELTS'],
    languageCode: 'EN',
    status: 'in-progress',
    trackTag: 'CDI Prep',
    linkLabel: 'Tillar va CDI',
    linkSection: 'about',
    featured: true,
  },
  {
    id: 'tl-lang-zh',
    date: '2026-11',
    year: 2026,
    title: 'ZH — HSK 4 Lug‘at va Iyeroglif Marrasi',
    description: '110 ta asosiy HSK 4 iyeroglif va murakkab bog‘lovchi konstruksiyalar o‘zlashtirildi.',
    kind: 'education',
    tags: ['ZH', 'Vocabulary', 'HSK 4'],
    languageCode: 'ZH',
    status: 'in-progress',
    trackTag: 'Vocabulary',
    featured: true,
  },
  {
    id: 'tl-lang-sa',
    date: '2026-10',
    year: 2026,
    title: 'SA — إتقان القراءة السريعة وفهم المقروء باللغة العربية',
    description: 'إنجاز خمسة اختبارات تجريبية في اللغة العربية الفصحى مع حفظ أكثر من 140 مفردة أكاديمية.',
    kind: 'education',
    tags: ['SA', 'RTL', 'Mock Exam'],
    languageCode: 'SA',
    status: 'in-progress',
    trackTag: 'Mock Exam',
    featured: true,
  },
  {
    id: 'tl-lang-ru',
    date: '2026-09',
    year: 2026,
    title: 'RU — ТРКИ B2 Akademik Modul Yakuni',
    description: '12 ta grammatika va esse bloki 100% bajarilib, B2 sertifikat darajasi tasdiqlandi.',
    kind: 'award',
    tags: ['RU', 'XP+ Milestone', 'ТРКИ B2'],
    languageCode: 'RU',
    status: 'completed',
    trackTag: 'XP+ Milestone',
    featured: true,
  },
  {
    id: 'tl-lang-fr',
    date: '2027-02',
    year: 2027,
    title: 'FR — DELF B2 Yakuniy Mock Imtihoni',
    description: 'Fransuz tili yozma argumentatsiya va audio tushunish bo‘yicha rasmiy DELF B2 tayyorgarlik bosqichi.',
    kind: 'education',
    tags: ['FR', 'Mock Exam', 'DELF B2'],
    languageCode: 'FR',
    status: 'upcoming',
    trackTag: 'Mock Exam',
    isFuture: true,
    featured: false,
  },
  {
    id: 'tl-lang-uz',
    date: '2026-08',
    year: 2026,
    title: 'UZ — O‘zbek tili Milliy Sertifikat Asosiy Bosqich',
    description: 'Badiiy va ilmiy matn tahlili bo‘yicha 16 ta test topshirilib, 95% natija qayd etildi.',
    kind: 'award',
    tags: ['UZ', 'CDI Prep', 'Milliy Sertifikat'],
    languageCode: 'UZ',
    status: 'completed',
    trackTag: 'CDI Prep',
    featured: false,
  },
  {
    id: 'tl-lang-tr',
    date: '2027-03',
    year: 2027,
    title: 'TR — TÖMER C1 Final Baholash',
    description: 'Turkiya universitetlari uchun C1 darajadagi yakuniy turk tili imtihonini topshirish.',
    kind: 'life',
    tags: ['TR', 'Exam Prep', 'TÖMER C1'],
    languageCode: 'TR',
    status: 'upcoming',
    trackTag: 'CDI Prep',
    isFuture: true,
    featured: false,
  },
];

export function mergeLanguageTimeline(
  existing: readonly TimelineMilestone[],
): TimelineMilestone[] {
  const byId = new Map<string, TimelineMilestone>();
  for (const item of existing) {
    byId.set(item.id, item);
  }
  const merged = [...existing];
  for (const seed of LANGUAGE_TIMELINE_SEEDS) {
    if (!byId.has(seed.id)) {
      merged.push(seed);
    }
  }
  return merged;
}

export function resolveTimelineStatus(item: TimelineMilestone): TimelineStatus {
  if (item.status) return item.status;
  if (item.isCurrent) return 'in-progress';
  if (item.isFuture) return 'upcoming';
  return 'completed';
}

export function cycleTimelineMilestoneStatus(item: TimelineMilestone): TimelineMilestone {
  const cur = resolveTimelineStatus(item);
  const nextStatus: TimelineStatus =
    cur === 'upcoming' ? 'in-progress' : cur === 'in-progress' ? 'completed' : 'upcoming';
  return {
    ...item,
    status: nextStatus,
    isCurrent: nextStatus === 'in-progress',
    isFuture: nextStatus === 'upcoming',
  };
}

export const LANGUAGE_CERTIFICATE_SEEDS: CertificateItem[] = [
  {
    id: 'cert-app-en-cdi',
    title: 'CDI Academic Reading & Writing Mastery',
    issuer: 'Study Hub CDI Engine',
    year: 2026,
    category: 'exam',
    credentialId: 'CERT-CDI-EN-2026',
    scoreOrLevel: '92% · Band 8.0 Track',
    issueDate: '2026-12-08',
    expiryDate: 'Muddatsiz',
    noExpiry: true,
    previewImageUrl: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
    featured: true,
    summary: 'EN bo‘yicha 30 ta CDI Reading/Writing topshirig‘i va xatolar tahlilini muvaffaqiyatli yakunlaganlik sertifikati.',
    sourceType: 'app',
    languageCode: 'EN',
    status: 'earned',
    progressPercent: 100,
    xpReward: 150,
  },
  {
    id: 'cert-app-zh-hsk',
    title: 'HSK 4 Readiness Achievement',
    issuer: '7-Language CDI Studio',
    year: 2026,
    category: 'course',
    credentialId: 'CERT-HSK4-ZH-884',
    scoreOrLevel: 'HSK 4 · 75% Tayyor',
    issueDate: '2026-12-10',
    expiryDate: 'Muddatsiz',
    noExpiry: true,
    previewImageUrl: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
    featured: false,
    summary: 'Xitoy tili iyeroglif va o‘qish testlari bo‘yicha 110/150 maqsadga yetganda avtomatik ochiladi.',
    sourceType: 'app',
    languageCode: 'ZH',
    status: 'in-progress',
    progressPercent: 75,
    xpReward: 120,
  },
  {
    id: 'cert-app-sa-rtl',
    title: 'شهادة إتقان القراءة العربية الفصحى',
    issuer: 'منصة الاختبارات التفاعلية',
    year: 2026,
    category: 'exam',
    credentialId: 'CERT-AR-SA-419',
    scoreOrLevel: 'C1 الفصحى · 100%',
    issueDate: '2026-12-07',
    expiryDate: 'Muddatsiz',
    noExpiry: true,
    previewImageUrl: '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg',
    featured: false,
    summary: 'شهادة إنجاز لاجتياز اختبارات الفهم والكتابة باللغة العربية بنسبة تتجاوز 90%.',
    sourceType: 'app',
    languageCode: 'SA',
    status: 'earned',
    progressPercent: 100,
    xpReward: 140,
  },
  {
    id: 'cert-intl-fr-delf',
    title: 'DELF B2 Diplôme d’Études en Langue Française',
    issuer: 'France Éducation International',
    year: 2026,
    category: 'exam',
    credentialId: 'DELF-FR-2026-7731',
    scoreOrLevel: 'DELF B2 · 86/100',
    issueDate: '2026-10-15',
    expiryDate: 'Muddatsiz',
    noExpiry: true,
    verifyUrl: 'https://www.france-education-international.fr',
    previewImageUrl: '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
    featured: false,
    summary: 'Xalqaro DELF B2 diplomi: Comprehension orale, ecrite va Production ecrite rasmiy natijasi.',
    sourceType: 'international',
    languageCode: 'FR',
    status: 'earned',
    progressPercent: 100,
    xpReward: 180,
  },
  {
    id: 'cert-intl-ru-torfl',
    title: 'ТРКИ-2 / TORFL B2 International Certificate',
    issuer: 'Pushkin State Russian Language Institute',
    year: 2025,
    category: 'exam',
    credentialId: 'TORFL-RU-551902',
    scoreOrLevel: 'B2 · 91%',
    issueDate: '2025-09-20',
    expiryDate: 'Muddatsiz',
    noExpiry: true,
    verifyUrl: 'https://www.pushkin.institute',
    previewImageUrl: '/src/assets/images/project_audio_concept_1796479353728.jpg',
    featured: false,
    summary: 'Rus tili chet tili sifatida B2 (ТРКИ-2) darajasini tasdiqlovchi rasmiy xalqaro hujjat.',
    sourceType: 'international',
    languageCode: 'RU',
    status: 'earned',
    progressPercent: 100,
    xpReward: 150,
  },
  {
    id: 'cert-app-uz-milliy',
    title: 'O‘zbek tili Milliy Sertifikat Prep Mastery',
    issuer: 'Prepare to University 2027-2035 Ta’lim Studiyasi',
    year: 2026,
    category: 'contest',
    credentialId: 'CERT-UZ-MILLIY-802',
    scoreOrLevel: 'A+ Track · 85%',
    issueDate: '2026-12-09',
    expiryDate: '2029-12-09',
    noExpiry: false,
    previewImageUrl: '/src/assets/images/liquid_glass_dark_wallpaper_1796475600132.jpg',
    featured: false,
    summary: 'O‘zbek tili va adabiyoti milliy sertifikati testlari bo‘yicha yuqori aniqlik marrasi (yangi ochish mumkin).',
    sourceType: 'app',
    languageCode: 'UZ',
    status: 'in-progress',
    progressPercent: 85,
    xpReward: 120,
  },
  {
    id: 'cert-intl-tr-tomer',
    title: 'TÖMER C1 Türkçe Yeterlik Belgesi',
    issuer: 'Ankara Üniversitesi TÖMER',
    year: 2026,
    category: 'exam',
    credentialId: 'TOMER-TR-C1-3910',
    scoreOrLevel: 'C1 · 89/100',
    issueDate: '2026-07-12',
    expiryDate: '2028-07-12',
    noExpiry: false,
    verifyUrl: 'https://tomer.ankara.edu.tr',
    previewImageUrl: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
    featured: false,
    summary: 'Turkiya universitetlarida akademik ta’lim olish huquqini beruvchi C1 turk tili sertifikati.',
    sourceType: 'international',
    languageCode: 'TR',
    status: 'earned',
    progressPercent: 100,
    xpReward: 160,
  },
];

export function mergeLanguageCertificates(
  existing: readonly CertificateItem[],
): CertificateItem[] {
  const byId = new Map<string, CertificateItem>();
  for (const item of existing) {
    byId.set(item.id, item);
  }
  const merged = existing.map((item) => {
    if (!item.sourceType) {
      const inferredSource: CertificateSourceType =
        item.id === 'cert-ielts' || item.id === 'cert-sat' ? 'international' : 'app';
      const inferredLang: StudyLanguageCode = item.languageCode ?? 'EN';
      return {
        ...item,
        sourceType: inferredSource,
        languageCode: inferredLang,
        status: item.status ?? ('earned' as CertificateUnlockStatus),
        progressPercent: item.progressPercent ?? 100,
        noExpiry: item.noExpiry ?? (item.expiryDate === 'Muddatsiz' || !item.expiryDate),
      };
    }
    return item;
  });

  for (const seed of LANGUAGE_CERTIFICATE_SEEDS) {
    if (!byId.has(seed.id)) {
      merged.push(seed);
    }
  }
  return merged;
}

export function generateCertificateCode(prefix = 'CERT'): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${rand}`;
}

export function filterExtendedCertificates(
  certificates: readonly CertificateItem[],
  opts: {
    category: 'all' | CertificateItem['category'];
    source: 'all' | CertificateSourceType;
    status: 'all' | CertificateUnlockStatus;
    language: 'all' | StudyLanguageCode;
  },
): CertificateItem[] {
  return certificates
    .filter((c) => {
      if (opts.category !== 'all' && c.category !== opts.category) return false;
      const src = c.sourceType ?? 'app';
      if (opts.source !== 'all' && src !== opts.source) return false;
      const st = c.status ?? 'earned';
      if (opts.status !== 'all' && st !== opts.status) return false;
      if (opts.language !== 'all' && (c.languageCode ?? 'EN') !== opts.language) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.year - a.year;
    });
}

export function validateCertificateImageSize(bytes: number): { ok: boolean; error?: string } {
  if (bytes > MAX_CERT_IMAGE_BYTES) {
    return {
      ok: false,
      error: `Rasm hajmi juda katta (${Math.round(bytes / 1024)} KB). Brauzerda saqlash uchun 750 KB dan kichik rasm yuklang.`,
    };
  }
  return { ok: true };
}
