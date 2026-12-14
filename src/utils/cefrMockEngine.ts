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

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type CefrSkillKey = 'listening' | 'reading' | 'writing' | 'speaking';

export const CEFR_LEVELS: readonly CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export interface CefrListeningPart {
  partNumber: 1 | 2 | 3;
  title: string;
  transcript: string;
  durationSec: number;
}

export interface CefrQuestionItem {
  id: string;
  skill: 'listening' | 'reading';
  number: number;
  errorCategory: string;
  prompt: string;
  options: readonly string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface CefrMockSummary {
  id: string;
  mockNumber: number;
  code: string;
  title: string;
  level: CefrLevel;
  languageCode: StudyLanguageCode;
  topic: string;
  durationMinutes: number;
  xpReward: number;
  isCustom?: boolean;
}

export interface CefrMockFull extends CefrMockSummary {
  listeningParts: readonly CefrListeningPart[];
  readingPassages: readonly { label: string; text: string }[];
  questions: readonly CefrQuestionItem[];
  writingPrompt: string;
  writingUpgradeTip: string;
  speakingPrompt: {
    topic: string;
    bullets: readonly string[];
    prepSeconds: number;
    talkSeconds: number;
  };
}

export interface CefrAttemptRecord {
  id: string;
  mockId: string;
  mockCode: string;
  mockTitle: string;
  languageCode: StudyLanguageCode;
  mode: 'exam' | 'practice';
  dateIso: string;
  overallLevel: CefrLevel;
  skillLevels: Record<CefrSkillKey, CefrLevel>;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  xpEarned: number;
}

export const CEFR_TOTAL_MOCKS = 1000;
export const CEFR_CUSTOM_MOCKS_KEY = 'ios27_cefr_custom_mocks_v1';
export const CEFR_ATTEMPTS_KEY = 'ios27_cefr_attempts_v1';
export const CEFR_BOOKMARKS_KEY = 'ios27_cefr_bookmarks_v1';
export const CEFR_MISTAKES_KEY = 'ios27_cefr_mistakes_v1';

const CEFR_TOPICS_BY_LANG: Record<StudyLanguageCode, readonly string[]> = {
  EN: ['Academic Debate & Media Literacy', 'Sustainable Cities & Policy', 'Workplace Ethics & Innovation'],
  ZH: ['数字教育与汉语表达 (Digital Education)', '城市交通与环保 (Urban Mobility)', '跨文化交流与职业发展 (Cross-Cultural)'],
  RU: ['Академическая дискуссия и медиаграмотность', 'Экология городов и технологии', 'Культура чтения и научный стиль'],
  SA: ['التعليم الرقمي والبحث العلمي', 'المدن الذكية والاستدامة البيئية', 'التواصل الأكاديمي والثقافة المعاصرة'],
  FR: ['Éducation numérique et esprit critique', 'Transition écologique urbaine', 'Communication professionnelle DELF/DALF'],
  UZ: ['Akademik nutq va tahliliy o‘qish', 'Raqamli ta’lim va innovatsiyalar', 'Milliy va xalqaro sertifikat tayyorgarligi'],
  TR: ['Akademik okuma ve medya okuryazarlığı', 'Sürdürülebilir şehirler ve teknoloji', 'TÖMER konuşma ve yazma pratiği'],
};

export const INITIAL_CEFR_ATTEMPTS: readonly CefrAttemptRecord[] = [
  {
    id: 'cefr-att-1',
    mockId: 'cefr-mock-0001',
    mockCode: '#0001',
    mockTitle: 'CEFR Mock #0001 · A1 · EN',
    languageCode: 'EN',
    mode: 'practice',
    dateIso: '2026-12-02',
    overallLevel: 'B2',
    skillLevels: { listening: 'B2', reading: 'C1', writing: 'B2', speaking: 'B2' },
    scorePercent: 78,
    correctCount: 5,
    totalQuestions: 6,
    xpEarned: 75,
  },
  {
    id: 'cefr-att-2',
    mockId: 'cefr-mock-0011',
    mockCode: '#0011',
    mockTitle: 'CEFR Mock #0011 · C1 · SA',
    languageCode: 'SA',
    mode: 'exam',
    dateIso: '2026-12-08',
    overallLevel: 'C1',
    skillLevels: { listening: 'C1', reading: 'C1', writing: 'B2', speaking: 'C1' },
    scorePercent: 85,
    correctCount: 5,
    totalQuestions: 6,
    xpEarned: 115,
  },
];

export function cefrLevelIndex(lvl: CefrLevel): number {
  return CEFR_LEVELS.indexOf(lvl);
}

export function indexToCefrLevel(idx: number): CefrLevel {
  return CEFR_LEVELS[Math.max(0, Math.min(CEFR_LEVELS.length - 1, Math.round(idx)))];
}

export function buildCefrMockSummary(num: number): CefrMockSummary {
  const n = Math.max(1, Math.min(CEFR_TOTAL_MOCKS, Math.floor(num)));
  const lang = STUDY_LANGUAGE_TRACKS[(n - 1) % STUDY_LANGUAGE_TRACKS.length].code;
  const level = CEFR_LEVELS[(n - 1) % CEFR_LEVELS.length];
  const topics = CEFR_TOPICS_BY_LANG[lang];
  const topic = topics[(n - 1) % topics.length];
  const code = formatNumberedCode(n);

  return {
    id: `cefr-mock-${String(n).padStart(4, '0')}`,
    mockNumber: n,
    code,
    title: `CEFR ${code} · ${level} · ${lang} — ${topic}`,
    level,
    languageCode: lang,
    topic,
    durationMinutes: 140,
    xpReward: 115,
  };
}

let cachedCefrMocks: CefrMockSummary[] | null = null;

export function getAllCefrMocks(): readonly CefrMockSummary[] {
  if (!cachedCefrMocks) {
    cachedCefrMocks = Array.from({ length: CEFR_TOTAL_MOCKS }, (_, idx) =>
      buildCefrMockSummary(idx + 1),
    );
  }
  return cachedCefrMocks;
}

export function resolveCefrDirection(lang: StudyLanguageCode, sample = ''): 'ltr' | 'rtl' {
  if (lang === 'SA') return 'rtl';
  return resolveTextDirection(lang, sample);
}

export function generateCefrMockFull(summary: CefrMockSummary): CefrMockFull {
  const s = summary.mockNumber;
  const pct = 18 + (s % 24);
  const year = 2024 + (s % 3);
  const isArabic = summary.languageCode === 'SA';

  const listeningParts: CefrListeningPart[] = isArabic
    ? [
        {
          partNumber: 1,
          title: 'الجزء الأول · حوار أكاديمي حول المهارات الرقمية',
          durationSec: 110,
          transcript: `أشار الباحث في ندوة ${year} حول ${summary.topic} إلى أن القراءة التحليلية اليومية ترفع كفاءة الفهم بنسبة ${pct} في المئة.`,
        },
        {
          partNumber: 2,
          title: 'الجزء الثاني · إرشادات القاعة المركزية',
          durationSec: 135,
          transcript: 'يرجى تسليم بطاقات الملاحظات عند مكتب الاستقبال الشرقي قبل بدء النقاش المسائي.',
        },
        {
          partNumber: 3,
          title: 'الجزء الثالث · خلاصة المحاضرة',
          durationSec: 150,
          transcript: 'الجمع بين الاستماع النشط وكتابة الملخصات الأسبوعية يسرّع الوصول إلى مستوى C1.',
        },
      ]
    : [
        {
          partNumber: 1,
          title: `Part 1 · ${summary.level} Dialogue (${summary.languageCode})`,
          durationSec: 110,
          transcript: `During the ${year} seminar on ${summary.topic}, speakers emphasized that structured daily practice increased retention by ${pct} percent across ${summary.level} learners.`,
        },
        {
          partNumber: 2,
          title: 'Part 2 · Campus & Library Announcement',
          durationSec: 135,
          transcript: 'Candidates should collect printed reference glossaries at the East Courtyard Desk before the afternoon workshop.',
        },
        {
          partNumber: 3,
          title: 'Part 3 · Academic Expert Summary',
          durationSec: 150,
          transcript: 'Combining active listening with weekly mistake reviews remains the fastest pathway to steady CEFR progression.',
        },
      ];

  const readingPassages = isArabic
    ? [
        {
          label: 'أ',
          text: `تشير دراسات ${year} المتعلقة بموضوع (${summary.topic}) في مستوى ${summary.level} إلى تحسن ملموس بنسبة ${pct}% عند دمج القراءة المكثفة مع تلخيص الأفكار الرئيسية.`,
        },
        {
          label: 'ب',
          text: 'كما يؤكد الخبراء أن استخدام الروابط المنطقية الواضحة وتجنب التكرار يعززان جودة التعبير الكتابي والشفهي معاً.',
        },
      ]
    : [
        {
          label: 'A',
          text: `Recent ${year} studies focusing on ${summary.topic} at CEFR ${summary.level} show a ${pct}% comprehension gain when learners pair timed reading with active vocabulary mapping.`,
        },
        {
          label: 'B',
          text: 'Assessors further highlight that clear discourse connectors and precise register control separate upper-tier candidates from average responses.',
        },
      ];

  const questions: CefrQuestionItem[] = isArabic
    ? [
        {
          id: `${summary.id}-l1`,
          skill: 'listening',
          number: 1,
          errorCategory: 'Listening Detail',
          prompt: 'بأي نسبة ارتفعت كفاءة الفهم بفضل القراءة التحليلية اليومية؟',
          options: [`${pct - 5}%`, `${pct}%`, `${pct + 10}%`, '60%'],
          correctIndex: 1,
          hint: 'راجع النسبة المذكورة في الجزء الأول.',
          explanation: `ذكر المتحدث ارتفاع كفاءة الفهم بنسبة ${pct}%.`,
        },
        {
          id: `${summary.id}-l2`,
          skill: 'listening',
          number: 2,
          errorCategory: 'Location & Context',
          prompt: 'أين تُسلَّم بطاقات الملاحظات قبل بدء النقاش؟',
          options: ['المدخل الغربي', 'مكتب الاستقبال الشرقي', 'المختبر رقم 3', 'المكتبة القديمة'],
          correctIndex: 1,
          hint: 'ابحث عن كلمة الاستقبال في الجزء الثاني.',
          explanation: 'ورد في الجزء الثاني: عند مكتب الاستقبال الشرقي.',
        },
        {
          id: `${summary.id}-r1`,
          skill: 'reading',
          number: 3,
          errorCategory: 'Reading Inference',
          prompt: 'ما العامل الذي يعزز جودة التعبير الكتابي والشفهي وفق الفقرة (ب)؟',
          options: [
            'تجنب القراءة السريعة',
            'استخدام الروابط المنطقية الواضحة',
            'حذف الأمثلة',
            'تقليص المفردات',
          ],
          correctIndex: 1,
          hint: 'انظر إلى بداية الفقرة (ب).',
          explanation: 'الفقرة (ب) تذكر أن الروابط المنطقية الواضحة تعزز جودة التعبير.',
        },
        {
          id: `${summary.id}-r2`,
          skill: 'reading',
          number: 4,
          errorCategory: 'Academic Synthesis',
          prompt: `في أي عام أُجريت الدراسات المذكورة في الفقرة (أ)؟`,
          options: ['2020', String(year), '2018', '2029'],
          correctIndex: 1,
          hint: 'تحقق من الرقم في السطر الأول.',
          explanation: `أشارت الفقرة (أ) إلى دراسات عام ${year}.`,
        },
      ]
    : [
        {
          id: `${summary.id}-l1`,
          skill: 'listening',
          number: 1,
          errorCategory: 'Listening Detail',
          prompt: `Listening Part 1: By how much did structured daily practice raise retention for ${summary.level} learners?`,
          options: [`${pct - 4}%`, `${pct}%`, `${pct + 7}%`, '55%'],
          correctIndex: 1,
          hint: 'Check the exact percentage cited in Part 1.',
          explanation: `Part 1 notes a ${pct} percent gain in retention.`,
        },
        {
          id: `${summary.id}-l2`,
          skill: 'listening',
          number: 2,
          errorCategory: 'Context & Instruction',
          prompt: 'Listening Part 2: Where should candidates collect printed reference glossaries?',
          options: ['North Gate', 'East Courtyard Desk', 'Main Cafeteria', 'Hall 4'],
          correctIndex: 1,
          hint: 'Listen for the desk mentioned before the workshop.',
          explanation: 'Part 2 specifies the East Courtyard Desk.',
        },
        {
          id: `${summary.id}-r1`,
          skill: 'reading',
          number: 3,
          errorCategory: 'Reading Comprehension',
          prompt: `Reading Paragraph A: In ${year}, what paired method yielded a ${pct}% comprehension gain?`,
          options: [
            'Passive video watching only',
            'Timed reading paired with active vocabulary mapping',
            'Skipping grammar exercises',
            'Memorizing page numbers',
          ],
          correctIndex: 1,
          hint: 'Look at the final clause of Paragraph A.',
          explanation: 'Paragraph A attributes the gain to timed reading paired with active vocabulary mapping.',
        },
        {
          id: `${summary.id}-r2`,
          skill: 'reading',
          number: 4,
          errorCategory: 'Discourse & Register',
          prompt: 'Reading Paragraph B: What separates upper-tier candidates according to assessors?',
          options: [
            'Extremely short sentences',
            'Clear discourse connectors and precise register control',
            'Avoiding conclusions',
            'Informal slang',
          ],
          correctIndex: 1,
          hint: 'Check the subject of "separate upper-tier candidates" in Paragraph B.',
          explanation: 'Assessors emphasize clear discourse connectors and precise register control.',
        },
      ];

  return {
    ...summary,
    listeningParts,
    readingPassages,
    questions,
    writingPrompt: isArabic
      ? `اكتب مقالاً أكاديمياً من 150 إلى 220 كلمة (${summary.level}) حول: ${summary.topic} مع مقدمة واضحة وأمثلة مترابطة.`
      : `Write a structured ${summary.level} response (140–220 words) in ${summary.languageCode} discussing ${summary.topic}. Include a clear thesis, two supporting arguments, and a balanced conclusion.`,
    writingUpgradeTip: isArabic
      ? 'استخدم عبارات الربط مثل: علاوة على ذلك، من ناحية أخرى، وفي الختام.'
      : 'Upgrade tip: include cohesive signposts (However, Moreover, Consequently) and varied complex clauses.',
    speakingPrompt: {
      topic: isArabic
        ? `تحدث لمدة دقيقتين (${summary.level}) عن تجربة شخصية مرتبطة بموضوع: ${summary.topic}.`
        : `Speak for 2 minutes (${summary.level} level) about a practical experience related to ${summary.topic}.`,
      bullets: isArabic
        ? ['الفكرة الأساسية للموضوع', 'مثال واقعي أو تجربة تعليمية', 'أبرز التحديات والحلول المقترحة']
        : ['Main context and relevance', 'Concrete example from study or daily life', 'Future impact and takeaway'],
      prepSeconds: 60,
      talkSeconds: 120,
    },
  };
}

export function filterCefrMocks(
  mocks: readonly CefrMockSummary[],
  opts: {
    level: 'ALL' | CefrLevel;
    language: 'ALL' | StudyLanguageCode;
    query: string;
    onlyBookmarked?: boolean;
    bookmarkedIds?: readonly string[];
  },
): CefrMockSummary[] {
  const q = opts.query.trim().toLowerCase().replace(/^#/, '');
  const bmSet = new Set(opts.bookmarkedIds ?? []);
  return mocks.filter((m) => {
    if (opts.level !== 'ALL' && m.level !== opts.level) return false;
    if (opts.language !== 'ALL' && m.languageCode !== opts.language) return false;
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

export function recommendNextCefrMock(params: {
  currentLevel: CefrLevel;
  targetLevel: CefrLevel;
  languageFilter: 'ALL' | StudyLanguageCode;
  skillEstimates: Record<CefrSkillKey, CefrLevel>;
  allMocks: readonly CefrMockSummary[];
  completedMockIds: readonly string[];
}): { mock: CefrMockSummary; weakestSkill: CefrSkillKey; reason: string } {
  const skills: CefrSkillKey[] = ['listening', 'reading', 'writing', 'speaking'];
  let weakestSkill: CefrSkillKey = 'writing';
  let minIdx = 99;
  for (const s of skills) {
    const idx = cefrLevelIndex(params.skillEstimates[s]);
    if (idx < minIdx) {
      minIdx = idx;
      weakestSkill = s;
    }
  }

  const desiredLevel =
    cefrLevelIndex(params.targetLevel) > cefrLevelIndex(params.currentLevel)
      ? indexToCefrLevel(cefrLevelIndex(params.currentLevel) + 1)
      : params.targetLevel;

  const doneSet = new Set(params.completedMockIds);
  const candidate =
    params.allMocks.find(
      (m) =>
        m.level === desiredLevel &&
        (params.languageFilter === 'ALL' || m.languageCode === params.languageFilter) &&
        !doneSet.has(m.id),
    ) ??
    params.allMocks.find((m) => m.level === desiredLevel && !doneSet.has(m.id)) ??
    params.allMocks[0];

  return {
    mock: candidate,
    weakestSkill,
    reason: `Hozirgi daraja ${params.currentLevel}, eng zaif ko‘nikma ${weakestSkill.toUpperCase()} (${params.skillEstimates[weakestSkill]}). Maqsad ${params.targetLevel} sari ${candidate.code} (${candidate.level} · ${candidate.languageCode}) tavsiya etiladi.`,
  };
}

export function buildCefrGapRoadmap(currentLevel: CefrLevel, targetLevel: CefrLevel): string[] {
  const diff = cefrLevelIndex(targetLevel) - cefrLevelIndex(currentLevel);
  if (diff <= 0) {
    return [
      `${targetLevel} darajasiga chiqdingiz! C1–C2 akademik audio va erkin nutq bilan darajani mustahkamlang.`,
    ];
  }
  return [
    `${currentLevel} → ${targetLevel} oralig‘ida ${diff} ta CEFR pog‘onasi mavjud.`,
    `Har haftada kamida 2 ta Listening + Transcript (0.8x → 1.0x → 1.25x) sessiyasini yakunlang.`,
    `Writing bo‘limida bog‘lovchi so‘zlar va CEFR Mistake Vault xatolarini qayta yechib chiqing.`,
  ];
}

export function gradeCefrMockAttempt(params: {
  mock: CefrMockFull;
  mode: 'exam' | 'practice';
  answers: Record<string, number>;
  writingText: string;
}): {
  attempt: CefrAttemptRecord;
  domainMistakes: DomainMistakeRecord[];
  globalMistakes: MistakeEntry[];
} {
  let lOk = 0;
  let lTot = 0;
  let rOk = 0;
  let rTot = 0;
  const domainMistakes: DomainMistakeRecord[] = [];
  const globalMistakes: MistakeEntry[] = [];

  for (const q of params.mock.questions) {
    const picked = params.answers[q.id];
    const ok = picked === q.correctIndex;
    if (q.skill === 'listening') {
      lTot += 1;
      if (ok) lOk += 1;
    } else {
      rTot += 1;
      if (ok) rOk += 1;
    }

    if (!ok) {
      const { domainRecord, globalEntry } = createSyncedMistakePair({
        platform: 'cefr',
        subject: 'General',
        mockId: params.mock.id,
        mockCode: params.mock.code,
        domain: `${params.mock.languageCode} ${q.skill.toUpperCase()}`,
        mistakeType: q.errorCategory,
        question: q.prompt,
        chosenAnswer: picked !== undefined ? q.options[picked] : 'Belgilanmadi',
        correctAnswer: q.options[q.correctIndex],
        explanation: q.explanation,
      });
      domainMistakes.push(domainRecord);
      globalMistakes.push(globalEntry);
    }
  }

  const baseIdx = cefrLevelIndex(params.mock.level);
  const ratioLevel = (c: number, t: number): CefrLevel => {
    const ratio = c / Math.max(1, t);
    if (ratio >= 0.95) return indexToCefrLevel(Math.max(baseIdx, 3));
    if (ratio >= 0.5) return indexToCefrLevel(baseIdx);
    return indexToCefrLevel(Math.max(0, baseIdx - 1));
  };

  const listeningLvl = ratioLevel(lOk, lTot);
  const readingLvl = ratioLevel(rOk, rTot);
  const words = countTextWords(params.writingText);
  const writingLvl: CefrLevel =
    words >= 120 ? indexToCefrLevel(Math.max(baseIdx, 3)) : words >= 50 ? params.mock.level : 'B1';
  const speakingLvl = indexToCefrLevel(
    Math.round((cefrLevelIndex(listeningLvl) + cefrLevelIndex(readingLvl)) / 2),
  );
  const overallLevel = indexToCefrLevel(
    Math.round(
      (cefrLevelIndex(listeningLvl) +
        cefrLevelIndex(readingLvl) +
        cefrLevelIndex(writingLvl) +
        cefrLevelIndex(speakingLvl)) /
        4,
    ),
  );

  const correctCount = lOk + rOk;
  const totalQuestions = lTot + rTot;
  const scorePercent = Math.round((correctCount / Math.max(1, totalQuestions)) * 100);
  const xpEarned =
    params.mode === 'exam'
      ? params.mock.xpReward
      : Math.max(35, Math.round(params.mock.xpReward * 0.65));

  return {
    attempt: {
      id: `cefr-att-${Date.now()}`,
      mockId: params.mock.id,
      mockCode: params.mock.code,
      mockTitle: params.mock.title,
      languageCode: params.mock.languageCode,
      mode: params.mode,
      dateIso: new Date().toISOString().slice(0, 10),
      overallLevel,
      skillLevels: {
        listening: listeningLvl,
        reading: readingLvl,
        writing: writingLvl,
        speaking: speakingLvl,
      },
      scorePercent,
      correctCount,
      totalQuestions,
      xpEarned,
    },
    domainMistakes,
    globalMistakes,
  };
}
