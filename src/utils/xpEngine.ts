import type { LocalizedText } from './i18n';
import type { UpgradeTierId } from './upgradeEngine';

export const XP_RATES = {
  goalDone: 120,
  studyTaskDone: 50,
  practiceCorrect: 40,
  universitySaved: 30,
  bookPageRead: 1,
  focusSession: 25,
} as const;

export interface XpWorkspaceInput {
  goalsDoneCount: number;
  studyTasksDoneCount: number;
  practiceCorrectCount: number;
  bookPagesRead: number;
  savedUniversitiesCount: number;
  focusSessionsCount?: number;
  bonusXp?: number;
}

export interface XpBreakdown {
  goalsXp: number;
  studyTasksXp: number;
  practiceXp: number;
  booksXp: number;
  universitiesXp: number;
  focusXp: number;
}

export interface XpLevelInfo {
  level: number;
  rankTitle: LocalizedText;
  currentLevelFloorXp: number;
  nextLevelFloorXp: number;
  currentLevelXp: number;
  nextLevelRequiredXp: number;
  xpToNextLevel: number;
  progressPercent: number;
}

export interface XpWorkspaceSummary {
  baseXp: number;
  multiplier: number;
  totalXp: number;
  tierId: UpgradeTierId;
  breakdown: XpBreakdown;
  levelInfo: XpLevelInfo;
}

export interface XpSimulationResult {
  baseXp: number;
  multiplier: number;
  calculatedXp: number;
  projected30dXp: number;
  levelInfo: XpLevelInfo;
  projected30dLevelInfo: XpLevelInfo;
}

const RANK_TITLES: readonly LocalizedText[] = [
  { uz: 'Boshlovchi', en: 'Starter', ru: 'Новичок' },
  { uz: 'Izlanuvchi', en: 'Explorer', ru: 'Исследователь' },
  { uz: 'Tadqiqotchi', en: 'Scholar', ru: 'Учёный' },
  { uz: 'Analitik', en: 'Analyst', ru: 'Аналитик' },
  { uz: 'Strateg', en: 'Strategist', ru: 'Стратег' },
  { uz: 'Mentor', en: 'Mentor', ru: 'Ментор' },
  { uz: 'Grandmaster', en: 'Grandmaster', ru: 'Грандмастер' },
];

export function getTierXpMultiplier(tierId: UpgradeTierId): number {
  switch (tierId) {
    case 'plus':
      return 2;
    case 'pro':
      return 3;
    case 'ultra':
      return 5;
    case 'free':
    default:
      return 1;
  }
}

export function getXpStepForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return 200 + safeLevel * 100;
}

export function getXpRankTitle(level: number): LocalizedText {
  if (level >= 15) return RANK_TITLES[6];
  if (level >= 11) return RANK_TITLES[5];
  if (level >= 8) return RANK_TITLES[4];
  if (level >= 6) return RANK_TITLES[3];
  if (level >= 4) return RANK_TITLES[2];
  if (level >= 2) return RANK_TITLES[1];
  return RANK_TITLES[0];
}

export function getXpLevelInfo(totalXp: number): XpLevelInfo {
  const safeXp = Math.max(0, Math.round(Number.isFinite(totalXp) ? totalXp : 0));
  let level = 1;
  let floorXp = 0;

  while (true) {
    const step = getXpStepForLevel(level);
    if (safeXp < floorXp + step) {
      const currentLevelXp = safeXp - floorXp;
      const xpToNextLevel = step - currentLevelXp;
      const progressPercent = Math.min(100, Math.max(0, Math.round((currentLevelXp / step) * 100)));
      return {
        level,
        rankTitle: getXpRankTitle(level),
        currentLevelFloorXp: floorXp,
        nextLevelFloorXp: floorXp + step,
        currentLevelXp,
        nextLevelRequiredXp: step,
        xpToNextLevel,
        progressPercent,
      };
    }
    floorXp += step;
    level += 1;
  }
}

function clampNonNegInt(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.round(n));
}

export function calculateWorkspaceXp(
  input: XpWorkspaceInput,
  tierId: UpgradeTierId,
): XpWorkspaceSummary {
  const multiplier = getTierXpMultiplier(tierId);

  const goalsBase = clampNonNegInt(input.goalsDoneCount) * XP_RATES.goalDone;
  const tasksBase = clampNonNegInt(input.studyTasksDoneCount) * XP_RATES.studyTaskDone;
  const practiceBase = clampNonNegInt(input.practiceCorrectCount) * XP_RATES.practiceCorrect;
  const booksBase = clampNonNegInt(input.bookPagesRead) * XP_RATES.bookPageRead;
  const unisBase = clampNonNegInt(input.savedUniversitiesCount) * XP_RATES.universitySaved;
  const focusBase = clampNonNegInt(input.focusSessionsCount ?? 0) * XP_RATES.focusSession;
  const bonusBase = clampNonNegInt(input.bonusXp ?? 0);

  const baseXp = goalsBase + tasksBase + practiceBase + booksBase + unisBase + focusBase + bonusBase;
  const totalXp = baseXp * multiplier;

  return {
    baseXp,
    multiplier,
    totalXp,
    tierId,
    breakdown: {
      goalsXp: goalsBase * multiplier,
      studyTasksXp: tasksBase * multiplier,
      practiceXp: practiceBase * multiplier,
      booksXp: booksBase * multiplier,
      universitiesXp: unisBase * multiplier,
      focusXp: focusBase * multiplier,
    },
    levelInfo: getXpLevelInfo(totalXp),
  };
}

export function simulateXpCalculator(
  input: XpWorkspaceInput,
  tierId: UpgradeTierId,
  days = 30,
): XpSimulationResult {
  const safeDays = Math.max(1, Math.min(365, clampNonNegInt(days)));
  const summary = calculateWorkspaceXp(input, tierId);
  const projected30dXp = summary.totalXp * safeDays;

  return {
    baseXp: summary.baseXp,
    multiplier: summary.multiplier,
    calculatedXp: summary.totalXp,
    projected30dXp,
    levelInfo: summary.levelInfo,
    projected30dLevelInfo: getXpLevelInfo(projected30dXp),
  };
}

export function formatXp(xp: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(xp) ? xp : 0));
  const spaced = String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${spaced} XP`;
}
