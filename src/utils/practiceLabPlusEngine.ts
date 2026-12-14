import {
  resolveTextDirection,
  type StudyLanguageCode,
} from './communityExperienceEngine';

export type DrillSkillType =
  | 'Grammar & Sentence Check'
  | 'Vocabulary in Context'
  | 'Meaning & Translation'
  | 'Short Reading / Comprehension Check';

export type DrillDifficulty = 'Foundation' | 'Intermediate' | 'Exam Ready';

export const DRILL_SKILL_TYPES: readonly DrillSkillType[] = [
  'Grammar & Sentence Check',
  'Vocabulary in Context',
  'Meaning & Translation',
  'Short Reading / Comprehension Check',
];

export const DRILL_DIFFICULTIES: readonly DrillDifficulty[] = [
  'Foundation',
  'Intermediate',
  'Exam Ready',
];

export interface LanguageDrillItem {
  id: string;
  languageCode: StudyLanguageCode;
  skillType: DrillSkillType;
  difficulty: DrillDifficulty;
  prompt: string;
  pinyin?: string;
  passageSnippet?: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
  xpReward: number;
  isCustom?: boolean;
}

export interface PracticeLabStats {
  attempted: number;
  correct: number;
  completedIds: string[];
  missedIds: string[];
}

export const PRACTICE_CUSTOM_DRILLS_KEY = 'ios27_practice_custom_drills_v1';
export const PRACTICE_DRILL_STATS_KEY = 'ios27_practice_drill_stats_v1';

