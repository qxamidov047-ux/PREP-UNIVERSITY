import { resolveTextDirection, type StudyLanguageCode } from './communityExperienceEngine';

export type ContactTopicTrack =
  | 'IELTS / CDI'
  | 'Digital SAT'
  | 'CEFR'
  | 'AP / Math / Science'
  | 'Activities & Events'
  | 'Trips & Exchanges'
  | 'General / Partnership';

export type ContactInquiryStatus = 'New' | 'In Review' | 'Resolved';

export interface StoredContactInquiry {
  id: string;
  name: string;
  contactHandle: string;
  topic: ContactTopicTrack;
  languageCode: StudyLanguageCode;
  message: string;
  status: ContactInquiryStatus;
  createdAt: string;
}

export interface ContactChannelCardMeta {
  id: 'email' | 'telegram' | 'support' | 'campus';
  label: string;
  value: string;
  availability: string;
  hint: string;
}

export interface ContactFaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export const CONTACT_TOPIC_TRACKS: readonly ContactTopicTrack[] = [
  'IELTS / CDI',
  'Digital SAT',
  'CEFR',
  'AP / Math / Science',
  'Activities & Events',
  'Trips & Exchanges',
  'General / Partnership',
];

export const CONTACT_INQUIRIES_STORAGE_KEY = 'ios27_contact_inquiries_v1';

export const INITIAL_CONTACT_INQUIRIES: readonly StoredContactInquiry[] = [
  {
    id: 'INQ-1041',
    name: 'Azizbek Tursunov',
    contactHandle: '@azizbek_sat',
    topic: 'Digital SAT',
    languageCode: 'UZ',
    message: 'Digital SAT Harder Module 2 kalkulyator va SPR savollari bo‘yicha mentorlik konsultatsiyasi kerak.',
    status: 'In Review',
    createdAt: '2026-12-10 14:20',
  },
  {
    id: 'INQ-1042',
    name: 'سارة المنصور (Sara Al-Mansoor)',
    contactHandle: 'sara.arabic@example.com',
    topic: 'CEFR',
    languageCode: 'SA',
    message: 'هل تتوفر اختبارات CEFR C1 التجريبية للغة العربية مع تحليل صوتي متكامل؟',
    status: 'Resolved',
    createdAt: '2026-12-11 09:45',
  },
  {
    id: 'INQ-1043',
    name: 'Elena Kim',
    contactHandle: '+998 90 555 24 10',
    topic: 'Trips & Exchanges',
    languageCode: 'EN',
    message: 'We would like 3 student exchange slots for the upcoming Winter STEM Campus Summit.',
    status: 'New',
    createdAt: '2026-12-12 17:10',
  },
];

export const CONTACT_FAQS: readonly ContactFaqItem[] = [
  {
    id: 'faq-mocks',
    category: 'Mock Exams',
    question: '1,000 ta mock imtihonlar (IELTS, SAT, CEFR, AP, Math, Science) bepul ishlaydimi?',
    answer:
      'Ha, barcha 6 ta yo‘nalishdagi 1,000 tadan mock katalog, Practice/Exam rejimlari, ilmiy kalkulyator va Mistake Vault mahalliy saqlash bilan darhol ishlaydi.',
  },
  {
    id: 'faq-reply',
    category: 'Support',
    question: 'Yuborilgan murojaatga qancha vaqtda javob beriladi?',
    answer:
      'O‘rtacha javob vaqti 2 soat ichida (Dushanba–Shanba, 09:00–21:00 Tashkent vaqti). Telegram yoki Email kanallari orqali tezkor bog‘lanish ham mavjud.',
  },
  {
    id: 'faq-events',
    category: 'Activities & Trips',
    question: 'Tadbirlar (Activities) va safarlar (Trips) ga qanday ro‘yxatdan o‘tiladi?',
    answer:
      'Activities yoki Trips bo‘limidan tadbirni tanlab qo‘shilishingiz, shuningdek Integrations bo‘limidan .ics kalendar faylini yuklab olishingiz mumkin.',
  },
  {
    id: 'faq-languages',
    category: '7 Languages',
    question: 'Arab tili (SA) va boshqa 6 tilda interfeys hamda savollar qanday ishlaydi?',
    answer:
      'SA — Arab tili tanlanganda matn va form maydonlari avtomatik o‘ngdan chapga (RTL) o‘tadi; EN, ZH, RU, FR, UZ, TR tillari uchun esa LTR saqlanadi.',
  },
];

export function resolveContactDirection(lang: StudyLanguageCode, text = ''): 'ltr' | 'rtl' {
  if (lang === 'SA') return 'rtl';
  return resolveTextDirection(lang, text);
}

export function buildContactChannels(opts: {
  email: string;
  telegramUsername?: string;
  phone?: string;
}): ContactChannelCardMeta[] {
  return [
    {
      id: 'email',
      label: 'Direct Email',
      value: opts.email || 'qxamidov047@gmail.com',
      availability: 'Online · ~2h reply',
      hint: 'Rasmiy hamkorlik, sertifikatlar va shaxsiy murojaatlar',
    },
    {
      id: 'telegram',
      label: 'Telegram Support',
      value: opts.telegramUsername?.trim() || '@studentos_support',
      availability: 'Live · 09:00–21:00',
      hint: 'Imtihonlar, tadbirlar va mentorlik bo‘yicha tezkor chat',
    },
    {
      id: 'support',
      label: 'Phone & Desk',
      value: opts.phone?.trim() || '+998 (90) 123-45-67',
      availability: 'Mon–Sat',
      hint: 'Ota-onalar va xalqaro hamkorlar uchun aloqa liniyasi',
    },
    {
      id: 'campus',
      label: 'Campus & Hub',
      value: 'Tashkent, Uzbekistan · Hybrid Lab',
      availability: 'GMT+5',
      hint: 'Oflayn uchrashuvlar, seminarlar va Study Hub markazi',
    },
  ];
}

export function validateInquirySubmission(input: {
  name: string;
  contactHandle: string;
  message: string;
}): { valid: boolean; errors: Partial<Record<'name' | 'contactHandle' | 'message', string>> } {
  const errors: Partial<Record<'name' | 'contactHandle' | 'message', string>> = {};
  if (input.name.trim().length < 2) {
    errors.name = 'Ismingiz kamida 2 ta belgidan iborat bo‘lsin.';
  }
  if (input.contactHandle.trim().length < 3) {
    errors.contactHandle = 'Email, @telegram yoki telefon raqamingizni kiriting.';
  }
  if (input.message.trim().length < 8) {
    errors.message = 'Xabar matni kamida 8 ta belgidan iborat bo‘lsin.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function cycleInquiryStatus(current: ContactInquiryStatus): ContactInquiryStatus {
  if (current === 'New') return 'In Review';
  if (current === 'In Review') return 'Resolved';
  return 'New';
}
