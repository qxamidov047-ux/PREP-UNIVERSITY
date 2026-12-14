export type StudyLanguageCode = 'EN' | 'ZH' | 'RU' | 'SA' | 'FR' | 'UZ' | 'TR';

export interface StudyLanguageTrackMeta {
  code: StudyLanguageCode;
  flag: string;
  labelUz: string;
  fullLabelUz: string;
  nativeName: string;
  examStandard: string;
  dir: 'ltr' | 'rtl';
}

export const STUDY_LANGUAGE_TRACKS: readonly StudyLanguageTrackMeta[] = [
  {
    code: 'EN',
    flag: '🇬🇧',
    labelUz: 'Ingliz tili',
    fullLabelUz: 'EN — Ingliz tili / CDI',
    nativeName: 'English',
    examStandard: 'IELTS / CDI Academic',
    dir: 'ltr',
  },
  {
    code: 'ZH',
    flag: '🇨🇳',
    labelUz: 'Xitoy tili',
    fullLabelUz: 'ZH — Xitoy tili',
    nativeName: '中文',
    examStandard: 'HSK 4–5 / CDI',
    dir: 'ltr',
  },
  {
    code: 'RU',
    flag: '🇷🇺',
    labelUz: 'Rus tili',
    fullLabelUz: 'RU — Rus tili',
    nativeName: 'Русский',
    examStandard: 'ТРКИ / TORFL B2',
    dir: 'ltr',
  },
  {
    code: 'SA',
    flag: '🇸🇦',
    labelUz: 'Arab tili',
    fullLabelUz: 'SA — Arab tili',
    nativeName: 'العربية',
    examStandard: 'ALPT / Fusha C1',
    dir: 'rtl',
  },
  {
    code: 'FR',
    flag: '🇫🇷',
    labelUz: 'Fransuz tili',
    fullLabelUz: 'FR — Fransuz tili',
    nativeName: 'Français',
    examStandard: 'DELF B2 / DALF',
    dir: 'ltr',
  },
  {
    code: 'UZ',
    flag: '🇺🇿',
    labelUz: 'O‘zbek tili',
    fullLabelUz: 'UZ — O‘zbek tili',
    nativeName: 'O‘zbekcha',
    examStandard: 'Milliy Sertifikat',
    dir: 'ltr',
  },
  {
    code: 'TR',
    flag: '🇹🇷',
    labelUz: 'Turk tili',
    fullLabelUz: 'TR — Turk tili',
    nativeName: 'Türkçe',
    examStandard: 'TÖMER / YDS',
    dir: 'ltr',
  },
] as const;

export function getStudyLanguageMeta(code: StudyLanguageCode): StudyLanguageTrackMeta {
  return STUDY_LANGUAGE_TRACKS.find((l) => l.code === code) ?? STUDY_LANGUAGE_TRACKS[0];
}

export function containsArabicScript(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
}

export function resolveTextDirection(
  languageCode?: StudyLanguageCode,
  text = '',
): 'ltr' | 'rtl' {
  if (languageCode === 'SA' || containsArabicScript(text)) {
    return 'rtl';
  }
  return 'ltr';
}

export type ExperienceSortMode = 'newest' | 'highest' | 'helpful';

export interface CommunityExperienceReview {
  id: string;
  authorName: string;
  languageCode: StudyLanguageCode;
  examTrack: string;
  rating: number;
  milestoneTag?: string;
  comment: string;
  createdAt: string;
  helpfulCount: number;
  helpfulByMe?: boolean;
}

export const COMMUNITY_EXPERIENCES_STORAGE_KEY = 'ios27_community_experiences_v1';

export const INITIAL_COMMUNITY_EXPERIENCES: CommunityExperienceReview[] = [
  {
    id: 'crev-en-1',
    authorName: 'Madina Karimova',
    languageCode: 'EN',
    examTrack: 'IELTS / CDI Reading',
    rating: 5,
    milestoneTag: 'Band 7.5',
    comment:
      'CDI split-screen rejimi haqiqiy imtihon muhitini aynan berdi. Ayniqsa vaqt taymeri va xatolar tahlili Reading qismimni 6.5 dan 7.5 ga ko‘tardi.',
    createdAt: '2026-12-09T14:20:00Z',
    helpfulCount: 24,
    helpfulByMe: false,
  },
  {
    id: 'crev-zh-1',
    authorName: 'Javohirbek Toshmatov',
    languageCode: 'ZH',
    examTrack: 'HSK 4 Prep',
    rating: 5,
    milestoneTag: '92% Accuracy',
    comment:
      'Xitoy tili bo‘limidagi iyeroglif o‘qish matnlari va savollar juda tushunarli. Har kuni 20 daqiqa mashq qilib HSK 4 sinovida 92% to‘pladim.',
    createdAt: '2026-12-08T11:10:00Z',
    helpfulCount: 18,
    helpfulByMe: false,
  },
  {
    id: 'crev-sa-1',
    authorName: 'عمر الفاروق',
    languageCode: 'SA',
    examTrack: 'ALPT / العربية الفصحى',
    rating: 5,
    milestoneTag: '+300 XP',
    comment:
      'منصة رائعة جداً لتعلم اللغة العربية والاختبارات التفاعلية. دعم الكتابة من اليمين إلى اليسار ممتاز وسهل القراءة.',
    createdAt: '2026-12-07T18:45:00Z',
    helpfulCount: 16,
    helpfulByMe: false,
  },
  {
    id: 'crev-ru-1',
    authorName: 'Alina Sultonova',
    languageCode: 'RU',
    examTrack: 'ТРКИ B2',
    rating: 4,
    milestoneTag: 'B2 Ready',
    comment:
      'Очень понравились академические тексты и мгновенная проверка ответов с объяснениями на узбекском и русском языках.',
    createdAt: '2026-12-06T09:30:00Z',
    helpfulCount: 11,
    helpfulByMe: false,
  },
  {
    id: 'crev-fr-1',
    authorName: 'Laylo Rustamova',
    languageCode: 'FR',
    examTrack: 'DELF B2',
    rating: 5,
    milestoneTag: '88% Mock',
    comment:
      'DELF B2 yozma topshiriqlari va grammatik izohlar menga fransuz tilida bog‘lovchi so‘zlarni to‘g‘ri ishlatishni o‘rgatdi.',
    createdAt: '2026-12-05T16:15:00Z',
    helpfulCount: 14,
    helpfulByMe: false,
  },
  {
    id: 'crev-uz-1',
    authorName: 'Sardorbek Alimov',
    languageCode: 'UZ',
    examTrack: 'Milliy Sertifikat',
    rating: 5,
    milestoneTag: '95% Ball',
    comment:
      'O‘zbek tili va adabiyoti milliy sertifikat testlari uchun badiiy matnlar hamda tezkor tahlil juda katta yordam berdi.',
    createdAt: '2026-12-04T12:00:00Z',
    helpfulCount: 21,
    helpfulByMe: false,
  },
  {
    id: 'crev-tr-1',
    authorName: 'Dilnoza Ergasheva',
    languageCode: 'TR',
    examTrack: 'TÖMER C1',
    rating: 5,
    milestoneTag: 'C1 Sertifikat',
    comment:
      'TÖMER imtihoniga tayyorlanishda maqolalar, lug‘at kartochkalari va kundalik XP maqsadlari intizomni ushlashga yordam berdi.',
    createdAt: '2026-12-03T10:25:00Z',
    helpfulCount: 13,
    helpfulByMe: false,
  },
];

