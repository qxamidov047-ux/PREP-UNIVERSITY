import {
  resolveTextDirection,
  STUDY_LANGUAGE_TRACKS,
  type StudyLanguageCode,
} from './communityExperienceEngine';
import {
  createSyncedMistakePair,
  formatNumberedCode,
  isNumericAnswerMatch,
  type DomainMistakeRecord,
} from './examMockShared';
import type { MistakeEntry } from './learningHubEngine';

export type StemPlatformKind = 'math' | 'science';
export type StemDifficulty = 'Foundation' | 'Intermediate' | 'Advanced';

export const MATH_DOMAINS = [
  'Algebra',
  'Geometry & Trigonometry',
  'Functions & Precalculus',
  'Statistics & Probability',
  'Calculus & Advanced Math',
  'Word Problems & Number Theory',
] as const;

export const SCIENCE_DISCIPLINES = [
  'Biology',
  'Chemistry',
  'Physics',
  'Earth & Environmental Science',
  'Lab & Data Interpretation',
] as const;

export interface StemQuestionItem {
  id: string;
  number: number;
  partLabel: 'Part I: Concepts & Formulas' | 'Part II: Quantitative & Applied';
  domain: string;
  answerType: 'mcq' | 'numeric';
  formulaOrData?: string;
  prompt: string;
  options?: readonly string[];
  correctIndex?: number;
  expectedNumeric?: string;
  unitLabel?: string;
  hint: string;
  explanation: string;
}

export interface StemMockSummary {
  id: string;
  kind: StemPlatformKind;
  mockNumber: number;
  code: string;
  title: string;
  domain: string;
  difficulty: StemDifficulty;
  languageCode: StudyLanguageCode;
  durationMinutes: number;
  xpReward: number;
  isCustom?: boolean;
}

export interface StemMockFull extends StemMockSummary {
  questions: readonly StemQuestionItem[];
}

export interface StemAttemptRecord {
  id: string;
  kind: StemPlatformKind;
  mockId: string;
  mockCode: string;
  mockTitle: string;
  domain: string;
  mode: 'exam' | 'practice';
  dateIso: string;
  scorePercent: number;
  scaledScore: number; // e.g., 0..1000
  correctCount: number;
  totalQuestions: number;
  xpEarned: number;
}

export const STEM_TOTAL_MOCKS = 1000;
export const MATH_CUSTOM_MOCKS_KEY = 'ios27_math_custom_mocks_v1';
export const MATH_ATTEMPTS_KEY = 'ios27_math_attempts_v1';
export const MATH_BOOKMARKS_KEY = 'ios27_math_bookmarks_v1';
export const MATH_MISTAKES_KEY = 'ios27_math_mistakes_v1';

export const SCIENCE_CUSTOM_MOCKS_KEY = 'ios27_science_custom_mocks_v1';
export const SCIENCE_ATTEMPTS_KEY = 'ios27_science_attempts_v1';
export const SCIENCE_BOOKMARKS_KEY = 'ios27_science_bookmarks_v1';
export const SCIENCE_MISTAKES_KEY = 'ios27_science_mistakes_v1';

const DIFFICULTIES: readonly StemDifficulty[] = ['Foundation', 'Intermediate', 'Advanced'];

export const INITIAL_MATH_ATTEMPTS: readonly StemAttemptRecord[] = [
  {
    id: 'math-att-1',
    kind: 'math',
    mockId: 'math-mock-0001',
    mockCode: '#0001',
    mockTitle: 'Math #0001 — Algebra',
    domain: 'Algebra',
    mode: 'practice',
    dateIso: '2026-12-04',
    scorePercent: 75,
    scaledScore: 750,
    correctCount: 3,
    totalQuestions: 4,
    xpEarned: 70,
  },
  {
    id: 'math-att-2',
    kind: 'math',
    mockId: 'math-mock-0005',
    mockCode: '#0005',
    mockTitle: 'Math #0005 — Calculus & Advanced Math',
    domain: 'Calculus & Advanced Math',
    mode: 'exam',
    dateIso: '2026-12-09',
    scorePercent: 100,
    scaledScore: 1000,
    correctCount: 4,
    totalQuestions: 4,
    xpEarned: 115,
  },
];

