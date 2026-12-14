import type { AboutProfile, SmartGoalItem } from './portfolioEngine';

export type StudySubject = 'IELTS' | 'SAT' | 'Math' | 'Code' | 'General';

export interface StudyTaskItem {
  id: string;
  title: string;
  done: boolean;
  subject?: StudySubject;
  minutes?: number;
  sourceResourceId?: string;
}

export interface ActiveRecallItem {
  id: string;
  subject: StudySubject;
  prompt: string;
  answerHint: string;
  mastered: boolean;
}

export interface StudyHubMeta {
  streakDays: number;
  longestStreak: number;
  weeklyReviewNote: string;
  lastCheckInDate: string;
  weeklyLearnedItems: string[];
}

export type PracticeMode = 'quiz' | 'timed-test' | 'flashcard' | 'coding-kata' | 'interview-ui';

export interface PracticeSessionResult {
  id: string;
  mode: PracticeMode;
  subject: StudySubject;
  title: string;
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  durationSec: number;
  dateIso: string;
}

export interface MistakeEntry {
  id: string;
  subject: StudySubject;
  question: string;
  chosenAnswer: string;
  correctAnswer: string;
  explanation: string;
  createdAt: string;
  reviewed: boolean;
}

export interface FlashcardItem {
  id: string;
  subject: StudySubject;
  front: string;
  back: string;
  example: string;
}

export interface CodingKataItem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium';
  prompt: string;
  starterCode: string;
  functionName: string;
  testCases: ReadonlyArray<{ args: unknown[]; expected: unknown; label: string }>;
  hint: string;
}

export interface MockInterviewPrompt {
  id: string;
  role: string;
  question: string;
  checklist: string[];
  sampleAnswer: string;
}

export type ResourceCategory = 'Docs' | 'Video' | 'Practice' | 'Design' | 'Books';

export interface ResourceItem {
  id: string;
  title: string;
  category: ResourceCategory;
  note: string;
  url: string;
  isFree: boolean;
  addedAt: string;
  subjectTag: StudySubject;
}

export type IntegrationId =
  | 'github'
  | 'telegram-email'
  | 'google-analytics'
  | 'pwa'
  | 'calendly'
  | 'spotify-social';

export interface IntegrationConfig {
  id: IntegrationId;
  name: string;
  categoryLabel: string;
  description: string;
  fieldLabel: string;
  placeholder: string;
  secondaryFieldLabel?: string;
  secondaryPlaceholder?: string;
  value: string;
  secondaryValue?: string;
  connected: boolean;
  updatedAt: string;
}

export interface ScoreHistoryEntry {
  id: string;
  exam: 'IELTS' | 'SAT';
  score: string;
  numericValue: number;
  date: string;
  note: string;
}

export interface WeeklyPracticeBar {
  dayLabel: string;
  minutes: number;
  sessions: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  subtitle: string;
  earned: boolean;
  progressText: string;
}

export const POMODORO_PRESETS = {
  focus: 25 * 60,
  break: 5 * 60,
} as const;

export const INITIAL_STUDY_META: StudyHubMeta = {
  streakDays: 6,
  longestStreak: 14,
  weeklyReviewNote:
    'IELTS Reading True/False/Not Given strategiyasi va SAT Math quadratic discriminants mavzulari mustahkamlandi.',
  lastCheckInDate: '2026-04-04',
  weeklyLearnedItems: [
    'SAT Math: Quadratics & vertex symmetry formulas',
    'IELTS Writing Task 2: Concession paragraph structure',
    'React: Derived state bilan ortiqcha re-renderni kamaytirish',
  ],
};

