import {
  resolveTextDirection,
  STUDY_LANGUAGE_TRACKS,
  type StudyLanguageCode,
} from './communityExperienceEngine';
import {
  countTextWords,
  createSyncedMistakePair,
  formatNumberedCode,
  type DomainMistakeRecord,
} from './examMockShared';
import type { MistakeEntry } from './learningHubEngine';

export const AP_CATEGORIES = [
  'Math & Computer Science',
  'Sciences',
  'History & Social Sciences',
  'English',
  'World Languages & Cultures',
  'AP Capstone / Career Kickstart',
] as const;

export type ApCategory = (typeof AP_CATEGORIES)[number];

export interface ApMcqQuestion {
  id: string;
  number: number;
  topicTag: string;
  prompt: string;
  options: readonly string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface ApFrqRubricItem {
  id: string;
  points: number;
  criterion: string;
}

export interface ApMockSummary {
  id: string;
  mockNumber: number;
  code: string;
  title: string;
  subjectName: string;
  category: ApCategory;
  languageCode: StudyLanguageCode;
  durationMinutes: number;
  xpReward: number;
  isCustom?: boolean;
}

export interface ApMockFull extends ApMockSummary {
  mcqQuestions: readonly ApMcqQuestion[];
  frqPrompt: string;
  frqRubric: readonly ApFrqRubricItem[];
  frqModelSolution: string;
}

export interface ApAttemptRecord {
  id: string;
  mockId: string;
  mockCode: string;
  mockTitle: string;
  category: ApCategory;
  mode: 'exam' | 'practice';
  dateIso: string;
  apScore: 1 | 2 | 3 | 4 | 5;
  mcqPercent: number;
  frqPercent: number;
  correctMcq: number;
  totalMcq: number;
  xpEarned: number;
}

export const AP_TOTAL_MOCKS = 1000;
export const AP_CUSTOM_MOCKS_KEY = 'ios27_ap_custom_mocks_v1';
export const AP_ATTEMPTS_KEY = 'ios27_ap_attempts_v1';
export const AP_BOOKMARKS_KEY = 'ios27_ap_bookmarks_v1';
export const AP_MISTAKES_KEY = 'ios27_ap_mistakes_v1';

const AP_SUBJECTS_BY_CATEGORY: Record<ApCategory, readonly string[]> = {
  'Math & Computer Science': ['AP Calculus BC', 'AP Computer Science A', 'AP Statistics'],
  Sciences: ['AP Physics C: Mechanics', 'AP Chemistry', 'AP Biology'],
  'History & Social Sciences': ['AP Microeconomics', 'AP World History', 'AP Macroeconomics'],
  English: ['AP English Language & Composition', 'AP English Literature'],
  'World Languages & Cultures': ['AP Chinese / French / Arabic Seminar', 'AP World Languages Rhetoric'],
  'AP Capstone / Career Kickstart': ['AP Seminar', 'AP Research & Cybersecurity Foundations'],
};

export const INITIAL_AP_ATTEMPTS: readonly ApAttemptRecord[] = [
  {
    id: 'ap-att-1',
    mockId: 'ap-mock-0001',
    mockCode: '#0001',
    mockTitle: 'AP Mock #0001 · AP Calculus BC',
    category: 'Math & Computer Science',
    mode: 'practice',
    dateIso: '2026-12-03',
    apScore: 4,
    mcqPercent: 75,
    frqPercent: 80,
    correctMcq: 3,
    totalMcq: 4,
    xpEarned: 80,
  },
  {
    id: 'ap-att-2',
    mockId: 'ap-mock-0008',
    mockCode: '#0008',
    mockTitle: 'AP Mock #0008 · AP Physics C: Mechanics',
    category: 'Sciences',
    mode: 'exam',
    dateIso: '2026-12-09',
    apScore: 5,
    mcqPercent: 100,
    frqPercent: 85,
    correctMcq: 4,
    totalMcq: 4,
    xpEarned: 125,
  },
];

export function buildApMockSummary(num: number): ApMockSummary {
  const n = Math.max(1, Math.min(AP_TOTAL_MOCKS, Math.floor(num)));
  const category = AP_CATEGORIES[(n - 1) % AP_CATEGORIES.length];
  const subjects = AP_SUBJECTS_BY_CATEGORY[category];
  const subjectName = subjects[(n - 1) % subjects.length];
  const languageCode: StudyLanguageCode =
    category === 'World Languages & Cultures'
      ? STUDY_LANGUAGE_TRACKS[(n - 1) % STUDY_LANGUAGE_TRACKS.length].code
      : 'EN';
  const code = formatNumberedCode(n);

  return {
    id: `ap-mock-${String(n).padStart(4, '0')}`,
    mockNumber: n,
    code,
    title: `AP ${code} — ${subjectName}`,
    subjectName,
    category,
    languageCode,
    durationMinutes: 180,
    xpReward: 125,
  };
}

let cachedApMocks: ApMockSummary[] | null = null;

export function getAllApMocks(): readonly ApMockSummary[] {
  if (!cachedApMocks) {
    cachedApMocks = Array.from({ length: AP_TOTAL_MOCKS }, (_, idx) =>
      buildApMockSummary(idx + 1),
    );
  }
  return cachedApMocks;
}

export function resolveApDirection(lang: StudyLanguageCode, sample = ''): 'ltr' | 'rtl' {
  if (lang === 'SA') return 'rtl';
  return resolveTextDirection(lang, sample);
}

export function generateApMockFull(summary: ApMockSummary): ApMockFull {
  const s = summary.mockNumber;
  const k = 2 + (s % 5);
  const coeff = 3 + (s % 4);
  const isArabic = summary.languageCode === 'SA';

  const mcqQuestions: ApMcqQuestion[] = isArabic
    ? [
        {
          id: `${summary.id}-mcq-1`,
          number: 1,
          topicTag: 'Analytical Argument',
          prompt: `في دراسة (${summary.subjectName})، ما العامل الرئيسي لتبرير الفرضية العلمية؟`,
          options: [
            'الاكتفاء بالانطباع الشخصي',
            'تقديم أدلة كمية وتحليل منطقي للبيانات',
            'حذف المتغيرات المتعارضة',
            'تجاهل التمثيل البياني',
          ],
          correctIndex: 1,
          hint: 'ابحث عن المعيار الأكاديمي المعتمد في معايير AP.',
          explanation: 'تتطلب أسئلة AP تقديم أدلة كمية وتحليل منطقي مترابط.',
        },
        {
          id: `${summary.id}-mcq-2`,
          number: 2,
          topicTag: 'Quantitative Reasoning',
          prompt: `إذا كانت العلاقة f(t) = ${coeff}t + ${k}، فما قيمة معدل التغير الثابت؟`,
          options: [String(k), String(coeff), String(coeff + k), '0'],
          correctIndex: 1,
          hint: 'معدل التغير في الدالة الخطية هو معامل t.',
          explanation: `الميل (معدل التغير) يساوي ${coeff}.`,
        },
        {
          id: `${summary.id}-mcq-3`,
          number: 3,
          topicTag: 'Synthesis & Evidence',
          prompt: 'عند مقارنة مصدرين متعارضين، ما أفضل استراتيجية في قسم التحليل؟',
          options: [
            'رفض المصدرين معاً',
            'توضيح نقاط الالتقاء والاختلاف مع الاستشهاد',
            'نسخ العناوين فقط',
            'الاقتصار على جملة واحدة',
          ],
          correctIndex: 1,
          hint: 'يركز التقييم على الربط بين الأدلة.',
          explanation: 'المقارنة التحليلية توضح التوافق والاختلاف مع الاستشهاد.',
        },
        {
          id: `${summary.id}-mcq-4`,
          number: 4,
          topicTag: 'Precision & Evaluation',
          prompt: `في تجربه (${s}) ارتفعت الدقة من ${k * 10}% إلى ${k * 10 + 15}%. كم بلغت الزيادة المطلقة بالنقاط المئوية؟`,
          options: ['10%', '15%', '25%', '5%'],
          correctIndex: 1,
          hint: 'اطرح القيمة الابتدائية من النهائية.',
          explanation: `${k * 10 + 15}% − ${k * 10}% = 15%.`,
        },
      ]
    : [
        {
          id: `${summary.id}-mcq-1`,
          number: 1,
          topicTag: summary.category,
          prompt: `In ${summary.subjectName}, suppose a rate model satisfies R(t) = ${coeff}t² + ${k}. What is the instantaneous rate R'(t) at t = 2?`,
          options: [String(coeff * 2), String(coeff * 4), String(coeff * 4 + k), String(k)],
          correctIndex: 1,
          hint: `Differentiate ${coeff}t² + ${k} using power rule, then evaluate at t = 2.`,
          explanation: `R'(t) = ${coeff * 2}t, so at t = 2, R'(2) = ${coeff * 4}.`,
        },
        {
          id: `${summary.id}-mcq-2`,
          number: 2,
          topicTag: 'Data & Reasoning',
          prompt: `An experiment in ${summary.subjectName} doubles a primary input while holding other controls constant, causing output to quadruple. Which scaling relationship holds?`,
          options: ['Linear (y ∝ x)', 'Quadratic (y ∝ x²)', 'Logarithmic', 'Constant'],
          correctIndex: 1,
          hint: 'Doubling input (2x) yields (2)² = 4 times output.',
          explanation: 'When doubling input produces 4× output, the relationship is quadratic (y ∝ x²).',
        },
        {
          id: `${summary.id}-mcq-3`,
          number: 3,
          topicTag: 'Conceptual Synthesis',
          prompt: `Which evidence best strengthens an FRQ claim in ${summary.subjectName}?`,
          options: [
            'Unverified personal anecdote',
            'Explicit derivation or cited primary data linked back to the thesis',
            'Repeating the prompt verbatim',
            'Listing formulas without units or reasoning',
          ],
          correctIndex: 1,
          hint: 'AP rubrics reward explicit justification linking evidence to the claim.',
          explanation: 'AP scoring guidelines require explicit justification connecting data/derivation to the thesis.',
        },
        {
          id: `${summary.id}-mcq-4`,
          number: 4,
          topicTag: 'Evaluation',
          prompt: `A linear approximation at x = ${k} estimates y ≈ ${coeff * k + 1}, while the exact value is ${coeff * k + 3}. What is the absolute error |exact − estimate|?`,
          options: ['1', '2', '3', String(k)],
          correctIndex: 1,
          hint: 'Subtract the estimate from the exact value.',
          explanation: `|(${coeff * k + 3}) − (${coeff * k + 1})| = 2.`,
        },
      ];

  const frqRubric: ApFrqRubricItem[] = isArabic
    ? [
        { id: 'r1', points: 2, criterion: 'تحديد الفرضية الرئيسية بوضوح وربطها بالسياق' },
        { id: 'r2', points: 2, criterion: 'دعم التحليل بدليلين كميين أو نصيين صحيحين' },
        { id: 'r3', points: 2, criterion: 'تقديم استنتاج منطقي ومتكامل بدون أخطاء منهجية' },
      ]
    : [
        { id: 'r1', points: 2, criterion: `States an explicit, defensible thesis/model setup for ${summary.subjectName}` },
        { id: 'r2', points: 2, criterion: 'Includes clear quantitative steps, primary evidence, and accurate units/terminology' },
        { id: 'r3', points: 2, criterion: 'Evaluates limitations or boundary conditions in a clear conclusion' },
      ];

  return {
    ...summary,
    mcqQuestions,
    frqPrompt: isArabic
      ? `القسم الثاني (FRQ): اكتب تحليلاً مفصلاً في موضوع (${summary.subjectName}) يوضح العلاقة بين المتغير المستقل والمخرجات، مع خطوات الاستنتاج الكاملة.`
      : `Section II FRQ (${summary.subjectName}): Formulate a complete, step-by-step response analyzing how primary system variables evolve from t = 0 to t = ${k + 2}. Justify every step with formulas or historical/experimental evidence.`,
    frqRubric,
    frqModelSolution: isArabic
      ? `الإجابة النموذجية: ١) تحديد المعطيات والمجال بوضوح. ٢) تطبيق القاعدة الرئيسية خطوة بخطوة مع الوحدات. ٣) التحقق من صحة النتيجة وذكر قيود النموذج.`
      : `Model Solution Checklist: (1) Define boundary variables clearly at t = 0. (2) Show intermediate calculation/evidence using factor ${coeff} and constant ${k}. (3) State the final conclusion with explicit units and scope justification.`,
  };
}

export function filterApMocks(
  mocks: readonly ApMockSummary[],
  opts: {
    category: 'ALL' | ApCategory;
    language: 'ALL' | StudyLanguageCode;
    query: string;
    onlyBookmarked?: boolean;
    bookmarkedIds?: readonly string[];
  },
): ApMockSummary[] {
  const q = opts.query.trim().toLowerCase().replace(/^#/, '');
  const bmSet = new Set(opts.bookmarkedIds ?? []);
  return mocks.filter((m) => {
    if (opts.category !== 'ALL' && m.category !== opts.category) return false;
    if (opts.language !== 'ALL' && m.languageCode !== opts.language) return false;
    if (opts.onlyBookmarked && !bmSet.has(m.id)) return false;
    if (
      q &&
      !m.code.toLowerCase().includes(q) &&
      !String(m.mockNumber).includes(q) &&
      !m.title.toLowerCase().includes(q) &&
      !m.subjectName.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });
}

export function recommendNextApMock(params: {
  currentApScore: number;
  targetApScore: 3 | 4 | 5;
  weakestSection: 'MCQ' | 'FRQ';
  preferredCategory: 'ALL' | ApCategory;
  allMocks: readonly ApMockSummary[];
  completedMockIds: readonly string[];
}): { mock: ApMockSummary; reason: string } {
  const doneSet = new Set(params.completedMockIds);
  const candidate =
    params.allMocks.find(
      (m) =>
        (params.preferredCategory === 'ALL' || m.category === params.preferredCategory) &&
        !doneSet.has(m.id),
    ) ?? params.allMocks[0];

  return {
    mock: candidate,
    reason: `Hozirgi AP baho ${params.currentApScore}/5 · Maqsad ${params.targetApScore}/5. Zaif qism (${params.weakestSection})ni kuchaytirish uchun ${candidate.code} (${candidate.subjectName}) tavsiya etiladi.`,
  };
}

export function buildApGapRoadmap(currentScore: number, targetScore: 3 | 4 | 5): string[] {
  const gap = Math.max(0, targetScore - currentScore);
  if (gap === 0) {
    return [
      `Siz ${targetScore}/5 maqsadiga yetdingiz! Timed FRQ rubrika tekshiruvi bilan 5/5 barqarorligini saqlang.`,
    ];
  }
  return [
    `Maqsadgacha +${gap} ball (${currentScore} → ${targetScore}): Section I MCQ da 75%+ va Section II FRQ da to‘liq rubrika ballini maqsad qiling.`,
    `Har bir FRQ yechimidan so‘ng Rubric Checklist dan foydalanib, qoldirilgan dalillarni AP Mistake Vault ga qo‘shing.`,
    `Miqdoriy va tabiiy fan savollarida o‘rnatilgan kalkulyator orqali birliklarni tekshiring.`,
  ];
}

export function gradeApMockAttempt(params: {
  mock: ApMockFull;
  mode: 'exam' | 'practice';
  mcqAnswers: Record<string, number>;
  frqText: string;
  checkedRubricIds: readonly string[];
}): {
  attempt: ApAttemptRecord;
  domainMistakes: DomainMistakeRecord[];
  globalMistakes: MistakeEntry[];
} {
  let correctMcq = 0;
  const totalMcq = params.mock.mcqQuestions.length;
  const domainMistakes: DomainMistakeRecord[] = [];
  const globalMistakes: MistakeEntry[] = [];

  for (const q of params.mock.mcqQuestions) {
    const picked = params.mcqAnswers[q.id];
    const ok = picked === q.correctIndex;
    if (ok) {
      correctMcq += 1;
    } else {
      const { domainRecord, globalEntry } = createSyncedMistakePair({
        platform: 'ap',
        subject: 'General',
        mockId: params.mock.id,
        mockCode: params.mock.code,
        domain: `${params.mock.subjectName} · ${q.topicTag}`,
        mistakeType: 'Section I MCQ',
        question: q.prompt,
        chosenAnswer: picked !== undefined ? q.options[picked] : 'Belgilanmadi',
        correctAnswer: q.options[q.correctIndex],
        explanation: q.explanation,
      });
      domainMistakes.push(domainRecord);
      globalMistakes.push(globalEntry);
    }
  }

  const mcqPercent = Math.round((correctMcq / Math.max(1, totalMcq)) * 100);
  const words = countTextWords(params.frqText);
  const totalRubricPts = params.mock.frqRubric.reduce((s, r) => s + r.points, 0);
  const earnedRubricPts = params.mock.frqRubric
    .filter((r) => params.checkedRubricIds.includes(r.id))
    .reduce((s, r) => s + r.points, 0);

  const rubricShare = totalRubricPts > 0 ? earnedRubricPts / totalRubricPts : 0;
  const wordBonus = words >= 60 ? 0.25 : words >= 20 ? 0.12 : 0;
  const frqPercent = Math.min(100, Math.round((rubricShare * 0.75 + wordBonus) * 100));

  if (frqPercent < 60) {
    const { domainRecord, globalEntry } = createSyncedMistakePair({
      platform: 'ap',
      subject: 'General',
      mockId: params.mock.id,
      mockCode: params.mock.code,
      domain: `${params.mock.subjectName} · Section II FRQ`,
      mistakeType: 'FRQ Rubric Gap',
      question: params.mock.frqPrompt,
      chosenAnswer: `${words} words (${earnedRubricPts}/${totalRubricPts} rubric pts)`,
      correctAnswer: params.mock.frqModelSolution,
      explanation: 'FRQ javobida barcha rubrika bandlari va dalillar to‘liq yoritilishi kerak.',
    });
    domainMistakes.push(domainRecord);
    globalMistakes.push(globalEntry);
  }

  const composite = mcqPercent * 0.55 + frqPercent * 0.45;
  const apScore: 1 | 2 | 3 | 4 | 5 =
    composite >= 82 ? 5 : composite >= 68 ? 4 : composite >= 52 ? 3 : composite >= 36 ? 2 : 1;

  const xpEarned =
    params.mode === 'exam'
      ? params.mock.xpReward
      : Math.max(40, Math.round(params.mock.xpReward * 0.65));

  return {
    attempt: {
      id: `ap-att-${Date.now()}`,
      mockId: params.mock.id,
      mockCode: params.mock.code,
      mockTitle: params.mock.title,
      category: params.mock.category,
      mode: params.mode,
      dateIso: new Date().toISOString().slice(0, 10),
      apScore,
      mcqPercent,
      frqPercent,
      correctMcq,
      totalMcq,
      xpEarned,
    },
    domainMistakes,
    globalMistakes,
  };
}