export const INITIAL_SCIENCE_ATTEMPTS: readonly StemAttemptRecord[] = [
  {
    id: 'sci-att-1',
    kind: 'science',
    mockId: 'science-mock-0001',
    mockCode: '#0001',
    mockTitle: 'Science #0001 — Biology',
    domain: 'Biology',
    mode: 'practice',
    dateIso: '2026-12-04',
    scorePercent: 75,
    scaledScore: 750,
    correctCount: 3,
    totalQuestions: 4,
    xpEarned: 70,
  },
  {
    id: 'sci-att-2',
    kind: 'science',
    mockId: 'science-mock-0003',
    mockCode: '#0003',
    mockTitle: 'Science #0003 — Physics',
    domain: 'Physics',
    mode: 'exam',
    dateIso: '2026-12-09',
    scorePercent: 100,
    scaledScore: 1000,
    correctCount: 4,
    totalQuestions: 4,
    xpEarned: 115,
  },
];

export function buildStemMockSummary(kind: StemPlatformKind, num: number): StemMockSummary {
  const n = Math.max(1, Math.min(STEM_TOTAL_MOCKS, Math.floor(num)));
  const domains = kind === 'math' ? MATH_DOMAINS : SCIENCE_DISCIPLINES;
  const domain = domains[(n - 1) % domains.length];
  const difficulty = DIFFICULTIES[(n - 1) % DIFFICULTIES.length];
  const languageCode = STUDY_LANGUAGE_TRACKS[(n - 1) % STUDY_LANGUAGE_TRACKS.length].code;
  const code = formatNumberedCode(n);

  return {
    id: `${kind}-mock-${String(n).padStart(4, '0')}`,
    kind,
    mockNumber: n,
    code,
    title: `${kind === 'math' ? 'Math' : 'Science'} ${code} — ${domain} (${difficulty})`,
    domain,
    difficulty,
    languageCode,
    durationMinutes: 60,
    xpReward: difficulty === 'Advanced' ? 120 : difficulty === 'Intermediate' ? 105 : 90,
  };
}

const stemCache: Partial<Record<StemPlatformKind, StemMockSummary[]>> = {};

export function getAllStemMocks(kind: StemPlatformKind): readonly StemMockSummary[] {
  if (!stemCache[kind]) {
    stemCache[kind] = Array.from({ length: STEM_TOTAL_MOCKS }, (_, idx) =>
      buildStemMockSummary(kind, idx + 1),
    );
  }
  return stemCache[kind]!;
}

export function resolveStemDirection(lang: StudyLanguageCode, sample = ''): 'ltr' | 'rtl' {
  if (lang === 'SA') return 'rtl';
  return resolveTextDirection(lang, sample);
}

