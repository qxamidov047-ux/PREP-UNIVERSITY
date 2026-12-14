import {
  formatNumberedCode,
  isNumericAnswerMatch,
  createSyncedMistakePair,
  type DomainMistakeRecord,
} from './examMockShared';
import type { MistakeEntry } from './learningHubEngine';

export type SatSectionType = 'rw' | 'math';
export type SatModuleId = 'rw-1' | 'rw-2' | 'math-1' | 'math-2';
export type SatRoutingTier = 'Standard' | 'Harder (Adaptive Boost)';

export const SAT_DOMAINS = [
  'Craft & Structure',
  'Information & Ideas',
  'Standard English Conventions',
  'Expression of Ideas',
  'Algebra',
  'Advanced Math',
  'Problem Solving & Data Analysis',
  'Geometry & Trigonometry',
] as const;

export type SatDomain = (typeof SAT_DOMAINS)[number];

export interface SatQuestionItem {
  id: string;
  moduleId: SatModuleId;
  section: SatSectionType;
  domain: SatDomain;
  number: number;
  answerType: 'mcq' | 'spr';
  passage?: string;
  prompt: string;
  options?: readonly string[];
  correctIndex?: number;
  expectedNumeric?: string;
  hint: string;
  explanation: string;
}

export interface SatMockSummary {
  id: string;
  mockNumber: number;
  code: string;
  title: string;
  topic: string;
  targetRange: '1050–1240' | '1250–1420' | '1430–1600';
  rwFocusDomain: SatDomain;
  mathFocusDomain: SatDomain;
  durationMinutes: number;
  xpReward: number;
  isCustom?: boolean;
}

export interface SatMockFull extends SatMockSummary {
  questions: readonly SatQuestionItem[];
}

export interface SatAttemptRecord {
  id: string;
  mockId: string;
  mockCode: string;
  mockTitle: string;
  mode: 'exam' | 'practice';
  dateIso: string;
  totalScore: number; // 400..1600
  rwScore: number; // 200..800
  mathScore: number; // 200..800
  rwRouting: SatRoutingTier;
  mathRouting: SatRoutingTier;
  correctCount: number;
  totalQuestions: number;
  xpEarned: number;
}

export const SAT_TOTAL_MOCKS = 1000;
export const SAT_CUSTOM_MOCKS_KEY = 'ios27_sat_custom_mocks_v1';
export const SAT_ATTEMPTS_KEY = 'ios27_sat_attempts_v1';
export const SAT_BOOKMARKS_KEY = 'ios27_sat_bookmarks_v1';
export const SAT_MISTAKES_KEY = 'ios27_sat_mistakes_v1';

const SAT_TOPICS = [
  'Urban Transit & Linear Optimization',
  'Botanical Genetics & Statistical Inference',
  '19th-Century Literature & Rhetorical Synthesis',
  'Microeconomics Supply Curves & Quadratic Models',
  'Exoplanet Spectroscopy & Data Interpretation',
  'Civic Policy Essays & Exponential Functions',
  'Renaissance Architecture & Circle Geometry',
  'Neuroscience Memory Studies & Grammar Precision',
  'Climate Hydrology & Rate-of-Change Analysis',
  'Digital Journalism & System of Equations',
] as const;

const SAT_RANGES: ReadonlyArray<SatMockSummary['targetRange']> = [
  '1050–1240',
  '1250–1420',
  '1430–1600',
];

export const INITIAL_SAT_ATTEMPTS: readonly SatAttemptRecord[] = [
  {
    id: 'sat-att-1',
    mockId: 'sat-mock-0001',
    mockCode: '#0001',
    mockTitle: 'SAT Mock #0001 — Urban Transit & Linear Optimization',
    mode: 'practice',
    dateIso: '2026-12-01',
    totalScore: 1320,
    rwScore: 640,
    mathScore: 680,
    rwRouting: 'Standard',
    mathRouting: 'Harder (Adaptive Boost)',
    correctCount: 6,
    totalQuestions: 8,
    xpEarned: 80,
  },
  {
    id: 'sat-att-2',
    mockId: 'sat-mock-0018',
    mockCode: '#0018',
    mockTitle: 'SAT Mock #0018 — Microeconomics Supply Curves & Quadratic Models',
    mode: 'exam',
    dateIso: '2026-12-07',
    totalScore: 1440,
    rwScore: 700,
    mathScore: 740,
    rwRouting: 'Harder (Adaptive Boost)',
    mathRouting: 'Harder (Adaptive Boost)',
    correctCount: 7,
    totalQuestions: 8,
    xpEarned: 130,
  },
];

