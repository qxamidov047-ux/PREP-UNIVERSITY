import { resolveTextDirection, type StudyLanguageCode } from './communityExperienceEngine';

export type AdminContentType = 'Custom Mock' | 'Announcement' | 'Study Resource' | 'Event Signup';
export type ModerationStatus = 'Pending' | 'Approved' | 'Flagged' | 'Rejected';
export type ModerationCategory =
  | 'Posts & Experiences'
  | 'Contact Inquiries'
  | 'Event & Delegation Signups'
  | 'Custom Mocks & Resources';

export interface AdminContentItem {
  id: string;
  type: AdminContentType;
  title: string;
  track: string;
  languageCode: StudyLanguageCode;
  summary: string;
  status: 'Active' | 'Draft' | 'Archived';
  updatedAt: string;
}

export interface ModerationQueueItem {
  id: string;
  author: string;
  category: ModerationCategory;
  languageCode: StudyLanguageCode;
  title: string;
  content: string;
  status: ModerationStatus;
  flagReasons: string[];
  moderatorNote: string;
  xpAwarded: boolean;
  createdAt: string;
}

export interface ModerationAuditEntry {
  id: string;
  itemId: string;
  itemTitle: string;
  action: 'Approve' | 'Reject' | 'Flag' | 'Edit' | 'Delete' | 'Bulk Approve' | 'Bulk Reject' | 'Bulk Delete' | 'Auto-Flag';
  note: string;
  timestamp: string;
}

export interface AdminOperationsState {
  languageCode: StudyLanguageCode;
  pinEnabled: boolean;
  pinCode: string;
  contents: AdminContentItem[];
  moderationQueue: ModerationQueueItem[];
  auditLog: ModerationAuditEntry[];
}

export const ADMIN_OPERATIONS_STORAGE_KEY = 'ios27_admin_operations_v1';

export const ADMIN_CONTENT_TYPES: readonly AdminContentType[] = [
  'Custom Mock',
  'Announcement',
  'Study Resource',
  'Event Signup',
];

export const MODERATION_CATEGORIES: readonly ModerationCategory[] = [
  'Posts & Experiences',
  'Contact Inquiries',
  'Event & Delegation Signups',
  'Custom Mocks & Resources',
];

export const INITIAL_ADMIN_OPERATIONS_STATE: AdminOperationsState = {
  languageCode: 'UZ',
  pinEnabled: false,
  pinCode: '2027',
  contents: [
    {
      id: 'adm-c1',
      type: 'Custom Mock',
      title: 'Digital SAT Harder Math Module 2 · Set A',
      track: 'Digital SAT',
      languageCode: 'EN',
      summary: '22 savoldan iborat adaptiv murakkab matematika bloki va SPR kalitlari.',
      status: 'Active',
      updatedAt: '2026-12-12 10:15',
    },
    {
      id: 'adm-c2',
      type: 'Announcement',
      title: 'Qishki IELTS & HSK 5 Olimpiada haftaligi',
      track: 'IELTS / CDI',
      languageCode: 'UZ',
      summary: 'Barcha bo‘limlarda bonus XP+ koeffitsiyenti va jonli tahlil sessiyasi.',
      status: 'Active',
      updatedAt: '2026-12-12 14:40',
    },
    {
      id: 'adm-c3',
      type: 'Study Resource',
      title: 'قواعد اللغة العربية المتقدمة للامتحان التجريبي',
      track: 'CEFR',
      languageCode: 'SA',
      summary: 'مراجعة شاملة للتراكيب النحوية والأساليب البلاغية لمستوى C1.',
      status: 'Active',
      updatedAt: '2026-12-13 08:30',
    },
  ],
  moderationQueue: [
    {
      id: 'mod-101',
      author: 'Madina Rahimova',
      category: 'Posts & Experiences',
      languageCode: 'UZ',
      title: 'IELTS CDI 8.0 tajribam va Listening strategiyam',
      content: 'Har kuni 40 daqiqa Practice Lab va Mistake Vault yordamida Listening natijamni 7.0 dan 8.5 ga ko‘tardim.',
      status: 'Pending',
      flagReasons: [],
      moderatorNote: '',
      xpAwarded: false,
      createdAt: '2026-12-13 09:10',
    },
    {
      id: 'mod-102',
      author: 'طارق العتيبي (Tariq)',
      category: 'Contact Inquiries',
      languageCode: 'SA',
      title: 'طلب تسجيل وفد طلابي لورشة SAT و CEFR',
      content: 'نرغب في حجز 5 مقاعد للطلاب المشاركين في مخيم المراجعة الشتوي وتجربة الاختبارات التفاعلية.',
      status: 'Pending',
      flagReasons: [],
      moderatorNote: '',
      xpAwarded: false,
      createdAt: '2026-12-13 10:05',
    },
    {
      id: 'mod-103',
      author: 'UnknownPromo',
      category: 'Posts & Experiences',
      languageCode: 'EN',
      title: 'Free crypto http://bit.ly/spam-promo',
      content: 'Buy now http://spam-link.example',
      status: 'Pending',
      flagReasons: [],
      moderatorNote: '',
      xpAwarded: false,
      createdAt: '2026-12-13 11:20',
    },
    {
      id: 'mod-104',
      author: 'Chen Wei',
      category: 'Custom Mocks & Resources',
      languageCode: 'ZH',
      title: 'HSK 5 阅读理解核心词汇表 (Pinyin bilan)',
      content: '包含了高频阅读词汇、拼音标注以及典型长难句解析，适合考前冲刺复习。',
      status: 'Approved',
      flagReasons: [],
      moderatorNote: 'Verified clean resource',
      xpAwarded: true,
      createdAt: '2026-12-12 18:15',
    },
    {
      id: 'mod-105',
      author: 'Dilnoza Saidova',
      category: 'Event & Delegation Signups',
      languageCode: 'FR',
      title: 'Delegation Tashkent Youth Forum · DELF B2',
      content: 'Inscription pour la session de simulation orale DELF B2 et échange académique à Samarkand.',
      status: 'Pending',
      flagReasons: [],
      moderatorNote: '',
      xpAwarded: false,
      createdAt: '2026-12-13 12:00',
    },
  ],
  auditLog: [
    {
      id: 'aud-1',
      itemId: 'mod-104',
      itemTitle: 'HSK 5 阅读理解核心词汇表',
      action: 'Approve',
      note: 'Verified clean resource (+15 XP)',
      timestamp: '2026-12-12 18:20',
    },
  ],
};

