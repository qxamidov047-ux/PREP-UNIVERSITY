import {
  getStudyLanguageMeta,
  resolveTextDirection,
  type StudyLanguageCode,
} from './communityExperienceEngine';
import type { SmartGoalItem, TimelineMilestone } from './portfolioEngine';
import type { ActivityItem } from './showcaseEngine';
import type { SectionId } from './sections';

export interface ContinueBookSummary {
  id: string;
  title: string;
  author: string;
  readPages: number;
  totalPages: number;
  languageCode?: StudyLanguageCode;
  pdfUrl?: string;
}

export interface FocusTimerPreset {
  id: '25-5' | '50-10';
  label: string;
  focusSeconds: number;
  breakSeconds: number;
  xpReward: number;
}

export const FOCUS_TIMER_PROFILES: readonly FocusTimerPreset[] = [
  {
    id: '25-5',
    label: '25m / 5m',
    focusSeconds: 25 * 60,
    breakSeconds: 5 * 60,
    xpReward: 40,
  },
  {
    id: '50-10',
    label: '50m / 10m',
    focusSeconds: 50 * 60,
    breakSeconds: 10 * 60,
    xpReward: 85,
  },
];

export interface StudyQuickJumpShortcut {
  id: string;
  sectionId: SectionId;
  label: string;
  sublabel: string;
}

export const QUICK_JUMP_SHORTCUTS: readonly StudyQuickJumpShortcut[] = [
  { id: 'cdi', sectionId: 'languages', label: 'CDI', sublabel: '7 til testlari' },
  { id: 'ielts', sectionId: 'ielts', label: 'IELTS', sublabel: '1,000 Mock' },
  { id: 'goals', sectionId: 'goals', label: 'Goals', sublabel: 'Maqsadlar' },
  { id: 'timeline', sectionId: 'timeline', label: 'Timeline', sublabel: 'Bosqichlar' },
  { id: 'articles', sectionId: 'articles', label: 'Articles', sublabel: 'Maqolalar' },
  { id: 'books', sectionId: 'books', label: 'Books', sublabel: '3,000+ kitob' },
  { id: 'activities', sectionId: 'activities', label: 'Activities', sublabel: 'Streak & tadbir' },
  { id: 'certificates', sectionId: 'certificates', label: 'Certificates', sublabel: 'Sertifikatlar' },
];

export interface LanguageQuickNote {
  id: string;
  languageCode: StudyLanguageCode;
  text: string;
  done: boolean;
  createdAt: string;
}

export interface StudyFocusSessionLog {
  id: string;
  languageCode: StudyLanguageCode;
  presetLabel: string;
  minutes: number;
  xpEarned: number;
  completedAt: string;
}

export interface ContinueLearningCard {
  id: string;
  kind: 'goal' | 'book' | 'milestone';
  title: string;
  subtitle: string;
  progressLabel: string;
  languageCode?: StudyLanguageCode;
  dir: 'ltr' | 'rtl';
  targetSection: SectionId;
}

export const STUDY_ACTIVE_LANG_STORAGE_KEY = 'ios27_study_active_lang_v1';
export const STUDY_LANG_NOTES_STORAGE_KEY = 'ios27_study_lang_notes_v1';
export const STUDY_FOCUS_LOGS_STORAGE_KEY = 'ios27_study_focus_logs_v1';

export const INITIAL_LANGUAGE_NOTES: readonly LanguageQuickNote[] = [
  {
    id: 'ln-en-1',
    languageCode: 'EN',
    text: 'IELTS Reading Passage 3: True/False/Not Given kalit so‘z sinonimlarini belgilash',
    done: false,
    createdAt: '2026-12-11',
  },
  {
    id: 'ln-sa-1',
    languageCode: 'SA',
    text: 'مراجعة ٢٠ مفردة أكاديمية مع كتابة جمل قصيرة بالعربية الفصحى',
    done: false,
    createdAt: '2026-12-11',
  },
  {
    id: 'ln-zh-1',
    languageCode: 'ZH',
    text: 'HSK 4: 复习 15 个常用连接词 (虽然…但是…, 因为…所以…)',
    done: true,
    createdAt: '2026-12-10',
  },
  {
    id: 'ln-ru-1',
    languageCode: 'RU',
    text: 'ТРКИ B2: повторить причастные и деепричастные обороты в научных текстах',
    done: false,
    createdAt: '2026-12-10',
  },
  {
    id: 'ln-fr-1',
    languageCode: 'FR',
    text: 'DELF B2: préparer 3 connecteurs logiques pour la synthèse écrite',
    done: false,
    createdAt: '2026-12-09',
  },
  {
    id: 'ln-uz-1',
    languageCode: 'UZ',
    text: 'Ona tili va adabiyot: rasmiy-idoraviy uslub va tinish belgilari tahlili',
    done: true,
    createdAt: '2026-12-09',
  },
  {
    id: 'ln-tr-1',
    languageCode: 'TR',
    text: 'TÖMER C1: akademik makale özetleme ve bağlaç pratiği',
    done: false,
    createdAt: '2026-12-08',
  },
];