export function buildSatMockSummary(num: number): SatMockSummary {
  const n = Math.max(1, Math.min(SAT_TOTAL_MOCKS, Math.floor(num)));
  const topic = SAT_TOPICS[(n - 1) % SAT_TOPICS.length];
  const targetRange = SAT_RANGES[(n - 1) % SAT_RANGES.length];
  const rwFocusDomain = SAT_DOMAINS[(n - 1) % 4];
  const mathFocusDomain = SAT_DOMAINS[4 + ((n - 1) % 4)];
  const code = formatNumberedCode(n);

  return {
    id: `sat-mock-${String(n).padStart(4, '0')}`,
    mockNumber: n,
    code,
    title: `SAT Mock ${code} — ${topic}`,
    topic,
    targetRange,
    rwFocusDomain,
    mathFocusDomain,
    durationMinutes: 134,
    xpReward: 130,
  };
}

let cachedSatMocks: SatMockSummary[] | null = null;

export function getAllSatMocks(): readonly SatMockSummary[] {
  if (!cachedSatMocks) {
    cachedSatMocks = Array.from({ length: SAT_TOTAL_MOCKS }, (_, idx) =>
      buildSatMockSummary(idx + 1),
    );
  }
  return cachedSatMocks;
}

export function generateSatMockFull(
  summary: SatMockSummary,
  adaptiveHardMath = false,
  adaptiveHardRw = false,
): SatMockFull {
  const s = summary.mockNumber;
  const slope = 2 + (s % 4);
  const intercept = 3 + (s % 7);
  const xTarget = 4 + (s % 5);
  const yVal = slope * xTarget + intercept;
  const radius = 3 + (s % 6);
  const pct = 15 + (s % 25);

  const rw2Difficulty = adaptiveHardRw ? 'Harder Module 2' : 'Standard Module 2';
  const math2Difficulty = adaptiveHardMath ? 'Harder Module 2' : 'Standard Module 2';

  const questions: SatQuestionItem[] = [
    {
      id: `${summary.id}-rw1-q1`,
      moduleId: 'rw-1',
      section: 'rw',
      domain: 'Craft & Structure',
      number: 1,
      answerType: 'mcq',
      passage: `Researchers studying ${summary.topic} noted that early blueprints seemed overly complex, yet field engineers found the final protocol remarkably clear and practical.`,
      prompt: 'Which choice completes the text with the most logical and precise word?',
      options: ['lucid', 'obsolete', 'arbitrary', 'tentative'],
      correctIndex: 0,
      hint: 'Look for a synonym matching "clear and practical".',
      explanation: '"Lucid" means clear and easy to understand, contrasting with "overly complex".',
    },
    {
      id: `${summary.id}-rw1-q2`,
      moduleId: 'rw-1',
      section: 'rw',
      domain: 'Standard English Conventions',
      number: 2,
      answerType: 'mcq',
      prompt: `After reviewing ${pct} datasets on ${summary.topic}, the lead analyst, along with two lab assistants, ______ ready to publish the findings.`,
      options: ['are', 'were', 'is', 'have been'],
      correctIndex: 2,
      hint: 'Ignore the parenthetical "along with two lab assistants" and check singular subject "analyst".',
      explanation: 'The singular subject "the lead analyst" requires the singular verb "is".',
    },
    {
      id: `${summary.id}-rw2-q1`,
      moduleId: 'rw-2',
      section: 'rw',
      domain: 'Information & Ideas',
      number: 3,
      answerType: 'mcq',
      passage: `[${rw2Difficulty}] Longitudinal records indicate a ${pct}% drop in error rates only when teams pair automated sensors with weekly human audits.`,
      prompt: 'Which statement is best supported by the text?',
      options: [
        'Automated sensors alone eliminate every error.',
        'Combining sensors with regular human audits produces the measured improvement.',
        'Weekly audits increase error rates by 25%.',
        'Error rates cannot be tracked longitudinally.',
      ],
      correctIndex: 1,
      hint: 'Pay attention to the phrase "only when teams pair...".',
      explanation: 'The passage specifies both sensors and weekly human audits together produce the improvement.',
    },
    {
      id: `${summary.id}-rw2-q2`,
      moduleId: 'rw-2',
      section: 'rw',
      domain: 'Expression of Ideas',
      number: 4,
      answerType: 'mcq',
      prompt: 'A student wants to emphasize a contrast between projected costs and actual savings. Which transition works best?',
      options: ['Similarly,', 'Consequently,', 'Nevertheless,', 'For instance,'],
      correctIndex: 2,
      hint: 'Pick a transition that signals contrast.',
      explanation: '"Nevertheless," clearly introduces a contrast between high projected costs and actual savings.',
    },
    {
      id: `${summary.id}-m1-q1`,
      moduleId: 'math-1',
      section: 'math',
      domain: 'Algebra',
      number: 5,
      answerType: 'mcq',
      prompt: `A linear model for ${summary.topic} follows f(x) = ${slope}x + ${intercept}. What is f(${xTarget})?`,
      options: [String(yVal - 3), String(yVal), String(yVal + 4), String(yVal + 8)],
      correctIndex: 1,
      hint: `Substitute x = ${xTarget} into ${slope}x + ${intercept}.`,
      explanation: `f(${xTarget}) = ${slope}(${xTarget}) + ${intercept} = ${yVal}.`,
    },
    {
      id: `${summary.id}-m1-q2`,
      moduleId: 'math-1',
      section: 'math',
      domain: 'Problem Solving & Data Analysis',
      number: 6,
      answerType: 'spr',
      prompt: `SPR (Student-Produced Response): If an energy budget of 200 units increases by ${pct}%, what is the new total (type exact number)?`,
      expectedNumeric: String(200 + 2 * pct),
      hint: `Calculate 200 × (1 + ${pct}/100).`,
      explanation: `${pct}% of 200 is ${2 * pct}, so 200 + ${2 * pct} = ${200 + 2 * pct}.`,
    },
    {
      id: `${summary.id}-m2-q1`,
      moduleId: 'math-2',
      section: 'math',
      domain: 'Advanced Math',
      number: 7,
      answerType: 'mcq',
      prompt: `[${math2Difficulty}] What is the sum of the solutions to (x - ${slope})(x - ${intercept}) = 0?`,
      options: [
        String(slope * intercept),
        String(slope + intercept),
        String(Math.abs(slope - intercept)),
        String(slope + intercept + 2),
      ],
      correctIndex: 1,
      hint: 'Find both roots directly from the factored quadratic.',
      explanation: `The roots are x = ${slope} and x = ${intercept}; their sum is ${slope + intercept}.`,
    },
    {
      id: `${summary.id}-m2-q2`,
      moduleId: 'math-2',
      section: 'math',
      domain: 'Geometry & Trigonometry',
      number: 8,
      answerType: 'spr',
      prompt: `SPR: A circular sensor hub has equation (x - 2)² + (y + 5)² = ${radius * radius}. What is the radius r (type exact integer)?`,
      expectedNumeric: String(radius),
      hint: 'In (x - h)² + (y - k)² = r², take √(right-hand side).',
      explanation: `r² = ${radius * radius}, so r = ${radius}.`,
    },
  ];

  return {
    ...summary,
    questions,
  };
}

