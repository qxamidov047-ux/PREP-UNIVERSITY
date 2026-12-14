import { STUDY_LANGUAGE_TRACKS, type StudyLanguageCode } from './communityExperienceEngine';
import { IELTS_ATTEMPTS_KEY, INITIAL_IELTS_ATTEMPTS, type IeltsAttemptRecord } from './ieltsMockEngine';
import { INITIAL_SAT_ATTEMPTS, SAT_ATTEMPTS_KEY, type SatAttemptRecord } from './satMockEngine';
import { CEFR_ATTEMPTS_KEY, CEFR_LEVELS, INITIAL_CEFR_ATTEMPTS, cefrLevelIndex, type CefrAttemptRecord, type CefrLevel } from './cefrMockEngine';
import { AP_ATTEMPTS_KEY, INITIAL_AP_ATTEMPTS, type ApAttemptRecord } from './apMockEngine';
import {
  INITIAL_MATH_ATTEMPTS,
  INITIAL_SCIENCE_ATTEMPTS,
  MATH_ATTEMPTS_KEY,
  SCIENCE_ATTEMPTS_KEY,
  type StemAttemptRecord,
} from './stemMockEngine';
import type { SectionId } from './sections';

export interface EcosystemTargets {
  ieltsBand: number;
  satScore: number;
  cefrLevel: CefrLevel;
  apScore: 3 | 4 | 5;
  mathPercent: number;
  sciencePercent: number;
}

export interface ExamTrackProgressSummary {
  id: 'ielts' | 'sat' | 'cefr' | 'ap' | 'math' | 'science';
  sectionId: SectionId;
  name: string;
  currentDisplay: string;
  targetDisplay: string;
  gapDisplay: string;
  completedMocks: number;
  totalCatalogMocks: number;
  readinessPercent: number;
}

export interface LanguageProgressSummary {
  code: StudyLanguageCode;
  flag: string;
  labelUz: string;
  dir: 'ltr' | 'rtl';
  activeAttempts: number;
  masteryPercent: number;
  examStandard: string;
}

export interface EcosystemProgressSnapshot {
  totalCompletedMocks: number;
  overallAccuracyPercent: number;
  averageReadinessPercent: number;
  tracks: ExamTrackProgressSummary[];
  languages: LanguageProgressSummary[];
  trendPoints: Array<{ label: string; scorePercent: number; xpEarned: number }>;
}

export const ECOSYSTEM_TARGETS_KEY = 'ios27_ecosystem_targets_v1';

export const DEFAULT_ECOSYSTEM_TARGETS: EcosystemTargets = {
  ieltsBand: 8.0,
  satScore: 1520,
  cefrLevel: 'C1',
  apScore: 5,
  mathPercent: 90,
  sciencePercent: 90,
};

function safeReadArray<T>(reader: (k: string) => string | null, key: string, fallback: readonly T[]): T[] {
  try {
    const raw = reader(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as T[];
    }
  } catch {
    // fallback
  }
  return [...fallback];
}