export function generateStemMockFull(summary: StemMockSummary): StemMockFull {
  const s = summary.mockNumber;
  const a = 2 + (s % 5);
  const b = 3 + (s % 6);
  const c = 4 + (s % 7);
  const isArabic = summary.languageCode === 'SA';

  if (summary.kind === 'math') {
    const derivVal = 2 * a * b;
    const hypSq = 3 * 3 + 4 * 4;
    const questions: StemQuestionItem[] = isArabic
      ? [
          {
            id: `${summary.id}-q1`,
            number: 1,
            partLabel: 'Part I: Concepts & Formulas',
            domain: summary.domain,
            answerType: 'mcq',
            formulaOrData: `f(x) = ${a}x² + ${c}x − ${b}`,
            prompt: `ما قيمة المشتقة الأولى f'(${b}) للدالة التربيعية المعطاة؟`,
            options: [
              String(derivVal),
              String(derivVal + c),
              String(a * b + c),
              String(derivVal - b),
            ],
            correctIndex: 1,
            hint: `احسب f'(x) = ${2 * a}x + ${c} ثم عوض x = ${b}.`,
            explanation: `f'(${b}) = ${2 * a}(${b}) + ${c} = ${derivVal + c}.`,
          },
          {
            id: `${summary.id}-q2`,
            number: 2,
            partLabel: 'Part I: Concepts & Formulas',
            domain: 'Geometry & Trigonometry',
            answerType: 'mcq',
            formulaOrData: `sin²(θ) + cos²(θ) = 1 | Δx = 3a, Δy = 4a`,
            prompt: `مثلث قائم الزاوية ضلعاه ${3 * a} و ${4 * a}. ما طول الوتر؟`,
            options: [String(5 * a), String(7 * a), String(Math.round(Math.sqrt(hypSq) * a) + 2), String(6 * a)],
            correctIndex: 0,
            hint: 'استخدم نظرية فيثاغورس (3 : 4 : 5).',
            explanation: `√((${3 * a})² + (${4 * a})²) = ${5 * a}.`,
          },
          {
            id: `${summary.id}-q3`,
            number: 3,
            partLabel: 'Part II: Quantitative & Applied',
            domain: summary.domain,
            answerType: 'numeric',
            formulaOrData: `${a}x + ${b} = ${a * c + b}`,
            prompt: 'أوجد القيمة العددية الدقيقة للمتغير x (اكتب الرقم فقط):',
            expectedNumeric: String(c),
            hint: `اطرح ${b} من الطرفين ثم اقسم على ${a}.`,
            explanation: `${a}x = ${a * c} ⇒ x = ${c}.`,
          },
          {
            id: `${summary.id}-q4`,
            number: 4,
            partLabel: 'Part II: Quantitative & Applied',
            domain: 'Statistics & Probability',
            answerType: 'numeric',
            formulaOrData: `المجموعة: {${a}, ${a + 2}, ${a + 4}, ${a + 6}}`,
            prompt: 'ما المتوسط الحسابي (Mean) للمجموعة المعطاة؟',
            expectedNumeric: String(a + 3),
            hint: 'اجمع القيم الأربع ثم اقسم على 4.',
            explanation: `(${4 * a + 12}) / 4 = ${a + 3}.`,
          },
        ]
      : [
          {
            id: `${summary.id}-q1`,
            number: 1,
            partLabel: 'Part I: Concepts & Formulas',
            domain: summary.domain,
            answerType: 'mcq',
            formulaOrData: `f(x) = ${a}x² + ${c}x − ${b}`,
            prompt: `Compute the derivative f'(${b}) for the quadratic function above.`,
            options: [
              String(derivVal),
              String(derivVal + c),
              String(a * b + c),
              String(derivVal - 2),
            ],
            correctIndex: 1,
            hint: `f'(x) = ${2 * a}x + ${c}. Plug in x = ${b}.`,
            explanation: `f'(${b}) = ${2 * a}(${b}) + ${c} = ${derivVal + c}.`,
          },
          {
            id: `${summary.id}-q2`,
            number: 2,
            partLabel: 'Part I: Concepts & Formulas',
            domain: 'Geometry & Trigonometry',
            answerType: 'mcq',
            formulaOrData: `Right triangle legs: ${3 * a} cm and ${4 * a} cm`,
            prompt: 'Find the exact length of the hypotenuse.',
            options: [String(5 * a), String(7 * a), String(6 * a), String(5 * a + 3)],
            correctIndex: 0,
            hint: 'Apply the 3-4-5 Pythagorean triple scaled by ' + a + '.',
            explanation: `√((${3 * a})² + (${4 * a})²) = ${5 * a} cm.`,
          },
          {
            id: `${summary.id}-q3`,
            number: 3,
            partLabel: 'Part II: Quantitative & Applied',
            domain: summary.domain,
            answerType: 'numeric',
            formulaOrData: `${a}x + ${b} = ${a * c + b}`,
            prompt: 'Solve for exact numeric value of x:',
            expectedNumeric: String(c),
            hint: `Subtract ${b}, then divide by ${a}.`,
            explanation: `${a}x = ${a * c}, so x = ${c}.`,
          },
          {
            id: `${summary.id}-q4`,
            number: 4,
            partLabel: 'Part II: Quantitative & Applied',
            domain: 'Statistics & Probability',
            answerType: 'numeric',
            formulaOrData: `Dataset = [${a}, ${a + 2}, ${a + 4}, ${a + 6}]`,
            prompt: 'Calculate the arithmetic mean of the dataset:',
            expectedNumeric: String(a + 3),
            hint: 'Sum all 4 elements and divide by 4.',
            explanation: `Sum = ${4 * a + 12}; Mean = ${a + 3}.`,
          },
        ];

    return { ...summary, questions };
  }

  // Science questions (Biology, Chemistry, Physics, Earth Science, Lab & Data)
  const mass = 2 + (s % 6);
  const accel = 4 + (s % 5);
  const force = mass * accel;
  const moles = 2 + (s % 4);
  const molarMass = 18; // H2O

  const questions: StemQuestionItem[] = isArabic
    ? [
        {
          id: `${summary.id}-q1`,
          number: 1,
          partLabel: 'Part I: Concepts & Formulas',
          domain: 'Physics',
          answerType: 'mcq',
          formulaOrData: `F = m · a | m = ${mass} kg, a = ${accel} m/s²`,
          prompt: 'احسب مقدار القوة المحصلة المؤثرة في الجسم بوحدة النيوتن (N):',
          options: [String(force - 4), String(force), String(force + 6), String(mass + accel)],
          correctIndex: 1,
          hint: 'اضرب الكتلة في التسارع.',
          explanation: `F = ${mass} × ${accel} = ${force} N.`,
        },
        {
          id: `${summary.id}-q2`,
          number: 2,
          partLabel: 'Part I: Concepts & Formulas',
          domain: 'Biology',
          answerType: 'mcq',
          formulaOrData: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP',
          prompt: 'ما العضية الخلوية المسؤولة أساساً عن إنتاج ATP أثناء التنفس الهوائي؟',
          options: ['الريبوسوم', 'الميتوكوندريا', 'الجدار الخلوي', 'جهاز غولجي'],
          correctIndex: 1,
          hint: 'تُعرف بمحطة الطاقة في الخلية.',
          explanation: 'الميتوكوندريا هي موقع إنتاج الطاقة ATP في التنفس الهوائي.',
        },
        {
          id: `${summary.id}-q3`,
          number: 3,
          partLabel: 'Part II: Quantitative & Applied',
          domain: 'Chemistry',
          answerType: 'numeric',
          formulaOrData: `n = m / M | n(H₂O) = ${moles} mol, M(H₂O) = 18 g/mol`,
          prompt: 'احسب الكتلة m لعينة الماء بوحدة الغرام (g):',
          expectedNumeric: String(moles * molarMass),
          unitLabel: 'g',
          hint: 'اضرب عدد المولات n في الكتلة المولية 18.',
          explanation: `m = ${moles} × 18 = ${moles * molarMass} g.`,
        },
        {
          id: `${summary.id}-q4`,
          number: 4,
          partLabel: 'Part II: Quantitative & Applied',
          domain: 'Lab & Data Interpretation',
          answerType: 'numeric',
          formulaOrData: `جدول التجربة: T1 = 20°C (${a * 10} mL), T2 = 40°C (${a * 10 + 16} mL)`,
          prompt: 'ما معدل الزيادة الحجمية الكلي بالـ mL بين درجتي الحرارة T1 و T2؟',
          expectedNumeric: '16',
          unitLabel: 'mL',
          hint: 'اطرح الحجم الأول من الحجم الثاني.',
          explanation: `${a * 10 + 16} − ${a * 10} = 16 mL.`,
        },
      ]
    : [
        {
          id: `${summary.id}-q1`,
          number: 1,
          partLabel: 'Part I: Concepts & Formulas',
          domain: 'Physics',
          answerType: 'mcq',
          formulaOrData: `F = m · a | m = ${mass} kg, a = ${accel} m/s²`,
          prompt: 'Calculate the net force acting on the object (in Newtons):',
          options: [String(force - 3), String(force), String(force + 5), String(mass + accel)],
          correctIndex: 1,
          hint: 'Multiply mass m by acceleration a.',
          explanation: `F = ${mass} kg × ${accel} m/s² = ${force} N.`,
        },
        {
          id: `${summary.id}-q2`,
          number: 2,
          partLabel: 'Part I: Concepts & Formulas',
          domain: 'Biology',
          answerType: 'mcq',
          formulaOrData: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP',
          prompt: 'Which organelle is the primary site of aerobic ATP synthesis in eukaryotic cells?',
          options: ['Ribosome', 'Mitochondrion', 'Cell wall', 'Lysosome'],
          correctIndex: 1,
          hint: 'Known as the powerhouse of the cell.',
          explanation: 'Mitochondria carry out the citric acid cycle and oxidative phosphorylation to generate ATP.',
        },
        {
          id: `${summary.id}-q3`,
          number: 3,
          partLabel: 'Part II: Quantitative & Applied',
          domain: 'Chemistry',
          answerType: 'numeric',
          formulaOrData: `n = m / M | n(H₂O) = ${moles} mol, M(H₂O) = 18 g/mol`,
          prompt: 'Calculate the exact mass m of water in grams (g):',
          expectedNumeric: String(moles * molarMass),
          unitLabel: 'g',
          hint: 'm = n × M = ' + moles + ' × 18.',
          explanation: `m = ${moles} × 18 = ${moles * molarMass} g.`,
        },
        {
          id: `${summary.id}-q4`,
          number: 4,
          partLabel: 'Part II: Quantitative & Applied',
          domain: 'Lab & Data Interpretation',
          answerType: 'numeric',
          formulaOrData: `Lab Table: Trial 1 = ${a * 10} mL @ 20°C | Trial 2 = ${a * 10 + 16} mL @ 40°C`,
          prompt: 'What is the total gas volume increase (in mL) from Trial 1 to Trial 2?',
          expectedNumeric: '16',
          unitLabel: 'mL',
          hint: 'Subtract Trial 1 volume from Trial 2 volume.',
          explanation: `${a * 10 + 16} − ${a * 10} = 16 mL.`,
        },
      ];

  return { ...summary, questions };
}