export const INITIAL_ACTIVE_RECALL: ActiveRecallItem[] = [
  {
    id: 'rec-1',
    subject: 'IELTS',
    prompt: 'True / False / Not Given farqini 10 soniyada tushuntiring',
    answerHint: 'False = matnga zid fakt; Not Given = matnda bu haqda umuman ma’lumot yo‘q.',
    mastered: true,
  },
  {
    id: 'rec-2',
    subject: 'SAT',
    prompt: 'ax² + bx + c = 0 ildizlari yig‘indisi va ko‘paytmasi formulasi',
    answerHint: 'Yig‘indi = -b / a, Ko‘paytma = c / a (Vieta teoremasi).',
    mastered: true,
  },
  {
    id: 'rec-3',
    subject: 'Math',
    prompt: 'sin²(x) + cos²(x) va hosilasi d/dx(ln x)',
    answerHint: 'sin²(x) + cos²(x) = 1; d/dx(ln x) = 1/x (x > 0).',
    mastered: false,
  },
  {
    id: 'rec-4',
    subject: 'Code',
    prompt: 'React useMemo va useCallback qachon ishlatiladi?',
    answerHint: 'Og‘ir hisoblash yoki memoized child props barqarorligi kerak bo‘lganda.',
    mastered: false,
  },
];

export const FLASHCARDS_DECK: readonly FlashcardItem[] = [
  {
    id: 'fc-1',
    subject: 'IELTS',
    front: 'Mitigate (verb)',
    back: 'Kamaytirmoq, yumshatmoq (zarar yoki xavfni)',
    example: 'Green urban roofs help mitigate heat-island effects.',
  },
  {
    id: 'fc-2',
    subject: 'IELTS',
    front: 'Ubiquitous (adj)',
    back: 'Hamma joyda uchraydigan, keng tarqalgan',
    example: 'Smartphones have become ubiquitous in modern classrooms.',
  },
  {
    id: 'fc-3',
    subject: 'SAT',
    front: 'Discriminant Δ = b² − 4ac',
    back: 'Δ > 0 (2 ta haqiqiy ildiz), Δ = 0 (1 ta), Δ < 0 (haqiqiy ildiz yo‘q)',
    example: 'Used in Digital SAT Module 2 quadratic parameter questions.',
  },
  {
    id: 'fc-4',
    subject: 'Code',
    front: 'O(n log n) Time Complexity',
    back: 'Merge Sort / Quick Sort o‘rtacha murakkabligi',
    example: 'Efficient sorting for 100k+ elements under 50ms.',
  },
  {
    id: 'fc-5',
    subject: 'Math',
    front: 'Compound Growth Formula',
    back: 'A = P(1 + r/n)^(nt)',
    example: 'Exponential growth & financial math problems.',
  },
];

export const CODING_KATAS: readonly CodingKataItem[] = [
  {
    id: 'kata-1',
    title: 'Juft sonlar yig‘indisi (Sum Evens)',
    difficulty: 'Easy',
    prompt: 'Massivdagi barcha juft sonlar yig‘indisini qaytaruvchi `solve(nums)` funksiyasini yozing.',
    starterCode: `function solve(nums) {\n  return nums.filter((n) => n % 2 === 0).reduce((a, b) => a + b, 0);\n}`,
    functionName: 'solve',
    testCases: [
      { args: [[1, 2, 3, 4, 6]], expected: 12, label: '[1,2,3,4,6] → 12' },
      { args: [[1, 3, 5]], expected: 0, label: '[1,3,5] → 0' },
      { args: [[10, -2, 7]], expected: 8, label: '[10,-2,7] → 8' },
    ],
    hint: 'filter(n => n % 2 === 0) va reduce ishlating.',
  },
  {
    id: 'kata-2',
    title: 'So‘zni teskari qilish (Palindrome Check)',
    difficulty: 'Easy',
    prompt: 'Satr palindrom ekanini tekshiruvchi `solve(str)` funksiyasi (katta-kichik harf farqsiz).',
    starterCode: `function solve(str) {\n  const clean = str.toLowerCase().replace(/[^a-z0-9]/g, '');\n  return clean === clean.split('').reverse().join('');\n}`,
    functionName: 'solve',
    testCases: [
      { args: ['Aziza'], expected: true, label: '"Aziza" → true' },
      { args: ['Level'], expected: true, label: '"Level" → true' },
      { args: ['Frontend'], expected: false, label: '"Frontend" → false' },
    ],
    hint: 'toLowerCase() bilan kichraytirib, reverse() bilan solishtiring.',
  },
  {
    id: 'kata-3',
    title: 'Eng katta ikki son ko‘paytmasi',
    difficulty: 'Medium',
    prompt: 'Musbat sonlar massivida eng katta ikkita element ko‘paytmasini toping.',
    starterCode: `function solve(nums) {\n  const sorted = [...nums].sort((a, b) => b - a);\n  return sorted[0] * sorted[1];\n}`,
    functionName: 'solve',
    testCases: [
      { args: [[3, 9, 2, 7]], expected: 63, label: '[3,9,2,7] → 63' },
      { args: [[10, 10, 4]], expected: 100, label: '[10,10,4] → 100' },
    ],
    hint: 'Kamayish tartibida saralab, dastlabki 2 elementni ko‘paytiring.',
  },
];