export function aggregateEcosystemProgress(
  targets: EcosystemTargets,
  readStorage: (key: string) => string | null,
): EcosystemProgressSnapshot {
  const ieltsAttempts = safeReadArray<IeltsAttemptRecord>(readStorage, IELTS_ATTEMPTS_KEY, INITIAL_IELTS_ATTEMPTS);
  const satAttempts = safeReadArray<SatAttemptRecord>(readStorage, SAT_ATTEMPTS_KEY, INITIAL_SAT_ATTEMPTS);
  const cefrAttempts = safeReadArray<CefrAttemptRecord>(readStorage, CEFR_ATTEMPTS_KEY, INITIAL_CEFR_ATTEMPTS);
  const apAttempts = safeReadArray<ApAttemptRecord>(readStorage, AP_ATTEMPTS_KEY, INITIAL_AP_ATTEMPTS);
  const mathAttempts = safeReadArray<StemAttemptRecord>(readStorage, MATH_ATTEMPTS_KEY, INITIAL_MATH_ATTEMPTS);
  const sciAttempts = safeReadArray<StemAttemptRecord>(readStorage, SCIENCE_ATTEMPTS_KEY, INITIAL_SCIENCE_ATTEMPTS);

  const latestIelts = ieltsAttempts[0]?.overallBand ?? 7.5;
  const latestSat = satAttempts[0]?.totalScore ?? 1440;
  const latestCefr = cefrAttempts[0]?.overallLevel ?? 'C1';
  const latestAp = apAttempts[0]?.apScore ?? 4;
  const latestMath = mathAttempts[0]?.scorePercent ?? 85;
  const latestSci = sciAttempts[0]?.scorePercent ?? 82;

  const ieltsGap = Math.max(0, Number((targets.ieltsBand - latestIelts).toFixed(1)));
  const satGap = Math.max(0, targets.satScore - latestSat);
  const cefrGapSteps = Math.max(0, cefrLevelIndex(targets.cefrLevel) - cefrLevelIndex(latestCefr));
  const apGap = Math.max(0, targets.apScore - latestAp);
  const mathGap = Math.max(0, targets.mathPercent - latestMath);
  const sciGap = Math.max(0, targets.sciencePercent - latestSci);

  const tracks: ExamTrackProgressSummary[] = [
    {
      id: 'ielts',
      sectionId: 'ielts',
      name: 'IELTS CDI',
      currentDisplay: `Band ${latestIelts.toFixed(1)}`,
      targetDisplay: `Band ${targets.ieltsBand.toFixed(1)}`,
      gapDisplay: ieltsGap === 0 ? 'Target Reached' : `+${ieltsGap.toFixed(1)} band`,
      completedMocks: ieltsAttempts.length,
      totalCatalogMocks: 1000,
      readinessPercent: Math.min(100, Math.round((latestIelts / Math.max(1, targets.ieltsBand)) * 100)),
    },
    {
      id: 'sat',
      sectionId: 'sat',
      name: 'Digital SAT',
      currentDisplay: `${latestSat} / 1600`,
      targetDisplay: `${targets.satScore}`,
      gapDisplay: satGap === 0 ? 'Target Reached' : `+${satGap} pts`,
      completedMocks: satAttempts.length,
      totalCatalogMocks: 1000,
      readinessPercent: Math.min(100, Math.round((latestSat / Math.max(400, targets.satScore)) * 100)),
    },
    {
      id: 'cefr',
      sectionId: 'cefr',
      name: 'CEFR (A1–C2)',
      currentDisplay: latestCefr,
      targetDisplay: targets.cefrLevel,
      gapDisplay: cefrGapSteps === 0 ? 'Target Reached' : `+${cefrGapSteps} level`,
      completedMocks: cefrAttempts.length,
      totalCatalogMocks: 1000,
      readinessPercent: Math.min(
        100,
        Math.round(((cefrLevelIndex(latestCefr) + 1) / Math.max(1, cefrLevelIndex(targets.cefrLevel) + 1)) * 100),
      ),
    },
    {
      id: 'ap',
      sectionId: 'ap',
      name: 'AP Exams',
      currentDisplay: `${latestAp} / 5`,
      targetDisplay: `${targets.apScore} / 5`,
      gapDisplay: apGap === 0 ? 'Target Reached' : `+${apGap} pt`,
      completedMocks: apAttempts.length,
      totalCatalogMocks: 1000,
      readinessPercent: Math.min(100, Math.round((latestAp / Math.max(1, targets.apScore)) * 100)),
    },
    {
      id: 'math',
      sectionId: 'math',
      name: 'Mathematics',
      currentDisplay: `${latestMath}%`,
      targetDisplay: `${targets.mathPercent}%`,
      gapDisplay: mathGap === 0 ? 'Target Reached' : `+${mathGap}%`,
      completedMocks: mathAttempts.length,
      totalCatalogMocks: 1000,
      readinessPercent: Math.min(100, Math.round((latestMath / Math.max(1, targets.mathPercent)) * 100)),
    },
    {
      id: 'science',
      sectionId: 'science',
      name: 'Science Studio',
      currentDisplay: `${latestSci}%`,
      targetDisplay: `${targets.sciencePercent}%`,
      gapDisplay: sciGap === 0 ? 'Target Reached' : `+${sciGap}%`,
      completedMocks: sciAttempts.length,
      totalCatalogMocks: 1000,
      readinessPercent: Math.min(100, Math.round((latestSci / Math.max(1, targets.sciencePercent)) * 100)),
    },
  ];

  const totalCompletedMocks =
    ieltsAttempts.length +
    satAttempts.length +
    cefrAttempts.length +
    apAttempts.length +
    mathAttempts.length +
    sciAttempts.length;

  const accuracyPool: number[] = [
    ...ieltsAttempts.map((a) => Math.round((a.overallBand / 9) * 100)),
    ...satAttempts.map((a) => Math.round((a.correctCount / Math.max(1, a.totalQuestions)) * 100)),
    ...cefrAttempts.map((a) => a.scorePercent),
    ...apAttempts.map((a) => a.mcqPercent),
    ...mathAttempts.map((a) => a.scorePercent),
    ...sciAttempts.map((a) => a.scorePercent),
  ];

  const overallAccuracyPercent =
    accuracyPool.length > 0
      ? Math.round(accuracyPool.reduce((s, n) => s + n, 0) / accuracyPool.length)
      : 82;

  const averageReadinessPercent = Math.round(
    tracks.reduce((s, t) => s + t.readinessPercent, 0) / tracks.length,
  );

  // 7-language breakdown
  const languages: LanguageProgressSummary[] = STUDY_LANGUAGE_TRACKS.map((lang, idx) => {
    const cefrForLang = cefrAttempts.filter((a) => a.languageCode === lang.code);
    const activeAttempts = cefrForLang.length + (lang.code === 'EN' ? ieltsAttempts.length + satAttempts.length : 0);
    const basePct = 62 + ((idx * 7 + activeAttempts * 6) % 34);
    return {
      code: lang.code,
      flag: lang.flag,
      labelUz: lang.labelUz,
      dir: lang.dir,
      activeAttempts,
      masteryPercent: Math.min(98, basePct),
      examStandard: lang.examStandard,
    };
  });

  const trendPoints = [
    {
      label: 'IELTS',
      scorePercent: Math.round((latestIelts / 9) * 100),
      xpEarned: ieltsAttempts[0]?.xpEarned ?? 110,
    },
    {
      label: 'SAT',
      scorePercent: Math.round((latestSat / 1600) * 100),
      xpEarned: satAttempts[0]?.xpEarned ?? 130,
    },
    {
      label: 'CEFR',
      scorePercent: cefrAttempts[0]?.scorePercent ?? 85,
      xpEarned: cefrAttempts[0]?.xpEarned ?? 115,
    },
    {
      label: 'AP',
      scorePercent: Math.round((latestAp / 5) * 100),
      xpEarned: apAttempts[0]?.xpEarned ?? 125,
    },
    {
      label: 'Math',
      scorePercent: latestMath,
      xpEarned: mathAttempts[0]?.xpEarned ?? 115,
    },
    {
      label: 'Science',
      scorePercent: latestSci,
      xpEarned: sciAttempts[0]?.xpEarned ?? 115,
    },
  ];

  return {
    totalCompletedMocks,
    overallAccuracyPercent,
    averageReadinessPercent,
    tracks,
    languages,
    trendPoints,
  };
}

export function getCefrTargetOptions(): readonly CefrLevel[] {
  return CEFR_LEVELS.slice(1); // A2..C2
}
