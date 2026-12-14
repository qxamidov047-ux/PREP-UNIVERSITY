import type { MistakeEntry } from './learningHubEngine';

export type IeltsTrackType = 'Academic' | 'General Training';
export type IeltsSkillKey = 'listening' | 'reading' | 'writing' | 'speaking';

export interface IeltsListeningPart {
  partNumber: 1 | 2 | 3 | 4;
  title: string;
  transcript: string;
  durationSec: number;
}

export interface IeltsQuestionItem {
  id: string;
  skill: 'listening' | 'reading';
  number: number;
  prompt: string;
  options: readonly string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface IeltsMockSummary {
  id: string;
  mockNumber: number; // 1..1000+
  code: string; // #0001..#1000
  title: string;
  track: IeltsTrackType;
  targetBandTier: '6.0–6.5' | '7.0–7.5' | '8.0–9.0';
  topic: string;
  durationMinutes: number;
  xpReward: number;
  isCustom?: boolean;
}

export interface IeltsMockFull extends IeltsMockSummary {
  readingTitle: string;
  readingPassages: readonly { label: string; text: string }[];
  listeningParts: readonly IeltsListeningPart[];
  questions: readonly IeltsQuestionItem[];
  writingTask1Prompt: string;
  writingTask2Prompt: string;
  speakingCueCard: {
    topic: string;
    bullets: readonly string[];
    prepSeconds: number;
    talkSeconds: number;
  };
}

export interface IeltsAttemptRecord {
  id: string;
  mockId: string;
  mockCode: string;
  mockTitle: string;
  mode: 'exam' | 'practice';
  dateIso: string;
  overallBand: number;
  listeningBand: number;
  readingBand: number;
  writingBand: number;
  speakingBand: number;
  correctCount: number;
  totalQuestions: number;
  xpEarned: number;
}

export const IELTS_TOTAL_GENERATED_MOCKS = 1000;
export const IELTS_CUSTOM_MOCKS_KEY = 'ios27_ielts_custom_mocks_v1';
export const IELTS_ATTEMPTS_KEY = 'ios27_ielts_attempts_v1';
export const IELTS_BOOKMARKS_KEY = 'ios27_ielts_bookmarks_v1';

const IELTS_TOPICS = [
  'Urban Architecture & Green Cities',
  'Marine Ecology & Climate Policy',
  'Digital Education & Cognitive Memory',
  'Space Exploration & Satellite Networks',
  'Cultural Heritage & Museum Preservation',
  'Renewable Microgrids & Battery Tech',
  'Public Health & Sleep Neuroscience',
  'Global Trade & Sustainable Logistics',
  'Artificial Intelligence in Diagnostics',
  'Multilingualism & Early Literacy',
  'Ocean Desalination & Water Rights',
  'High-Speed Rail & Mobility Design',
] as const;

const IELTS_TIERS: ReadonlyArray<IeltsMockSummary['targetBandTier']> = [
  '6.0–6.5',
  '7.0–7.5',
  '8.0–9.0',
];

export const INITIAL_IELTS_ATTEMPTS: readonly IeltsAttemptRecord[] = [
  {
    id: 'att-seed-1',
    mockId: 'mock-0001',
    mockCode: '#0001',
    mockTitle: 'Mock #0001 — Urban Architecture & Green Cities',
    mode: 'practice',
    dateIso: '2026-11-28',
    overallBand: 6.5,
    listeningBand: 7.0,
    readingBand: 6.5,
    writingBand: 6.0,
    speakingBand: 6.5,
    correctCount: 4,
    totalQuestions: 6,
    xpEarned: 60,
  },
  {
    id: 'att-seed-2',
    mockId: 'mock-0012',
    mockCode: '#0012',
    mockTitle: 'Mock #0012 — High-Speed Rail & Mobility Design',
    mode: 'exam',
    dateIso: '2026-12-03',
    overallBand: 7.0,
    listeningBand: 7.5,
    readingBand: 7.0,
    writingBand: 6.5,
    speakingBand: 7.0,
    correctCount: 5,
    totalQuestions: 6,
    xpEarned: 90,
  },
  {
    id: 'att-seed-3',
    mockId: 'mock-0048',
    mockCode: '#0048',
    mockTitle: 'Mock #0048 — Multilingualism & Early Literacy',
    mode: 'exam',
    dateIso: '2026-12-08',
    overallBand: 7.5,
    listeningBand: 8.0,
    readingBand: 7.5,
    writingBand: 7.0,
    speakingBand: 7.5,
    correctCount: 5,
    totalQuestions: 6,
    xpEarned: 110,
  },
];

export function formatMockCode(num: number): string {
  return `#${String(Math.max(1, num)).padStart(4, '0')}`;
}

export function buildIeltsMockSummary(mockNumber: number): IeltsMockSummary {
  const n = Math.max(1, Math.min(IELTS_TOTAL_GENERATED_MOCKS, Math.floor(mockNumber)));
  const topic = IELTS_TOPICS[(n - 1) % IELTS_TOPICS.length];
  const track: IeltsTrackType = n % 5 === 0 ? 'General Training' : 'Academic';
  const targetBandTier = IELTS_TIERS[(n - 1) % IELTS_TIERS.length];
  const code = formatMockCode(n);

  return {
    id: `mock-${String(n).padStart(4, '0')}`,
    mockNumber: n,
    code,
    title: `Mock ${code} — ${topic}`,
    track,
    targetBandTier,
    topic,
    durationMinutes: 165,
    xpReward: track === 'Academic' ? 110 : 95,
  };
}

let cachedSummaries: IeltsMockSummary[] | null = null;

export function getAllGeneratedIeltsMockSummaries(): readonly IeltsMockSummary[] {
  if (!cachedSummaries) {
    cachedSummaries = Array.from({ length: IELTS_TOTAL_GENERATED_MOCKS }, (_, idx) =>
      buildIeltsMockSummary(idx + 1),
    );
  }
  return cachedSummaries;
}

export function generateIeltsMockFull(mockSummary: IeltsMockSummary): IeltsMockFull {
  const seed = mockSummary.mockNumber;
  const topic = mockSummary.topic;
  const pctDrop = 24 + (seed % 19);
  const yearRef = 2024 + (seed % 3);

  const listeningParts: IeltsListeningPart[] = [
    {
      partNumber: 1,
      title: `Part 1 · Campus Briefing (${topic})`,
      durationSec: 120,
      transcript: `Welcome to the ${yearRef} orientation session on ${topic}. Today we examine how regional teams lowered operational waste by ${pctDrop} percent while improving student participation rates.`,
    },
    {
      partNumber: 2,
      title: 'Part 2 · Guided Museum & Field Audio',
      durationSec: 150,
      transcript: `Visitors should begin in Gallery B before the midday lecture. Headphones may be returned near the north courtyard entrance, where printed glossaries are provided free of charge.`,
    },
    {
      partNumber: 3,
      title: 'Part 3 · Seminar Discussion',
      durationSec: 180,
      transcript: `Dr. Karim notes that although early prototypes cost more, long-term maintenance savings recover the initial investment within three academic years. Sarah agrees that longitudinal data is decisive.`,
    },
    {
      partNumber: 4,
      title: 'Part 4 · Academic Lecture Summary',
      durationSec: 210,
      transcript: `In conclusion, balancing quantitative metrics with qualitative community feedback produces the most resilient policies for ${topic.toLowerCase()} over the next decade.`,
    },
  ];

  const readingPassages = [
    {
      label: 'A',
      text: `Over the past decade, specialists investigating ${topic} have documented measurable gains in both efficiency and accessibility. In ${yearRef}, comparative studies across twelve cities demonstrated that targeted upgrades reduced overall resource loss by ${pctDrop}%.`,
    },
    {
      label: 'B',
      text: `Critics initially cautioned that rapid modernization would exclude smaller regional institutions. However, shared open-source toolkits and phased training allowed mid-sized centres to adopt best practices without incurring prohibitive expenses.`,
    },
    {
      label: 'C',
      text: `Ultimately, researchers emphasize that sustained mentorship and transparent evaluation remain far more influential than one-off hardware purchases. Policies combining technical reliability with local adaptability consistently outperform rigid top-down mandates.`,
    },
  ];

  const questions: IeltsQuestionItem[] = [
    {
      id: `${mockSummary.id}-l1`,
      skill: 'listening',
      number: 1,
      prompt: `Listening Part 1: By what percentage did regional teams reduce operational waste?`,
      options: [`${pctDrop - 6}%`, `${pctDrop}%`, `${pctDrop + 9}%`, '52%'],
      correctIndex: 1,
      hint: 'Listen closely to the percentage announced right after "operational waste".',
      explanation: `Part 1 transcript explicitly states operational waste fell by ${pctDrop} percent.`,
    },
    {
      id: `${mockSummary.id}-l2`,
      skill: 'listening',
      number: 2,
      prompt: 'Listening Part 2: Where should visitors return their audio headphones?',
      options: ['South café desk', 'Main parking gate', 'North courtyard entrance', 'Lecture auditorium'],
      correctIndex: 2,
      hint: 'Check the location mentioned alongside free printed glossaries.',
      explanation: 'Part 2 says headphones may be returned near the north courtyard entrance.',
    },
    {
      id: `${mockSummary.id}-l3`,
      skill: 'listening',
      number: 3,
      prompt: 'Listening Part 3: How quickly do long-term savings recover prototype costs?',
      options: ['Within 1 year', 'Within 3 academic years', 'Within 8 years', 'Never'],
      correctIndex: 1,
      hint: 'Dr. Karim specifies the payback timeframe in academic years.',
      explanation: 'Part 3 confirms savings recover the initial investment within three academic years.',
    },
    {
      id: `${mockSummary.id}-r1`,
      skill: 'reading',
      number: 4,
      prompt: `Reading Paragraph A: In ${yearRef}, comparative studies covered how many cities?`,
      options: ['Four cities', 'Eight cities', 'Twelve cities', 'Twenty cities'],
      correctIndex: 2,
      hint: 'Scan Paragraph A for the year reference and number of cities.',
      explanation: `Paragraph A states comparative studies spanned twelve cities in ${yearRef}.`,
    },
    {
      id: `${mockSummary.id}-r2`,
      skill: 'reading',
      number: 5,
      prompt: 'Reading Paragraph B: What helped mid-sized centres adopt best practices affordably?',
      options: [
        'Eliminating training programs',
        'Shared open-source toolkits and phased training',
        'Private luxury sponsorships',
        'Shortening academic calendars',
      ],
      correctIndex: 1,
      hint: 'Look directly after the word "However" in Paragraph B.',
      explanation: 'Paragraph B highlights shared open-source toolkits and phased training.',
    },
    {
      id: `${mockSummary.id}-r3`,
      skill: 'reading',
      number: 6,
      prompt: 'Reading Paragraph C: According to researchers, what matters MORE than one-off hardware purchases?',
      options: [
        'Rigid top-down mandates',
        'Sustained mentorship and transparent evaluation',
        'Shorter surveys',
        'Replacing regional teams',
      ],
      correctIndex: 1,
      hint: 'Focus on the phrase "far more influential than" in Paragraph C.',
      explanation: 'Paragraph C states sustained mentorship and transparent evaluation are far more influential.',
    },
  ];

  return {
    ...mockSummary,
    readingTitle: `${topic} — Passage 1`,
    readingPassages,
    listeningParts,
    questions,
    writingTask1Prompt:
      mockSummary.track === 'Academic'
        ? `Summarize the key trends shown in a comparative dataset on ${topic} (${yearRef - 4}–${yearRef}), highlighting the ${pctDrop}% shift and major regional differences. Write at least 150 words.`
        : `Write a formal letter (150+ words) to your local education director proposing a community workshop focused on ${topic}.`,
    writingTask2Prompt: `Some experts argue that rapid investment in ${topic} solves long-term societal challenges, while others believe education and mentorship should receive higher priority. Discuss both views and give your own opinion. Write at least 250 words.`,
    speakingCueCard: {
      topic: `Describe an experience or initiative connected to ${topic.toLowerCase()}.`,
      bullets: [
        'What the initiative or event was',
        'When and where you encountered it',
        'Why it changed your perspective',
        'How you think it could improve over the next five years',
      ],
      prepSeconds: 60,
      talkSeconds: 120,
    },
  };
}

export function filterIeltsMocks(
  mocks: readonly IeltsMockSummary[],
  opts: {
    track: 'ALL' | IeltsTrackType;
    tier: 'ALL' | IeltsMockSummary['targetBandTier'];
    query: string;
    onlyBookmarked?: boolean;
    bookmarkedIds?: readonly string[];
  },
): IeltsMockSummary[] {
  const q = opts.query.trim().toLowerCase().replace(/^#/, '');
  const bmSet = new Set(opts.bookmarkedIds ?? []);
  return mocks.filter((m) => {
    if (opts.track !== 'ALL' && m.track !== opts.track) return false;
    if (opts.tier !== 'ALL' && m.targetBandTier !== opts.tier) return false;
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

export function recommendNextIeltsMock(params: {
  currentScores: Record<IeltsSkillKey, number>;
  targetBand: number;
  allMocks: readonly IeltsMockSummary[];
  completedMockIds: readonly string[];
}): { mock: IeltsMockSummary; weakestSkill: IeltsSkillKey; reason: string } {
  const skills: IeltsSkillKey[] = ['listening', 'reading', 'writing', 'speaking'];
  let weakestSkill: IeltsSkillKey = 'writing';
  let minScore = Infinity;
  for (const s of skills) {
    if (params.currentScores[s] < minScore) {
      minScore = params.currentScores[s];
      weakestSkill = s;
    }
  }

  const desiredTier: IeltsMockSummary['targetBandTier'] =
    params.targetBand >= 8.0
      ? '8.0–9.0'
      : params.targetBand >= 7.0
        ? '7.0–7.5'
        : '6.0–6.5';

  const doneSet = new Set(params.completedMockIds);
  const candidate =
    params.allMocks.find((m) => m.targetBandTier === desiredTier && !doneSet.has(m.id)) ??
    params.allMocks[0];

  const skillLabel = weakestSkill.charAt(0).toUpperCase() + weakestSkill.slice(1);
  return {
    mock: candidate,
    weakestSkill,
    reason: `Eng past ko‘rsatkichingiz ${skillLabel} (${minScore.toFixed(1)}). Maqsad ${params.targetBand.toFixed(1)} uchun ${desiredTier} darajali ${candidate.code} tavsiya etiladi.`,
  };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function gradeIeltsMockAttempt(params: {
  mock: IeltsMockFull;
  mode: 'exam' | 'practice';
  answers: Record<string, number>;
  writingTask1Text: string;
  writingTask2Text: string;
}): {
  attempt: IeltsAttemptRecord;
  mistakes: MistakeEntry[];
} {
  let lCorrect = 0;
  let lTotal = 0;
  let rCorrect = 0;
  let rTotal = 0;
  const mistakes: MistakeEntry[] = [];
  const today = new Date().toISOString().slice(0, 10);

  for (const q of params.mock.questions) {
    const picked = params.answers[q.id];
    const ok = picked === q.correctIndex;
    if (q.skill === 'listening') {
      lTotal += 1;
      if (ok) lCorrect += 1;
    } else {
      rTotal += 1;
      if (ok) rCorrect += 1;
    }
    if (!ok) {
      mistakes.push({
        id: `ielts-mis-${params.mock.id}-${q.id}-${Date.now()}`,
        subject: 'IELTS',
        question: `${params.mock.code} Q${q.number}: ${q.prompt}`,
        chosenAnswer: picked !== undefined ? q.options[picked] : 'Javob belgilanmadi',
        correctAnswer: q.options[q.correctIndex],
        explanation: q.explanation,
        createdAt: today,
        reviewed: false,
      });
    }
  }

  const ratioToBand = (c: number, t: number) =>
    Math.round((5.0 + (c / Math.max(1, t)) * 3.5) * 2) / 2;

  const listeningBand = ratioToBand(lCorrect, lTotal);
  const readingBand = ratioToBand(rCorrect, rTotal);
  const w1Words = countWords(params.writingTask1Text);
  const w2Words = countWords(params.writingTask2Text);
  const writingBand =
    w1Words >= 150 && w2Words >= 250
      ? 7.5
      : w1Words >= 80 || w2Words >= 140
        ? 6.5
        : 6.0;
  const speakingBand = Math.round(((listeningBand + readingBand) / 2) * 2) / 2;
  const overallBand =
    Math.round(((listeningBand + readingBand + writingBand + speakingBand) / 4) * 2) / 2;
  const correctCount = lCorrect + rCorrect;
  const totalQuestions = lTotal + rTotal;

  const xpEarned =
    params.mode === 'exam'
      ? params.mock.xpReward
      : Math.max(30, Math.round(params.mock.xpReward * 0.6));

  return {
    attempt: {
      id: `att-${Date.now()}`,
      mockId: params.mock.id,
      mockCode: params.mock.code,
      mockTitle: params.mock.title,
      mode: params.mode,
      dateIso: today,
      overallBand,
      listeningBand,
      readingBand,
      writingBand,
      speakingBand,
      correctCount,
      totalQuestions,
      xpEarned,
    },
    mistakes,
  };
}