export function getAuthorInitials(name: string): string {
  const clean = name.trim() || 'Anonymous Student';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export function validateExperienceSubmission(
  input: {
    authorName: string;
    comment: string;
    rating: number;
    milestoneTag?: string;
  },
  existing: readonly CommunityExperienceReview[],
):
  | { valid: true; authorName: string; comment: string; rating: number; milestoneTag?: string }
  | { valid: false; reason: string } {
  const comment = input.comment.trim();
  if (comment.length < 8) {
    return {
      valid: false,
      reason: 'Tajriba matni kamida 8 ta belgidan iborat bo‘lishi kerak.',
    };
  }
  if (comment.length > 500) {
    return {
      valid: false,
      reason: 'Matn 500 ta belgidan oshmasligi kerak.',
    };
  }

  const normalized = comment.toLowerCase().replace(/\s+/g, ' ');
  const isDuplicate = existing.some(
    (item) => item.comment.trim().toLowerCase().replace(/\s+/g, ' ') === normalized,
  );
  if (isDuplicate) {
    return {
      valid: false,
      reason: 'Bu fikr avval yuborilgan (takroriy spam bloklandi).',
    };
  }

  const rating = Math.max(1, Math.min(5, Math.round(input.rating || 5)));
  const authorName = input.authorName.trim() || 'Anonymous Student';
  const milestoneTag = input.milestoneTag?.trim() || undefined;

  return {
    valid: true,
    authorName,
    comment,
    rating,
    milestoneTag,
  };
}

export function computeExperienceStats(
  items: readonly CommunityExperienceReview[],
  filteredItems: readonly CommunityExperienceReview[],
): {
  averageRating: number;
  totalCount: number;
  filteredCount: number;
  fiveStarCount: number;
} {
  if (!items.length) {
    return { averageRating: 5.0, totalCount: 0, filteredCount: 0, fiveStarCount: 0 };
  }
  const sum = items.reduce((acc, item) => acc + item.rating, 0);
  return {
    averageRating: Number((sum / items.length).toFixed(1)),
    totalCount: items.length,
    filteredCount: filteredItems.length,
    fiveStarCount: items.filter((item) => item.rating >= 5).length,
  };
}

export function filterAndSortExperiences(
  items: readonly CommunityExperienceReview[],
  opts: {
    language: 'all' | StudyLanguageCode;
    sort: ExperienceSortMode;
  },
): CommunityExperienceReview[] {
  const filtered =
    opts.language === 'all'
      ? [...items]
      : items.filter((item) => item.languageCode === opts.language);

  return filtered.sort((a, b) => {
    if (opts.sort === 'highest') {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.createdAt.localeCompare(a.createdAt);
    }
    if (opts.sort === 'helpful') {
      if (b.helpfulCount !== a.helpfulCount) return b.helpfulCount - a.helpfulCount;
      return b.createdAt.localeCompare(a.createdAt);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export interface TelegramNotifyConfig {
  botToken?: string;
  chatId?: string;
}

export async function sendExperienceTelegramHook(
  review: CommunityExperienceReview,
  config?: TelegramNotifyConfig,
): Promise<{ sent: boolean; reason: string }> {
  const chatId = config?.chatId?.trim();
  const botToken = config?.botToken?.trim();
  if (!chatId || !botToken) {
    return { sent: false, reason: 'not-configured' };
  }

  try {
    const text = [
      `Yangi tajriba (${review.languageCode} · ${review.rating}★)`,
      `Foydalanuvchi: ${review.authorName}`,
      review.milestoneTag ? `Natija: ${review.milestoneTag}` : null,
      review.comment,
    ]
      .filter(Boolean)
      .join('\n');

    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    return { sent: res.ok, reason: res.ok ? 'ok' : `http-${res.status}` };
  } catch {
    return { sent: false, reason: 'network-error' };
  }
}