export function filterSatMocks(
  mocks: readonly SatMockSummary[],
  opts: {
    range: 'ALL' | SatMockSummary['targetRange'];
    domain: 'ALL' | SatDomain;
    query: string;
    onlyBookmarked?: boolean;
    bookmarkedIds?: readonly string[];
  },
): SatMockSummary[] {
  const q = opts.query.trim().toLowerCase().replace(/^#/, '');
  const bmSet = new Set(opts.bookmarkedIds ?? []);
  return mocks.filter((m) => {
    if (opts.range !== 'ALL' && m.targetRange !== opts.range) return false;
    if (
      opts.domain !== 'ALL' &&
      m.rwFocusDomain !== opts.domain &&
      m.mathFocusDomain !== opts.domain
    ) {
      return false;
    }
    if (opts.onlyBookmarked && !bmSet.has(m.id)) return false;
    if (
      q &&
      !m.code.toLowerCase().includes(q) &&
      !String(m.mockNumber).includes(q) &&
      !m.title.toLowerCase().includes(q) &&
      !m.topic.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });
}

export function computeSatAdaptiveRouting(
  module1Correct: number,
  module1Total: number,
): SatRoutingTier {
  return module1Correct >= Math.ceil(module1Total * 0.5)
    ? 'Harder (Adaptive Boost)'
    : 'Standard';
}

export function recommendNextSatMock(params: {
  currentRw: number;
  currentMath: number;
  targetTotal: number;
  allMocks: readonly SatMockSummary[];
  completedMockIds: readonly string[];
  weakestDomain?: SatDomain;
}): { mock: SatMockSummary; weakestSection: 'Reading & Writing' | 'Math'; reason: string } {
  const weakestSection = params.currentRw <= params.currentMath ? 'Reading & Writing' : 'Math';
  const desiredRange: SatMockSummary['targetRange'] =
    params.targetTotal >= 1430
      ? '1430–1600'
      : params.targetTotal >= 1250
        ? '1250–1420'
        : '1050–1240';

  const doneSet = new Set(params.completedMockIds);
  const candidate =
    params.allMocks.find(
      (m) =>
        m.targetRange === desiredRange &&
        !doneSet.has(m.id) &&
        (!params.weakestDomain ||
          m.rwFocusDomain === params.weakestDomain ||
          m.mathFocusDomain === params.weakestDomain),
    ) ??
    params.allMocks.find((m) => m.targetRange === desiredRange && !doneSet.has(m.id)) ??
    params.allMocks[0];

  const currentTotal = params.currentRw + params.currentMath;
  const gap = Math.max(0, params.targetTotal - currentTotal);

  return {
    mock: candidate,
    weakestSection,
    reason: `Hozirgi ball ${currentTotal}/1600 (Maqsad ${params.targetTotal}, farq ${gap} ball). Eng zaif bo‘lim ${weakestSection} uchun ${candidate.code} tavsiya etiladi.`,
  };
}

export function buildSatScoreGapPlan(
  currentRw: number,
  currentMath: number,
  targetTotal: number,
): string[] {
  const current = currentRw + currentMath;
  const gap = Math.max(0, targetTotal - current);
  if (gap === 0) {
    return [
      `Siz ${targetTotal}+ maqsadiga yetdingiz! Haftasiga 1 ta Harder Module 2 to‘liq simulyatsiyasi bilan darajani ushlab turing.`,
    ];
  }
  const rwFocus = currentRw <= currentMath;
  return [
    `Maqsadgacha +${gap} ball: haftasiga 2 ta Adaptive SAT Mock (Exam Mode) ishlang.`,
    rwFocus
      ? `R&W (${currentRw}) ustida Craft & Structure va Standard English Conventions xatolarini SAT Mistake Vault orqali yoping.`
      : `Math (${currentMath}) ustida SPR (Student-Produced Response) va Advanced Math savollarini kalkulyatorsiz/kalkulyatorli mashq qiling.`,
    `Module 1 da kamida 70%+ aniqlik yig‘ib, Harder Module 2 yo‘nalishini (Adaptive Boost) oching.`,
  ];
}

export function gradeSatMockAttempt(params: {
  mock: SatMockFull;
  mode: 'exam' | 'practice';
  mcqAnswers: Record<string, number>;
  sprAnswers: Record<string, string>;
}): {
  attempt: SatAttemptRecord;
  domainMistakes: DomainMistakeRecord[];
  globalMistakes: MistakeEntry[];
} {
  let rw1Ok = 0;
  let rw1Tot = 0;
  let rw2Ok = 0;
  let rw2Tot = 0;
  let m1Ok = 0;
  let m1Tot = 0;
  let m2Ok = 0;
  let m2Tot = 0;

  const domainMistakes: DomainMistakeRecord[] = [];
  const globalMistakes: MistakeEntry[] = [];

  for (const q of params.mock.questions) {
    let ok = false;
    let chosenLabel = 'Javob kiritilmadi';
    let correctLabel = '';

    if (q.answerType === 'mcq' && q.options && q.correctIndex !== undefined) {
      const picked = params.mcqAnswers[q.id];
      ok = picked === q.correctIndex;
      chosenLabel = picked !== undefined ? q.options[picked] : 'Belgilanmadi';
      correctLabel = q.options[q.correctIndex];
    } else if (q.answerType === 'spr' && q.expectedNumeric !== undefined) {
      const typed = params.sprAnswers[q.id] ?? '';
      ok = isNumericAnswerMatch(typed, q.expectedNumeric);
      chosenLabel = typed.trim() || 'Kiritilmadi';
      correctLabel = q.expectedNumeric;
    }

    if (q.moduleId === 'rw-1') {
      rw1Tot += 1;
      if (ok) rw1Ok += 1;
    } else if (q.moduleId === 'rw-2') {
      rw2Tot += 1;
      if (ok) rw2Ok += 1;
    } else if (q.moduleId === 'math-1') {
      m1Tot += 1;
      if (ok) m1Ok += 1;
    } else {
      m2Tot += 1;
      if (ok) m2Ok += 1;
    }

    if (!ok) {
      const { domainRecord, globalEntry } = createSyncedMistakePair({
        platform: 'sat',
        subject: 'SAT',
        mockId: params.mock.id,
        mockCode: params.mock.code,
        domain: q.domain,
        mistakeType: q.answerType === 'spr' ? 'SPR Calculation' : 'Conceptual / Domain',
        question: q.prompt,
        chosenAnswer: chosenLabel,
        correctAnswer: correctLabel,
        explanation: q.explanation,
      });
      domainMistakes.push(domainRecord);
      globalMistakes.push(globalEntry);
    }
  }

  const rwRouting = computeSatAdaptiveRouting(rw1Ok, rw1Tot);
  const mathRouting = computeSatAdaptiveRouting(m1Ok, m1Tot);

  const calcSectionScore = (
    c1: number,
    t1: number,
    c2: number,
    t2: number,
    routing: SatRoutingTier,
  ) => {
    const ratio = (c1 + c2) / Math.max(1, t1 + t2);
    const boost = routing === 'Harder (Adaptive Boost)' ? 40 : 0;
    const raw = 440 + ratio * 320 + boost;
    return Math.max(200, Math.min(800, Math.round(raw / 10) * 10));
  };

  const rwScore = calcSectionScore(rw1Ok, rw1Tot, rw2Ok, rw2Tot, rwRouting);
  const mathScore = calcSectionScore(m1Ok, m1Tot, m2Ok, m2Tot, mathRouting);
  const totalScore = Math.max(400, Math.min(1600, rwScore + mathScore));
  const correctCount = rw1Ok + rw2Ok + m1Ok + m2Ok;
  const totalQuestions = rw1Tot + rw2Tot + m1Tot + m2Tot;
  const xpEarned =
    params.mode === 'exam'
      ? params.mock.xpReward
      : Math.max(40, Math.round(params.mock.xpReward * 0.65));

  return {
    attempt: {
      id: `sat-att-${Date.now()}`,
      mockId: params.mock.id,
      mockCode: params.mock.code,
      mockTitle: params.mock.title,
      mode: params.mode,
      dateIso: new Date().toISOString().slice(0, 10),
      totalScore,
      rwScore,
      mathScore,
      rwRouting,
      mathRouting,
      correctCount,
      totalQuestions,
      xpEarned,
    },
    domainMistakes,
    globalMistakes,
  };
}