export const INITIAL_FOCUS_LOGS: readonly StudyFocusSessionLog[] = [
  {
    id: 'fl-1',
    languageCode: 'EN',
    presetLabel: '25m / 5m',
    minutes: 25,
    xpEarned: 40,
    completedAt: '2026-12-11 19:20',
  },
  {
    id: 'fl-2',
    languageCode: 'SA',
    presetLabel: '50m / 10m',
    minutes: 50,
    xpEarned: 85,
    completedAt: '2026-12-10 20:45',
  },
];

export function resolveStudyHubDirection(lang: StudyLanguageCode, sampleText = ''): 'ltr' | 'rtl' {
  if (lang === 'SA') return 'rtl';
  return resolveTextDirection(lang, sampleText);
}

export function buildContinueLearningCards(params: {
  activeLang: StudyLanguageCode;
  goals: readonly SmartGoalItem[];
  books: readonly ContinueBookSummary[];
  milestones: readonly TimelineMilestone[];
  activities?: readonly ActivityItem[];
}): ContinueLearningCard[] {
  const cards: ContinueLearningCard[] = [];

  const sortedGoals = [...params.goals].sort((a, b) => {
    const aMatch = a.languageCode === params.activeLang ? 1 : 0;
    const bMatch = b.languageCode === params.activeLang ? 1 : 0;
    if (aMatch !== bMatch) return bMatch - aMatch;
    if (a.done !== b.done) return a.done ? 1 : -1;
    return b.progress - a.progress;
  });

  const targetGoal = sortedGoals[0];
  if (targetGoal) {
    const gTitle = targetGoal.title.uz || targetGoal.title.en;
    const langCode = targetGoal.languageCode ?? params.activeLang;
    cards.push({
      id: `cont-goal-${targetGoal.id}`,
      kind: 'goal',
      title: gTitle,
      subtitle: targetGoal.nextAction ?? 'Keyingi qadamni yakunlash',
      progressLabel: `${targetGoal.progress}% · Goals`,
      languageCode: langCode,
      dir: resolveStudyHubDirection(langCode, gTitle),
      targetSection: 'goals',
    });
  }

  const sortedBooks = [...params.books].sort((a, b) => {
    const aMatch = a.languageCode === params.activeLang ? 1 : 0;
    const bMatch = b.languageCode === params.activeLang ? 1 : 0;
    if (aMatch !== bMatch) return bMatch - aMatch;
    return (b.readPages / Math.max(1, b.totalPages)) - (a.readPages / Math.max(1, a.totalPages));
  });

  const targetBook = sortedBooks[0];
  if (targetBook) {
    const pct = Math.min(100, Math.round((targetBook.readPages / Math.max(1, targetBook.totalPages)) * 100));
    const bLang = targetBook.languageCode ?? 'UZ';
    cards.push({
      id: `cont-book-${targetBook.id}`,
      kind: 'book',
      title: targetBook.title,
      subtitle: `${targetBook.author}${targetBook.pdfUrl ? ' · PDF' : ''}`,
      progressLabel: `${targetBook.readPages}/${targetBook.totalPages} p. (${pct}%)`,
      languageCode: bLang,
      dir: resolveStudyHubDirection(bLang, targetBook.title),
      targetSection: 'books',
    });
  }

  const activeMilestone =
    params.milestones.find((m) => m.status === 'in-progress' || m.status === 'upcoming') ??
    params.milestones[0];
  if (activeMilestone) {
    const mTitle = activeMilestone.title;
    const mLang = activeMilestone.languageCode;
    cards.push({
      id: `cont-ms-${activeMilestone.id}`,
      kind: 'milestone',
      title: mTitle,
      subtitle: `${activeMilestone.date} · Timeline bosqichi`,
      progressLabel: activeMilestone.status === 'completed' ? 'Tugallangan' : 'Faol reja',
      languageCode: mLang,
      dir: resolveStudyHubDirection(mLang ?? 'UZ', mTitle),
      targetSection: 'timeline',
    });
  } else if (params.activities && params.activities.length > 0) {
    const act = params.activities[0];
    cards.push({
      id: `cont-act-${act.id}`,
      kind: 'milestone',
      title: act.title,
      subtitle: `${act.organization} · ${act.period}`,
      progressLabel: act.frequency,
      dir: 'ltr',
      targetSection: 'activities',
    });
  }

  return cards;
}

export function filterLanguageNotes(
  notes: readonly LanguageQuickNote[],
  activeLang: StudyLanguageCode | 'ALL',
): LanguageQuickNote[] {
  if (activeLang === 'ALL') return [...notes];
  return notes.filter((n) => n.languageCode === activeLang);
}

export function getLanguageSummaryLabel(code: StudyLanguageCode): string {
  const meta = getStudyLanguageMeta(code);
  return `${meta.flag} ${code} — ${meta.labelUz}`;
}