export const MOCK_INTERVIEW_PROMPTS: readonly MockInterviewPrompt[] = [
  {
    id: 'int-1',
    role: 'Frontend Developer',
    question: 'Real loyihada sahifa yuklanish tezligini qanday optimizatsiya qilgansiz?',
    checklist: [
      'Muammoni aniq o‘lchov bilan aytish (Lighthouse / LCP)',
      'Texnik yechim (lazy loading, code splitting, memoization)',
      'Raqamli natija (-30% yuklanish vaqti)',
    ],
    sampleAnswer:
      'Portfolio va dashboard loyihasida og‘ir jadvallarni dynamic import qildim, rasmlarga lazy loading va font preload qo‘shdim — natijada yuklanish vaqti 30% kamaydi.',
  },
  {
    id: 'int-2',
    role: 'Product / Junior Engineer',
    question: 'Qiyin deadline ostida jamoaviy vazifani qanday taqsimlaysiz?',
    checklist: [
      'MVP va ikkilamchi funksiyalarni ajratish',
      'Kichik pr-lar bilan tez integratsiya',
      'Aniq kommunikatsiya',
    ],
    sampleAnswer:
      'Avval asosiy user flow (MVP) ni belgilayman, API kontraktini oldindan kelishib olaman va har kunlik 10 daqiqalik sinxronizatsiya qilaman.',
  },
];

export const INITIAL_PRACTICE_HISTORY: PracticeSessionResult[] = [
  {
    id: 'pr-seed-1',
    mode: 'timed-test',
    subject: 'SAT',
    title: 'SAT Math Module 2 Sprint',
    scorePercent: 88,
    correctCount: 7,
    totalCount: 8,
    durationSec: 360,
    dateIso: '2026-03-31',
  },
  {
    id: 'pr-seed-2',
    mode: 'quiz',
    subject: 'IELTS',
    title: 'IELTS Academic Grammar & Linking',
    scorePercent: 80,
    correctCount: 4,
    totalCount: 5,
    durationSec: 210,
    dateIso: '2026-04-02',
  },
  {
    id: 'pr-seed-3',
    mode: 'coding-kata',
    subject: 'Code',
    title: 'Sum Evens Kata',
    scorePercent: 100,
    correctCount: 3,
    totalCount: 3,
    durationSec: 180,
    dateIso: '2026-04-03',
  },
  {
    id: 'pr-seed-4',
    mode: 'flashcard',
    subject: 'IELTS',
    title: 'C1 Academic Vocabulary Deck',
    scorePercent: 85,
    correctCount: 6,
    totalCount: 7,
    durationSec: 240,
    dateIso: '2026-04-04',
  },
];

