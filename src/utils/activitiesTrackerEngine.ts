import { resolveTextDirection, type StudyLanguageCode } from './communityExperienceEngine';
import type { ActivityCategory } from './showcaseEngine';

export type ActivityEventFormat = 'Online' | 'Offline';

export interface ActivityChallengeEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  format: ActivityEventFormat;
  locationOrLink: string;
  languageCode: StudyLanguageCode;
  category: ActivityCategory;
  participantsCount: number;
  xpReward: number;
  joined?: boolean;
  createdByAuthor?: boolean;
}

export type ActivityLogActionType = 'test' | 'book' | 'news' | 'challenge' | 'goal' | 'xp';

export interface PersonalActivityLogEntry {
  id: string;
  actionType: ActivityLogActionType;
  title: string;
  languageCode: StudyLanguageCode;
  xpEarned: number;
  timestamp: string;
  dateKey: string; // YYYY-MM-DD
}

export interface StreakDayBar {
  dateKey: string;
  dayLabel: string;
  actionsCount: number;
  xpEarned: number;
  active: boolean;
}

export interface WeeklyStreakSummary {
  days: readonly StreakDayBar[];
  currentStreakDays: number;
  totalActions7d: number;
  totalXp7d: number;
}

export const ACTIVITY_EVENTS_STORAGE_KEY = 'ios27_activity_events_v1';
export const ACTIVITY_LOGS_STORAGE_KEY = 'ios27_personal_activity_logs_v1';

export const INITIAL_CHALLENGE_EVENTS: readonly ActivityChallengeEvent[] = [
  {
    id: 'ev-cdi-sprint',
    title: 'IELTS / CDI Academic Reading Timed Marathon',
    description: '40 daqiqalik jonli Passage 1–3 strategiya tahlili va xatolar ustida ishlash.',
    date: '2026-12-14',
    time: '19:00',
    format: 'Online',
    locationOrLink: 'Zoom Studio · Room 4',
    languageCode: 'EN',
    category: 'teaching',
    participantsCount: 128,
    xpReward: 50,
    joined: true,
  },
  {
    id: 'ev-zh-tones',
    title: 'HSK 4 Speaking & Tone-Pair Practice Session',
    description: 'Xitoy tili ohang juftliklari va og‘zaki dialog mashqlari.',
    date: '2026-12-16',
    time: '17:30',
    format: 'Online',
    locationOrLink: 'Community Voice Lounge',
    languageCode: 'ZH',
    category: 'club',
    participantsCount: 64,
    xpReward: 40,
  },
  {
    id: 'ev-sa-fusha',
    title: 'ورشة القراءة السريعة وبلاغة النصوص الأكاديمية',
    description: 'تحدي أسبوعي لتحليل المقالات الفصحى وبناء المفردات الأساسية لاختبار المستوى.',
    date: '2026-12-18',
    time: '18:30',
    format: 'Online',
    locationOrLink: 'Arabic Track Hall',
    languageCode: 'SA',
    category: 'event',
    participantsCount: 53,
    xpReward: 45,
  },
  {
    id: 'ev-uz-milliy',
    title: 'Milliy Sertifikat va Insho Tahlili Demo-Kuni',
    description: 'Toshkent IT Hubda oflayn yozma ish va grammatika savollari muhokamasi.',
    date: '2026-12-20',
    time: '14:00',
    format: 'Offline',
    locationOrLink: 'Tashkent Digital Hub · Zal B',
    languageCode: 'UZ',
    category: 'event',
    participantsCount: 92,
    xpReward: 55,
  },
  {
    id: 'ev-fr-delf',
    title: 'Atelier DELF B2 : Débat & Synthèse de Documents',
    description: 'Fransuz tilida argumentativ nutq va esse strukturasi amaliyoti.',
    date: '2026-12-22',
    time: '20:00',
    format: 'Online',
    locationOrLink: 'Franco Studio Meet',
    languageCode: 'FR',
    category: 'club',
    participantsCount: 41,
    xpReward: 40,
  },
  {
    id: 'ev-ru-trki',
    title: 'Интенсив ТРКИ-2: Грамматика и Академическое Эссе',
    description: 'Разбор сложных падежных конструкций и типичных ошибок на тесте.',
    date: '2026-12-24',
    time: '16:30',
    format: 'Online',
    locationOrLink: 'Discord Stage',
    languageCode: 'RU',
    category: 'teaching',
    participantsCount: 49,
    xpReward: 35,
  },
  {
    id: 'ev-tr-tomer',
    title: 'TÖMER C1 Konuşma Kulübü ve İstanbul Kültür Buluşması',
    description: 'Turk tilida erkin muloqot va akademik terminologiya mashg‘uloti.',
    date: '2026-12-26',
    time: '15:00',
    format: 'Offline',
    locationOrLink: 'Samarkand Youth Center',
    languageCode: 'TR',
    category: 'volunteer',
    participantsCount: 57,
    xpReward: 45,
  },
];