export function filterStemMocks(
  mocks: readonly StemMockSummary[],
  opts: {
    domain: string;
    difficulty: 'ALL' | StemDifficulty;
    language: 'ALL' | StudyLanguageCode;
    query: string;
    onlyBookmarked?: boolean;
    bookmarkedIds?: readonly string[];
  },
): StemMockSummary[] {
  const q = opts.query.trim().toLowerCase().replace(/^#/, '');
  const bmSet = new Set(opts.bookmarkedIds ?? []);
  return mocks.filter((m) => {
    if (opts.domain !== 'ALL' && m.domain !== opts.domain) return false;
    if (opts.difficulty !== 'ALL' && m.difficulty !== opts.difficulty) return false;
    if (opts.language !== 'ALL' && m.languageCode !== opts.language) return false;
    if (opts.onlyBookmarked && !bmSet.has(m.id)) return false;
    if (
      q &&
      !m.code.toLowerCase().includes(q) &&
      !String(m.mockNumber).includes(q) &&
      !m.title.toLowerCase().includes(q) &&
      !m.domain.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });
}

export function recommendNextStemMock(params: {
  kind: StemPlatformKind;
  currentPercent: number;
  targetPercent: number;
  weakestDomain: string;
  allMocks: readonly StemMockSummary[];
  completedMockIds: readonly string[];
}): { mock: StemMockSummary; reason: string } {
  const desiredDiff: StemDifficulty =
    params.targetPercent >= 90 ? 'Advanced' : params.targetPercent >= 75 ? 'Intermediate' : 'Foundation';

  const doneSet = new Set(params.completedMockIds);
  const candidate =
    params.allMocks.find(
      (m) => m.domain === params.weakestDomain && m.difficulty === desiredDiff && !doneSet.has(m.id),
    ) ??
    params.allMocks.find((m) => m.domain === params.weakestDomain && !doneSet.has(m.id)) ??
    params.allMocks[0];

  return {
    mock: candidate,
    reason: `Hozirgi natija ${params.currentPercent}% (Maqsad ${params.targetPercent}%). Eng zaif yo‘nalish "${params.weakestDomain}" uchun ${candidate.code} (${candidate.difficulty}) tavsiya etiladi.`,
  };
}

export function buildStemGapRoadmap(
  kind: StemPlatformKind,
  currentPercent: number,
  targetPercent: number,
  weakestDomain: string,
): string[] {
  const gap = Math.max(0, targetPercent - currentPercent);
  if (gap === 0) {
    return [
      `Siz ${targetPercent}% maqsadiga yetdingiz! Advanced darajadagi vaqtli mocklar bilan aniqlikni saqlang.`,
    ];
  }
  return [
    `Maqsadgacha +${gap}%: "${weakestDomain}" bo‘yicha haftasiga 2 ta ${kind === 'math' ? 'Math' : 'Science'} Mock ishlang.`,
    `Hisoblash savollarida o‘rnatilgan ilmiy kalkulyator va qoralama (scratchpad) dan foydalanib qadam-baqadam tekshiring.`,
    `Mistake Vault ga tushgan xatolarni bir bosishda qayta yechib, natijani barqarorlashtiring.`,
  ];
}

export function gradeStemMockAttempt(params: {
  mock: StemMockFull;
  mode: 'exam' | 'practice';
  mcqAnswers: Record<string, number>;
  numericAnswers: Record<string, string>;
}): {
  attempt: StemAttemptRecord;
  domainMistakes: DomainMistakeRecord[];
  globalMistakes: MistakeEntry[];
} {
  let correctCount = 0;
  const totalQuestions = params.mock.questions.length;
  const domainMistakes: DomainMistakeRecord[] = [];
  const globalMistakes: MistakeEntry[] = [];

  for (const q of params.mock.questions) {
    let ok = false;
    let chosenLabel = 'Kiritilmadi';
    let correctLabel = '';

    if (q.answerType === 'mcq' && q.options && q.correctIndex !== undefined) {
      const picked = params.mcqAnswers[q.id];
      ok = picked === q.correctIndex;
      chosenLabel = picked !== undefined ? q.options[picked] : 'Belgilanmadi';
      correctLabel = q.options[q.correctIndex];
    } else if (q.answerType === 'numeric' && q.expectedNumeric !== undefined) {
      const typed = params.numericAnswers[q.id] ?? '';
      ok = isNumericAnswerMatch(typed, q.expectedNumeric);
      chosenLabel = typed.trim() || 'Kiritilmadi';
      correctLabel = q.unitLabel ? `${q.expectedNumeric} ${q.unitLabel}` : q.expectedNumeric;
    }

    if (ok) {
      correctCount += 1;
    } else {
      const { domainRecord, globalEntry } = createSyncedMistakePair({
        platform: params.mock.kind,
        subject: params.mock.kind === 'math' ? 'Math' : 'General',
        mockId: params.mock.id,
        mockCode: params.mock.code,
        domain: q.domain,
        mistakeType: q.answerType === 'numeric' ? 'Calculation / Unit' : 'Concept / Formula',
        question: q.prompt,
        chosenAnswer: chosenLabel,
        correctAnswer: correctLabel,
        explanation: q.explanation,
      });
      domainMistakes.push(domainRecord);
      globalMistakes.push(globalEntry);
    }
  }

  const scorePercent = Math.round((correctCount / Math.max(1, totalQuestions)) * 100);
  const scaledScore = scorePercent * 10;
  const xpEarned =
    params.mode === 'exam'
      ? params.mock.xpReward
      : Math.max(35, Math.round(params.mock.xpReward * 0.65));

  return {
    attempt: {
      id: `${params.mock.kind}-att-${Date.now()}`,
      kind: params.mock.kind,
      mockId: params.mock.id,
      mockCode: params.mock.code,
      mockTitle: params.mock.title,
      domain: params.mock.domain,
      mode: params.mode,
      dateIso: new Date().toISOString().slice(0, 10),
      scorePercent,
      scaledScore,
      correctCount,
      totalQuestions,
      xpEarned,
    },
    domainMistakes,
    globalMistakes,
  };
}