export const INITIAL_MISTAKES: MistakeEntry[] = [
  {
    id: 'mis-1',
    subject: 'SAT',
    question: 'If 3x − 7 = 11, what is the value of 6x + 2?',
    chosenAnswer: '34',
    correctAnswer: '38',
    explanation: '3x = 18 → 6x = 36, shuning uchun 6x + 2 = 38.',
    createdAt: '2026-04-02',
    reviewed: false,
  },
  {
    id: 'mis-2',
    subject: 'IELTS',
    question: 'Which cohesive device introduces contrast in Task 2?',
    chosenAnswer: 'Consequently',
    correctAnswer: 'Notwithstanding',
    explanation: 'Consequently natija bildiradi; Notwithstanding esa qarama-qarshi fikr kiritadi.',
    createdAt: '2026-04-03',
    reviewed: false,
  },
];

export const INITIAL_RESOURCES_HUB: ResourceItem[] = [
  {
    id: 'res-1',
    title: 'Bluebook Digital SAT Official Practice',
    category: 'Practice',
    note: 'College Board rasmiy adaptiv SAT testlari va kalkulyator mashqlari.',
    url: 'https://satsuite.collegeboard.org/digital/digital-practice-preparation',
    isFree: true,
    addedAt: '2026-04-04',
    subjectTag: 'SAT',
  },
  {
    id: 'res-2',
    title: 'IELTS Liz Writing & Speaking Guide',
    category: 'Docs',
    note: 'Band 8.0+ insho tuzilishi va Speaking Part 2–3 strategiyalari.',
    url: 'https://ieltsliz.com',
    isFree: true,
    addedAt: '2026-04-03',
    subjectTag: 'IELTS',
  },
  {
    id: 'res-3',
    title: 'Paul’s Online Calculus Notes',
    category: 'Docs',
    note: 'Limitlar, hosilalar va integrallar bo‘yicha bosqichma-bosqich konspekt.',
    url: 'https://tutorial.math.lamar.edu',
    isFree: true,
    addedAt: '2026-04-02',
    subjectTag: 'Math',
  },
  {
    id: 'res-4',
    title: 'React Official Documentation',
    category: 'Docs',
    note: 'Hooks, State va zamonaviy React arxitekturasi qo‘llanmasi.',
    url: 'https://react.dev/learn',
    isFree: true,
    addedAt: '2026-04-01',
    subjectTag: 'Code',
  },
  {
    id: 'res-5',
    title: '3Blue1Brown: Essence of Calculus',
    category: 'Video',
    note: 'Matematik tushunchalarni vizual animatsiya orqali chuqur tushuntirish.',
    url: 'https://www.3blue1brown.com/topics/calculus',
    isFree: true,
    addedAt: '2026-03-29',
    subjectTag: 'Math',
  },
  {
    id: 'res-6',
    title: 'Refactoring UI Handbook',
    category: 'Design',
    note: 'Dasturchilar uchun tipografiya, kontrast va vizual iyerarxiya qoidalari.',
    url: 'https://www.refactoringui.com',
    isFree: false,
    addedAt: '2026-03-28',
    subjectTag: 'Code',
  },
  {
    id: 'res-7',
    title: 'Figma Learn Design Systems',
    category: 'Design',
    note: 'Auto-layout, komponentlar va tokenlar tizimi darslari.',
    url: 'https://help.figma.com/hc/en-us',
    isFree: true,
    addedAt: '2026-03-27',
    subjectTag: 'Code',
  },
  {
    id: 'res-8',
    title: 'Khan Academy Digital SAT Course',
    category: 'Practice',
    note: 'SAT Reading, Writing va Math mavzulari bo‘yicha bepul interaktiv mashqlar.',
    url: 'https://www.khanacademy.org/test-prep/digital-sat',
    isFree: true,
    addedAt: '2026-03-25',
    subjectTag: 'SAT',
  },
  {
    id: 'res-9',
    title: 'Atomic Habits — Summary & Workbook',
    category: 'Books',
    note: 'Kunlik kichik odatlar va 1% o‘sish tizimi bo‘yicha amaliy daftar.',
    url: 'https://jamesclear.com/atomic-habits',
    isFree: false,
    addedAt: '2026-03-20',
    subjectTag: 'General',
  },
  {
    id: 'res-10',
    title: 'Harvard CS50x Video Lectures',
    category: 'Video',
    note: 'Algoritmlar, C, Python va Web asoslari bo‘yicha kuchli video kurs.',
    url: 'https://cs50.harvard.edu/x',
    isFree: true,
    addedAt: '2026-03-18',
    subjectTag: 'Code',
  },
];