export const INITIAL_LANGUAGE_DRILLS: readonly LanguageDrillItem[] = [
  // EN
  {
    id: 'dr-en-gram',
    languageCode: 'EN',
    skillType: 'Grammar & Sentence Check',
    difficulty: 'Exam Ready',
    prompt: 'Hardly ______ the lecture begun when the electricity flickered.',
    options: ['has', 'had', 'did', 'was'],
    correctIndex: 1,
    explanation: 'Negative adverbial inversion ("Hardly + had + subject + V3") requires past perfect auxiliary "had".',
    xpReward: 25,
  },
  {
    id: 'dr-en-vocab',
    languageCode: 'EN',
    skillType: 'Vocabulary in Context',
    difficulty: 'Intermediate',
    prompt: 'The committee released a ______ report that evaluated both risks and long-term benefits.',
    options: ['balanced', 'fragile', 'temporary', 'casual'],
    correctIndex: 0,
    explanation: '"Balanced" accurately describes a report considering two opposing perspectives fairly.',
    xpReward: 20,
  },
  {
    id: 'dr-en-read',
    languageCode: 'EN',
    skillType: 'Short Reading / Comprehension Check',
    difficulty: 'Exam Ready',
    passageSnippet:
      'Although solar panel installation fees fell by 38% over five years, grid storage batteries remain the primary bottleneck for fully renewable cities.',
    prompt: 'What is currently the main obstacle to 100% renewable cities?',
    options: ['High panel installation fees', 'Limited grid storage batteries', 'Lack of daylight', 'Short roof space'],
    correctIndex: 1,
    explanation: 'The snippet directly states that "grid storage batteries remain the primary bottleneck".',
    xpReward: 25,
  },
  // ZH (with Pinyin!)
  {
    id: 'dr-zh-vocab',
    languageCode: 'ZH',
    skillType: 'Vocabulary in Context',
    difficulty: 'Intermediate',
    prompt: '虽然天气很冷，______ 他每天早上都去公园跑步。',
    pinyin: 'Suīrán tiānqì hěn lěng, ______ tā měitiān zǎoshang dōu qù gōngyuán pǎobù.',
    options: ['因为 (yīnwèi)', '但是 (dànshì)', '所以 (suǒyǐ)', '如果 (rúguǒ)'],
    correctIndex: 1,
    explanation: 'The correlative pair 虽然…但是… (suīrán…dànshì…) expresses contrast ("although…but").',
    xpReward: 25,
  },
  {
    id: 'dr-zh-trans',
    languageCode: 'ZH',
    skillType: 'Meaning & Translation',
    difficulty: 'Foundation',
    prompt: 'Choose the best meaning for: 提高效率',
    pinyin: 'tígāo xiàolǜ',
    options: ['Reduce speed', 'Improve efficiency', 'Cancel schedule', 'Take a break'],
    correctIndex: 1,
    explanation: '提高 (tígāo) = improve/raise; 效率 (xiàolǜ) = efficiency.',
    xpReward: 20,
  },
  // RU
  {
    id: 'dr-ru-gram',
    languageCode: 'RU',
    skillType: 'Grammar & Sentence Check',
    difficulty: 'Intermediate',
    prompt: 'Студенты успешно подготовились ______ экзамену по математике.',
    options: ['о', 'к', 'на', 'от'],
    correctIndex: 1,
    explanation: 'Глагол «подготовиться» требует предлога «к» с дательным падежом (к экзамену).',
    xpReward: 20,
  },
  {
    id: 'dr-ru-trans',
    languageCode: 'RU',
    skillType: 'Meaning & Translation',
    difficulty: 'Exam Ready',
    prompt: 'Как наиболее точно перевести академический термин «достоверный источник»?',
    options: ['Temporary source', 'Reliable source', 'Complex method', 'Brief summary'],
    correctIndex: 1,
    explanation: '«Достоверный» означает проверенный, надёжный — reliable / credible.',
    xpReward: 25,
  },
  // SA (Arabic RTL!)
  {
    id: 'dr-sa-vocab',
    languageCode: 'SA',
    skillType: 'Vocabulary in Context',
    difficulty: 'Intermediate',
    prompt: 'ساهمت المكتبة الرقمية في ______ مهارات القراءة السريعة لدى الطلبة.',
    options: ['تطوير', 'تأخير', 'إلغاء', 'تعقيد'],
    correctIndex: 0,
    explanation: '«تطوير» تعني تنمية وتحسين المهارات، وهي الكلمة الأنسب للسياق الأكاديمي الإيجابي.',
    xpReward: 25,
  },
  {
    id: 'dr-sa-read',
    languageCode: 'SA',
    skillType: 'Short Reading / Comprehension Check',
    difficulty: 'Exam Ready',
    passageSnippet:
      'يعتمد النجاح في اختبارات اللغة الأكاديمية على الممارسة اليومية المنظمة ومراجعة الأخطاء بانتظام.',
    prompt: 'وفقاً للنص، ما العامل الأساسي للنجاح في اختبارات اللغة؟',
    options: ['الحفظ العشوائي فقط', 'الممارسة المنظمة ومراجعة الأخطاء', 'تجنب القراءة السريعة', 'الدراسة مرة في الشهر'],
    correctIndex: 1,
    explanation: 'النص يؤكد بوضوح على الممارسة اليومية المنظمة ومراجعة الأخطاء.',
    xpReward: 30,
  },
  // FR
  {
    id: 'dr-fr-gram',
    languageCode: 'FR',
    skillType: 'Grammar & Sentence Check',
    difficulty: 'Intermediate',
    prompt: 'Bien qu’il ______ tard, elle a terminé son rapport académique.',
    options: ['est', 'soit', 'sera', 'était'],
    correctIndex: 1,
    explanation: 'La locution « bien que » est toujours suivie du subjonctif présent (« soit »).',
    xpReward: 25,
  },
  {
    id: 'dr-fr-trans',
    languageCode: 'FR',
    skillType: 'Meaning & Translation',
    difficulty: 'Foundation',
    prompt: 'Que signifie l’expression « prendre une décision réfléchie » ?',
    options: ['Make a rushed mistake', 'Make a thoughtful decision', 'Avoid an assignment', 'Repeat an essay'],
    correctIndex: 1,
    explanation: '« Réfléchie » signifie bien pensée, mûrement considérée.',
    xpReward: 20,
  },
  // UZ
  {
    id: 'dr-uz-gram',
    languageCode: 'UZ',
    skillType: 'Grammar & Sentence Check',
    difficulty: 'Foundation',
    prompt: 'Qaysi gapda tinish belgisi va imlo qoidalari to‘g‘ri qo‘llangan?',
    options: [
      'Men, ertaga kutubxonaga boraman.',
      'Ustoz dedi: «Bilim — kelajak poydevori».',
      'Biz kitob o‘qidik va, xulosa yozdik.',
      'Bugun darslar tez; tugadi.',
    ],
    correctIndex: 1,
    explanation: 'Ko‘chirma gap oldidan ikki nuqta va qo‘shtirnoq to‘g‘ri qo‘llangan.',
    xpReward: 20,
  },
  {
    id: 'dr-uz-vocab',
    languageCode: 'UZ',
    skillType: 'Vocabulary in Context',
    difficulty: 'Intermediate',
    prompt: 'Ilmiy maqolada muallifning asosiy fikri qanday ataladi?',
    options: ['Tezis', 'Tanaffus', 'Qayd', 'Sana'],
    correctIndex: 0,
    explanation: '«Tezis» — ilmiy yoki publitsistik matnning asosiy isbotlanadigan g‘oyasi.',
    xpReward: 20,
  },
  // TR
  {
    id: 'dr-tr-gram',
    languageCode: 'TR',
    skillType: 'Grammar & Sentence Check',
    difficulty: 'Intermediate',
    prompt: 'Sınavdan yüksek puan alabilmek ______ düzenli olarak pratik yapıyor.',
    options: ['için', 'gibi', 'kadar', 'göre'],
    correctIndex: 0,
    explanation: 'Amaç bildirmek için «-mek için» yapısı kullanılır («alabilmek için»).',
    xpReward: 20,
  },
  {
    id: 'dr-tr-trans',
    languageCode: 'TR',
    skillType: 'Meaning & Translation',
    difficulty: 'Exam Ready',
    prompt: '«Sürdürülebilir gelişim» ifadesinin en doğru karşılığı hangisidir?',
    options: ['Rapid decline', 'Sustainable development', 'Temporary pause', 'Casual reading'],
    correctIndex: 1,
    explanation: '«Sürdürülebilir» = sustainable, «gelişim» = development.',
    xpReward: 25,
  },
];