export function resolveAdminDirection(lang: StudyLanguageCode, text = ''): 'ltr' | 'rtl' {
  if (lang === 'SA') return 'rtl';
  return resolveTextDirection(lang, text);
}

export function detectAutoFlagReasons(
  item: Pick<ModerationQueueItem, 'title' | 'content'>,
  allItems: readonly Pick<ModerationQueueItem, 'id' | 'content'>[],
  selfId?: string,
): string[] {
  const reasons: string[] = [];
  const trimmed = item.content.trim();
  if (trimmed.length < 12) {
    reasons.push('Matn juda qisqa (< 12 belgi)');
  }
  if (/https?:\/\/|bit\.ly|tinyurl\.com|t\.me\/joinchat/i.test(`${item.title} ${trimmed}`)) {
    reasons.push('Shubhali tashqi havola aniqlandi');
  }
  const normalized = trimmed.toLowerCase();
  const hasDuplicate =
    normalized.length > 0 &&
    allItems.some((other) => other.id !== selfId && other.content.trim().toLowerCase() === normalized);
  if (hasDuplicate) {
    reasons.push('Takroriy (dublikat) matn');
  }
  return reasons;
}

export function runModerationAutoFlagPass(
  queue: readonly ModerationQueueItem[],
): { updated: ModerationQueueItem[]; newlyFlaggedCount: number } {
  let newlyFlaggedCount = 0;
  const updated = queue.map((item) => {
    const reasons = detectAutoFlagReasons(item, queue, item.id);
    if (reasons.length > 0) {
      if (item.status !== 'Flagged') newlyFlaggedCount += 1;
      return {
        ...item,
        status: 'Flagged' as ModerationStatus,
        flagReasons: reasons,
      };
    }
    return item;
  });
  return { updated, newlyFlaggedCount };
}

export function filterModerationQueue(
  queue: readonly ModerationQueueItem[],
  opts: {
    status: ModerationStatus | 'All';
    category: ModerationCategory | 'All';
    query: string;
  },
): ModerationQueueItem[] {
  const q = opts.query.trim().toLowerCase();
  return queue.filter((item) => {
    if (opts.status !== 'All' && item.status !== opts.status) return false;
    if (opts.category !== 'All' && item.category !== opts.category) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q) ||
      item.languageCode.toLowerCase().includes(q)
    );
  });
}

export function countModerationStatuses(
  queue: readonly ModerationQueueItem[],
): Record<ModerationStatus, number> {
  const counts: Record<ModerationStatus, number> = {
    Pending: 0,
    Flagged: 0,
    Approved: 0,
    Rejected: 0,
  };
  for (const item of queue) {
    counts[item.status] += 1;
  }
  return counts;
}

export function exportAdminContentsToCsv(items: readonly AdminContentItem[]): string {
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const header = ['id', 'type', 'title', 'track', 'languageCode', 'status', 'updatedAt', 'summary'].join(',');
  const rows = items.map((item) =>
    [
      escape(item.id),
      escape(item.type),
      escape(item.title),
      escape(item.track),
      escape(item.languageCode),
      escape(item.status),
      escape(item.updatedAt),
      escape(item.summary),
    ].join(','),
  );
  return [header, ...rows].join('\n');
}

export function validateAdminOperationsImport(
  rawJson: string,
): { ok: true; state: Partial<AdminOperationsState> } | { ok: false; error: string } {
  if (!rawJson.trim() || rawJson.length > 500_000) {
    return { ok: false, error: 'Admin JSON bo‘sh yoki ruxsat etilgan hajmdan katta.' };
  }
  try {
    const parsed = JSON.parse(rawJson) as Partial<AdminOperationsState>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'JSON formati obyekt bo‘lishi kerak.' };
    }
    const safe: Partial<AdminOperationsState> = {};
    if (Array.isArray(parsed.contents)) {
      safe.contents = parsed.contents.filter(
        (c): c is AdminContentItem =>
          Boolean(c) && typeof c === 'object' && typeof c.id === 'string' && typeof c.title === 'string',
      );
    }
    if (Array.isArray(parsed.moderationQueue)) {
      safe.moderationQueue = parsed.moderationQueue.filter(
        (m): m is ModerationQueueItem =>
          Boolean(m) && typeof m === 'object' && typeof m.id === 'string' && typeof m.title === 'string',
      );
    }
    if (!safe.contents && !safe.moderationQueue) {
      return { ok: false, error: 'Tiklash uchun mos contents yoki moderationQueue topilmadi.' };
    }
    return { ok: true, state: safe };
  } catch {
    return { ok: false, error: 'JSON sintaksisi yaroqsiz.' };
  }
}