function formatDateShift(baseDateKey: string, deltaDays: number): string {
  const base = new Date(`${baseDateKey}T12:00:00Z`);
  base.setUTCDate(base.getUTCDate() + deltaDays);
  return base.toISOString().slice(0, 10);
}

export function buildInitialPersonalLogs(todayDateKey: string): PersonalActivityLogEntry[] {
  return [
    {
      id: 'log-1',
      actionType: 'test',
      title: 'CDI Reading Passage 3 Mock — 90% accuracy',
      languageCode: 'EN',
      xpEarned: 45,
      timestamp: `${todayDateKey} 10:15`,
      dateKey: todayDateKey,
    },
    {
      id: 'log-2',
      actionType: 'book',
      title: 'Speaking A1–A2 (+15 sahifa yakunlandi)',
      languageCode: 'EN',
      xpEarned: 30,
      timestamp: `${formatDateShift(todayDateKey, -1)} 19:40`,
      dateKey: formatDateShift(todayDateKey, -1),
    },
    {
      id: 'log-3',
      actionType: 'news',
      title: 'BBC Arabic Digital Libraries maqolasi o‘qildi',
      languageCode: 'SA',
      xpEarned: 25,
      timestamp: `${formatDateShift(todayDateKey, -2)} 16:20`,
      dateKey: formatDateShift(todayDateKey, -2),
    },
    {
      id: 'log-4',
      actionType: 'challenge',
      title: 'HSK 4 Tone-Pair Challenge mashqi bajarildi',
      languageCode: 'ZH',
      xpEarned: 40,
      timestamp: `${formatDateShift(todayDateKey, -3)} 14:10`,
      dateKey: formatDateShift(todayDateKey, -3),
    },
    {
      id: 'log-5',
      actionType: 'goal',
      title: 'DELF B2 haftalik lug‘at maqsadi yopildi',
      languageCode: 'FR',
      xpEarned: 35,
      timestamp: `${formatDateShift(todayDateKey, -4)} 18:05`,
      dateKey: formatDateShift(todayDateKey, -4),
    },
    {
      id: 'log-6',
      actionType: 'xp',
      title: 'Milliy Sertifikat Grammatika blits-testi',
      languageCode: 'UZ',
      xpEarned: 30,
      timestamp: `${formatDateShift(todayDateKey, -5)} 11:30`,
      dateKey: formatDateShift(todayDateKey, -5),
    },
  ];
}

const WEEKDAY_SHORT = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];

export function computeWeeklyStreakMetrics(
  logs: readonly PersonalActivityLogEntry[],
  todayDateKey: string,
): WeeklyStreakSummary {
  const byDate = new Map<string, { count: number; xp: number }>();
  for (const log of logs) {
    const prev = byDate.get(log.dateKey) ?? { count: 0, xp: 0 };
    byDate.set(log.dateKey, {
      count: prev.count + 1,
      xp: prev.xp + Math.max(0, log.xpEarned),
    });
  }

  const days: StreakDayBar[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dk = formatDateShift(todayDateKey, offset);
    const dObj = new Date(`${dk}T12:00:00Z`);
    const stats = byDate.get(dk) ?? { count: 0, xp: 0 };
    days.push({
      dateKey: dk,
      dayLabel: WEEKDAY_SHORT[dObj.getUTCDay()] ?? dk.slice(8),
      actionsCount: stats.count,
      xpEarned: stats.xp,
      active: stats.count > 0,
    });
  }

  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].active) {
      streak += 1;
    } else if (i === days.length - 1) {
      // If today has 0 actions yet, allow counting consecutive previous days
      continue;
    } else {
      break;
    }
  }

  return {
    days,
    currentStreakDays: streak,
    totalActions7d: days.reduce((sum, d) => sum + d.actionsCount, 0),
    totalXp7d: days.reduce((sum, d) => sum + d.xpEarned, 0),
  };
}

export function filterChallengeEvents(
  events: readonly ActivityChallengeEvent[],
  options: {
    language: 'ALL' | StudyLanguageCode;
    format: 'ALL' | ActivityEventFormat;
    joinedOnly: boolean;
    query: string;
  },
): ActivityChallengeEvent[] {
  const q = options.query.trim().toLowerCase();
  return events.filter((ev) => {
    if (options.language !== 'ALL' && ev.languageCode !== options.language) return false;
    if (options.format !== 'ALL' && ev.format !== options.format) return false;
    if (options.joinedOnly && !ev.joined) return false;
    if (!q) return true;
    return (
      ev.title.toLowerCase().includes(q) ||
      ev.description.toLowerCase().includes(q) ||
      ev.locationOrLink.toLowerCase().includes(q)
    );
  });
}

export function resolveEventDirection(ev: Pick<ActivityChallengeEvent, 'languageCode' | 'title'>): 'ltr' | 'rtl' {
  return resolveTextDirection(ev.languageCode, ev.title);
}