export const INITIAL_INTEGRATIONS: IntegrationConfig[] = [
  {
    id: 'github',
    name: 'GitHub',
    categoryLabel: 'Live Repos & Code',
    description: 'Ommaviy repozitoriylar va faollik statistikasini real vaqtda ko‘rsatish.',
    fieldLabel: 'GitHub Username',
    placeholder: 'masalan: torvalds',
    value: 'sarvarbek-dev',
    connected: true,
    updatedAt: '2026-04-04',
  },
  {
    id: 'telegram-email',
    name: 'Telegram / Email Contact',
    categoryLabel: 'Direct Contact',
    description: 'About va Contact bo‘limlarida tezkor murojaat kanalini faollashtirish.',
    fieldLabel: 'Telegram @username',
    placeholder: '@username',
    secondaryFieldLabel: 'Kontakt Email',
    secondaryPlaceholder: 'name@example.com',
    value: '@sarvarbek_dev',
    secondaryValue: 'contact@sarvarbek.uz',
    connected: true,
    updatedAt: '2026-04-04',
  },
  {
    id: 'google-analytics',
    name: 'Google Analytics',
    categoryLabel: 'Traffic Analytics',
    description: 'Tashriflar va bo‘limlar faolligini GA4 o‘lchov ID orqali kuzatish.',
    fieldLabel: 'Measurement ID',
    placeholder: 'G-XXXXXXXXXX',
    value: '',
    connected: false,
    updatedAt: '—',
  },
  {
    id: 'pwa',
    name: 'PWA O‘rnatish',
    categoryLabel: 'Offline & App Mode',
    description: 'Saytni telefon yoki kompyuterga mustaqil ilova sifatida o‘rnatish.',
    fieldLabel: 'Ilova nomi',
    placeholder: 'Student OS Workspace',
    value: 'Student OS',
    connected: true,
    updatedAt: '2026-04-01',
  },
  {
    id: 'calendly',
    name: 'Calendly',
    categoryLabel: 'Booking & Calls',
    description: 'Mentorlik yoki freelance uchrashuvlar uchun onlayn vaqt band qilish.',
    fieldLabel: 'Calendly havolasi',
    placeholder: 'https://calendly.com/username',
    value: '',
    connected: false,
    updatedAt: '—',
  },
  {
    id: 'spotify-social',
    name: 'Spotify / Social Linklar',
    categoryLabel: 'Focus Audio & Social',
    description: 'Fokus pleylist va LinkedIn / YouTube profillarini birlashtirish.',
    fieldLabel: 'Spotify / Social URL',
    placeholder: 'https://open.spotify.com/...',
    secondaryFieldLabel: 'LinkedIn URL',
    secondaryPlaceholder: 'https://linkedin.com/in/...',
    value: 'https://open.spotify.com/playlist/focus-study',
    secondaryValue: 'https://linkedin.com/in/sarvarbek',
    connected: true,
    updatedAt: '2026-04-03',
  },
];