export function resolveDrillDirection(drill: Pick<LanguageDrillItem, 'languageCode' | 'prompt'>): 'ltr' | 'rtl' {
  if (drill.languageCode === 'SA') return 'rtl';
  return resolveTextDirection(drill.languageCode, drill.prompt);
}

export function filterLanguageDrills(
  drills: readonly LanguageDrillItem[],
  opts: {
    language: 'ALL' | StudyLanguageCode;
    skillType: 'ALL' | DrillSkillType;
    difficulty: 'ALL' | DrillDifficulty;
    query: string;
    missedOnly?: boolean;
    missedIds?: readonly string[];
  },
): LanguageDrillItem[] {
  const q = opts.query.trim().toLowerCase();
  const missedSet = new Set(opts.missedIds ?? []);
  return drills.filter((d) => {
    if (opts.language !== 'ALL' && d.languageCode !== opts.language) return false;
    if (opts.skillType !== 'ALL' && d.skillType !== opts.skillType) return false;
    if (opts.difficulty !== 'ALL' && d.difficulty !== opts.difficulty) return false;
    if (opts.missedOnly && !missedSet.has(d.id)) return false;
    if (
      q &&
      !d.prompt.toLowerCase().includes(q) &&
      !d.skillType.toLowerCase().includes(q) &&
      !(d.pinyin ?? '').toLowerCase().includes(q) &&
      !d.explanation.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });
}

export function computeDrillAccuracy(stats: Pick<PracticeLabStats, 'attempted' | 'correct'>): number {
  if (stats.attempted <= 0) return 0;
  return Math.round((stats.correct / stats.attempted) * 100);
}

export function recordDrillOutcome(
  stats: PracticeLabStats,
  drillId: string,
  isCorrect: boolean,
): PracticeLabStats {
  const completedSet = new Set(stats.completedIds);
  const missedSet = new Set(stats.missedIds);
  if (isCorrect) {
    completedSet.add(drillId);
    missedSet.delete(drillId);
  } else {
    missedSet.add(drillId);
  }
  return {
    attempted: stats.attempted + 1,
    correct: stats.correct + (isCorrect ? 1 : 0),
    completedIds: [...completedSet],
    missedIds: [...missedSet],
  };
}