export const INITIAL_SCORE_HISTORY: ScoreHistoryEntry[] = [
  { id: 'sc-1', exam: 'IELTS', score: '6.5', numericValue: 6.5, date: '2025-09', note: 'Diagnostic mock' },
  { id: 'sc-2', exam: 'IELTS', score: '7.0', numericValue: 7.0, date: '2025-12', note: 'Reading +0.5' },
  { id: 'sc-3', exam: 'IELTS', score: '7.5', numericValue: 7.5, date: '2026-03', note: 'Rasmiy natija' },
  { id: 'sc-4', exam: 'SAT', score: '1320', numericValue: 1320, date: '2025-10', note: 'Practice Test #1' },
  { id: 'sc-5', exam: 'SAT', score: '1390', numericValue: 1390, date: '2026-01', note: 'Math 760' },
  { id: 'sc-6', exam: 'SAT', score: '1450', numericValue: 1450, date: '2026-03', note: 'Rasmiy SAT' },
];

export function formatCountdownMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeStudyGoalsSummary(goals: readonly SmartGoalItem[]): {
  activeCount: number;
  doneCount: number;
  avgProgress: number;
  topGoal: SmartGoalItem | null;
} {
  if (goals.length === 0) {
    return { activeCount: 0, doneCount: 0, avgProgress: 0, topGoal: null };
  }
  const active = goals.filter((g) => g.status === 'active');
  const doneCount = goals.filter((g) => g.done || g.status === 'done').length;
  const avgProgress = Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length);
  const topGoal = active.find((g) => g.featured) ?? active[0] ?? goals[0];
  return {
    activeCount: active.length,
    doneCount,
    avgProgress,
    topGoal,
  };
}

export function isSafeExternalUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function filterResources(
  items: readonly ResourceItem[],
  opts: {
    category: 'All' | ResourceCategory;
    query: string;
    onlySaved: boolean;
    savedIds: readonly string[];
    sortByNewest?: boolean;
  },
): ResourceItem[] {
  const q = opts.query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (opts.category !== 'All' && item.category !== opts.category) return false;
    if (opts.onlySaved && !opts.savedIds.includes(item.id)) return false;
    if (
      q &&
      !item.title.toLowerCase().includes(q) &&
      !item.note.toLowerCase().includes(q) &&
      !item.subjectTag.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  if (opts.sortByNewest !== false) {
    return [...filtered].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  }
  return filtered;
}

export function buildStudyTaskTitleFromResource(res: ResourceItem): string {
  return `${res.subjectTag}: ${res.title}`;
}

export function evaluateCodingKata(
  code: string,
  kata: CodingKataItem,
): { passed: number; total: number; results: Array<{ label: string; pass: boolean; actual: string }> } {
  const results: Array<{ label: string; pass: boolean; actual: string }> = [];
  let fn: ((...args: unknown[]) => unknown) | null = null;

  try {
    const factory = new Function(`${code}\nreturn typeof ${kata.functionName} === 'function' ? ${kata.functionName} : null;`);
    const resolved = factory();
    if (typeof resolved === 'function') {
      fn = resolved as (...args: unknown[]) => unknown;
    }
  } catch (err) {
    return {
      passed: 0,
      total: kata.testCases.length,
      results: kata.testCases.map((tc) => ({
        label: tc.label,
        pass: false,
        actual: err instanceof Error ? err.message : 'Syntax error',
      })),
    };
  }

  if (!fn) {
    return {
      passed: 0,
      total: kata.testCases.length,
      results: kata.testCases.map((tc) => ({
        label: tc.label,
        pass: false,
        actual: `Funksiya "${kata.functionName}" topilmadi`,
      })),
    };
  }

  let passed = 0;
  for (const tc of kata.testCases) {
    try {
      const actualVal = fn(...tc.args);
      const pass = JSON.stringify(actualVal) === JSON.stringify(tc.expected);
      if (pass) passed += 1;
      results.push({
        label: tc.label,
        pass,
        actual: JSON.stringify(actualVal),
      });
    } catch (err) {
      results.push({
        label: tc.label,
        pass: false,
        actual: err instanceof Error ? err.message : 'Runtime error',
      });
    }
  }

  return { passed, total: kata.testCases.length, results };
}

export function isValidIntegrationValue(id: IntegrationId, value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  switch (id) {
    case 'github':
      return /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(trimmed);
    case 'google-analytics':
      return /^G-[A-Z0-9]{4,16}$/i.test(trimmed);
    case 'calendly':
    case 'spotify-social':
      return isSafeExternalUrl(trimmed);
    case 'telegram-email':
      return trimmed.startsWith('@') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    case 'pwa':
      return trimmed.length >= 2;
  }
}

export function computeOverallProgressPercent(
  goals: readonly SmartGoalItem[],
  practiceHistory: readonly PracticeSessionResult[],
): {
  overallPercent: number;
  goalsAveragePercent: number;
  practiceAveragePercent: number;
} {
  const goalsAveragePercent =
    goals.length > 0
      ? Math.round(goals.reduce((sum, g) => sum + (g.done ? 100 : g.progress), 0) / goals.length)
      : 0;
  const practiceAveragePercent =
    practiceHistory.length > 0
      ? Math.round(
          practiceHistory.reduce((sum, item) => sum + item.scorePercent, 0) / practiceHistory.length,
        )
      : 0;

  const overallPercent = Math.round((goalsAveragePercent + practiceAveragePercent) / 2);
  return { overallPercent, goalsAveragePercent, practiceAveragePercent };
}

export function buildWeeklyPracticeSeries(
  history: readonly PracticeSessionResult[],
  focusSessionsCount: number,
): WeeklyPracticeBar[] {
  const days = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
  const baseMinutes = [25, 35, 20, 40, 30, 15, 25];
  return days.map((dayLabel, idx) => {
    const matching = history.filter((_, i) => i % 7 === idx);
    const historyMinutes = matching.reduce((s, item) => s + Math.max(5, Math.round(item.durationSec / 60)), 0);
    const bonusFocus = idx === 6 ? focusSessionsCount * 10 : idx === 4 ? Math.floor(focusSessionsCount / 2) * 10 : 0;
    return {
      dayLabel,
      minutes: baseMinutes[idx] + historyMinutes + bonusFocus,
      sessions: 1 + matching.length + (idx === 6 && focusSessionsCount > 0 ? 1 : 0),
    };
  });
}

export function computeEarnedBadges(params: {
  streakDays: number;
  longestStreak: number;
  practiceCount: number;
  totalProjectsCount: number;
  aboutProfile: AboutProfile;
}): AchievementBadge[] {
  const ieltsNum = Number(params.aboutProfile.ieltsScore) || 0;
  const satNum = Number(params.aboutProfile.satScore) || 0;

  return [
    {
      id: 'badge-streak-7',
      title: '7 kun ketma-ket',
      subtitle: 'Haftalik uzluksiz o‘quv intizomi',
      earned: params.streakDays >= 7 || params.longestStreak >= 7,
      progressText: `${Math.max(params.streakDays, params.longestStreak)} / 7 kun`,
    },
    {
      id: 'badge-practice-10',
      title: 'Practice Master',
      subtitle: 'Kamida 5 ta mashq sessiyasini yakunlash',
      earned: params.practiceCount >= 5,
      progressText: `${params.practiceCount} / 5 sessiya`,
    },
    {
      id: 'badge-ielts',
      title: 'IELTS High Scorer',
      subtitle: 'IELTS 7.5+ darajasini qayd etish',
      earned: ieltsNum >= 7.5,
      progressText: `Joriy: ${params.aboutProfile.ieltsScore}`,
    },
    {
      id: 'badge-sat',
      title: 'SAT Top 5%',
      subtitle: 'SAT 1450+ natija bilan sinxron',
      earned: satNum >= 1450,
      progressText: `Joriy: ${params.aboutProfile.satScore}`,
    },
    {
      id: 'badge-projects',
      title: 'Builder Portfolio',
      subtitle: '3+ loyiha katalogi yaratish',
      earned: params.totalProjectsCount >= 3,
      progressText: `${params.totalProjectsCount} loyiha`,
    },
  ];
}
