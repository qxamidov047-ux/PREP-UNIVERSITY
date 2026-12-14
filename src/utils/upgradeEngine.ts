import type { LocalizedText } from './i18n';

export type PaidUpgradeTierId = 'plus' | 'pro' | 'ultra';
export type UpgradeTierId = 'free' | PaidUpgradeTierId;
export type BillingCycle = 'monthly' | 'annual';
export type UpgradeCurrency = 'UZS' | 'USD';
export type PaymentMethodId = 'card_transfer' | 'card_link' | 'stripe';
export type UpgradeOrderStatus = 'pending' | 'approved' | 'rejected';

export interface UpgradeTierDefinition {
  id: PaidUpgradeTierId;
  name: string;
  badge: LocalizedText;
  tagline: LocalizedText;
  monthlyPriceUsd: number;
  monthlyPriceUzs: number;
  xpMultiplier: string;
  accentGradient: string;
  popular?: boolean;
  boosts: readonly LocalizedText[];
}

export interface UpgradeComparisonRow {
  id: string;
  feature: LocalizedText;
  free: string;
  plus: string;
  pro: string;
  ultra: string;
}

export interface OwnerPayoutConfig {
  cardHolderName: string;
  cardNumber: string;
  cardMasked: string;
  cardNetwork: 'UzCard' | 'Humo' | 'Visa / Mastercard';
  bankName: string;
  paymentLinkUrl: string;
  acceptManualCardTransfer: boolean;
  acceptCardLink: boolean;
  stripeConfigured: boolean;
  updatedAt?: string;
}

export interface UpgradeOrderRecord {
  id: string;
  tierId: PaidUpgradeTierId;
  billingCycle: BillingCycle;
  currency: UpgradeCurrency;
  amount: number;
  buyerName: string;
  buyerContact: string;
  paymentMethod: PaymentMethodId;
  receiptNote: string;
  senderLast4?: string;
  stripeSessionId?: string;
  status: UpgradeOrderStatus;
  createdAt: string;
  updatedAt: string;
  adminNote?: string;
}

export const PAID_UPGRADE_TIERS: readonly UpgradeTierDefinition[] = [
  {
    id: 'plus',
    name: 'Plus',
    badge: { uz: '2x Tezlik', en: '2x Boost', ru: '2x Ускорение' },
    tagline: {
      uz: 'Imtihonlar va universitet qidiruvini tezlashtiruvchi boshlang‘ich kuchaytirish',
      en: 'Core boost for IELTS/SAT drills and university discovery',
      ru: 'Базовое усиление для подготовки к экзаменам и подбора вузов',
    },
    monthlyPriceUsd: 9,
    monthlyPriceUzs: 120_000,
    xpMultiplier: '2x',
    accentGradient: 'from-sky-400 to-cyan-500',
    boosts: [
      {
        uz: 'Study Hub & Practice Lab da 2x XP va cheksiz IELTS/SAT mashqlari',
        en: '2x XP & unlimited IELTS/SAT/CEFR drills in Practice Lab',
        ru: '2x XP и безлимитные тесты IELTS/SAT/CEFR',
      },
      {
        uz: 'Top 2000 universitetlar ro‘yxatida cheksiz saqlash (Shortlist) va filtrlar',
        en: 'Unlimited saved universities & full admission chance breakdown',
        ru: 'Безлимитное сохранение вузов и детальный расчёт шансов',
      },
      {
        uz: '250 ta davlat bo‘yicha surat va statistik hisobotlarni tezkor saqlash',
        en: 'Quick bookmarking across 250 countries & economy dossiers',
        ru: 'Быстрое сохранение досье по 250 странам мира',
      },
      {
        uz: 'Plus maxsus nishoni (Prepare to University 2027-2035 va Progress bo‘limida)',
        en: 'Plus status badge across Prepare to University 2027-2035 & Progress',
        ru: 'Значок Plus в Prepare to University 2027-2035 и разделе Прогресс',
      },
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    badge: { uz: 'Eng Ommabop', en: 'Most Popular', ru: 'Хит выбора' },
    tagline: {
      uz: 'Grant yutish va TOP 50 universitetlarga kirish uchun to‘liq professional to‘plam',
      en: 'Complete toolkit for winning scholarships & Top 50 admissions',
      ru: 'Полный набор для получения грантов и поступления в Топ 50',
    },
    monthlyPriceUsd: 19,
    monthlyPriceUzs: 240_000,
    xpMultiplier: '3x',
    accentGradient: 'from-violet-500 to-indigo-500',
    popular: true,
    boosts: [
      {
        uz: 'Barcha Plus imkoniyatlari + 3x XP tezkor o‘sish ko‘rsatkichi',
        en: 'Everything in Plus + 3x XP learning velocity multiplier',
        ru: 'Всё из Plus + ускорение прогресса 3x XP',
      },
      {
        uz: 'Grant oylari (Common App, UCAS, GKS, DAAD, MEXT) dedlayn kalendari',
        en: 'Automated grant deadline tracker (Common App, UCAS, GKS, DAAD)',
        ru: 'Календарь дедлайнов грантов (Common App, UCAS, GKS, DAAD)',
      },
      {
        uz: 'Personal Statement, CV va Tavsiyanoma xatlari uchun tayyor TOP-10 shablonlar',
        en: 'Winning Personal Essay, CV & Recommendation Letter templates',
        ru: 'Готовые шаблоны эссе, резюме и рекомендаций Топ-10 вузов',
      },
      {
        uz: 'Mock imtihonlar chuqur tahlili va zaif mavzular xaritasi',
        en: 'Deep Mock Test diagnostics & weak-topic recovery plan',
        ru: 'Глубокая диагностика пробных тестов и план исправления ошибок',
      },
    ],
  },
  {
    id: 'ultra',
    name: 'Ultra',
    badge: { uz: 'VIP · 5x', en: 'VIP · 5x', ru: 'VIP · 5x' },
    tagline: {
      uz: 'Shaxsiy mentorlik, hujjatlarni bevosita tekshirish va maksimal VIP daraja',
      en: '1-on-1 admissions review, priority mentoring & maximum 5x boost',
      ru: 'Личное менторство, проверка документов и максимальный VIP статус 5x',
    },
    monthlyPriceUsd: 39,
    monthlyPriceUzs: 500_000,
    xpMultiplier: '5x',
    accentGradient: 'from-amber-400 to-rose-500',
    boosts: [
      {
        uz: 'Barcha Pro imkoniyatlari + 5x XP maksimal tezlik va VIP profil',
        en: 'Everything in Pro + 5x XP maximum multiplier & VIP aura',
        ru: 'Всё из Pro + максимальный множитель 5x XP и VIP профиль',
      },
      {
        uz: 'Shaxsiy mentorlik: Top universitet insho (Essay) va portfoliosini ko‘rib chiqish',
        en: 'Direct 1-on-1 Personal Statement & extracurricular portfolio review',
        ru: 'Личная проверка эссе и портфолио достижений',
      },
      {
        uz: '100% Grant strategiyasi (El-yurt Umidi, CSS Profile, Chevening) bo‘yicha shaxsiy reja',
        en: 'Custom 100% scholarship strategy (CSS Profile, El-yurt Umidi, Chevening)',
        ru: 'Персональная стратегия полного гранта',
      },
      {
        uz: 'Admin/Ega qabulxonasida ustuvor javob (24 soat ichida) va VIP nishon',
        en: 'Priority owner inbox response (<24h) & Prepare to University 2027-2035 VIP badge',
        ru: 'Приоритетный ответ владельца (<24ч) и значок VIP',
      },
    ],
  },
] as const;

export const UPGRADE_COMPARISON_ROWS: readonly UpgradeComparisonRow[] = [
  {
    id: 'xp',
    feature: { uz: 'O‘sish tezligi (XP Multiplikator)', en: 'Progress XP Multiplier', ru: 'Множитель XP' },
    free: '1x',
    plus: '2x',
    pro: '3x',
    ultra: '5x',
  },
  {
    id: 'universities',
    feature: { uz: 'Top 2000 Universitetlar & Saqlash', en: 'Top 2000 Universities & Shortlist', ru: 'Топ 2000 вузов и избранное' },
    free: '10 ta',
    plus: 'Cheksiz',
    pro: 'Cheksiz + PDF',
    ultra: 'Cheksiz + Mentor',
  },
  {
    id: 'practice',
    feature: { uz: 'IELTS / SAT / AP Amaliy Lab', en: 'IELTS / SAT / AP Practice Lab', ru: 'Практикум IELTS / SAT / AP' },
    free: 'Standart',
    plus: 'To‘liq baza',
    pro: 'To‘liq + Tahlil',
    ultra: 'VIP Mock + Ko‘rik',
  },
  {
    id: 'grants',
    feature: { uz: 'Grant Oylari & Essay Shablonlar', en: 'Grant Calendar & Essay Templates', ru: 'Гранты и шаблоны эссе' },
    free: 'Asosiy',
    plus: 'Asosiy',
    pro: 'To‘liq to‘plam',
    ultra: 'Shaxsiy tahrir',
  },
  {
    id: 'countries',
    feature: { uz: '250 Davlat Media Ensiklopediyasi', en: '250 Countries Media Dossier', ru: 'Энциклопедия 250 стран' },
    free: 'Ochiq',
    plus: 'Tezkor kesh',
    pro: 'To‘liq eksport',
    ultra: 'VIP Tahlil',
  },
  {
    id: 'support',
    feature: { uz: 'Aloqa va Qo‘llab-quvvatlash', en: 'Owner Direct Support', ru: 'Поддержка владельца' },
    free: 'Navbat',
    plus: 'Tezkor',
    pro: 'Ustuvor',
    ultra: 'VIP 1-on-1',
  },
] as const;

export function getUpgradeTier(tierId: PaidUpgradeTierId): UpgradeTierDefinition {
  return PAID_UPGRADE_TIERS.find((t) => t.id === tierId) ?? PAID_UPGRADE_TIERS[0];
}

export function getUpgradePrice(
  tierId: PaidUpgradeTierId,
  cycle: BillingCycle,
  currency: UpgradeCurrency,
): {
  monthlyRate: number;
  totalDue: number;
  savingsPercent: number;
} {
  const tier = getUpgradeTier(tierId);
  const baseMonthly = currency === 'USD' ? tier.monthlyPriceUsd : tier.monthlyPriceUzs;

  if (cycle === 'annual') {
    const discountedMonthly = Math.round(baseMonthly * 0.75);
    return {
      monthlyRate: discountedMonthly,
      totalDue: discountedMonthly * 12,
      savingsPercent: 25,
    };
  }

  return {
    monthlyRate: baseMonthly,
    totalDue: baseMonthly,
    savingsPercent: 0,
  };
}

export function formatUpgradeAmount(amount: number, currency: UpgradeCurrency): string {
  const safe = Math.max(0, Math.round(amount));
  if (currency === 'USD') {
    return `$${safe.toLocaleString('en-US')}`;
  }
  const spaced = String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${spaced} so‘m`;
}

export function formatCardNumberGroups(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 19);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function maskCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 8) return 'Karta biriktirilmagan';
  const first4 = digits.slice(0, 4);
  const last4 = digits.slice(-4);
  return `${first4} •••• •••• ${last4}`;
}

export function validateCardNumberFormat(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 16 || digits.length > 19) return false;

  // Standard Luhn checksum validation
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function isSafeHttpsUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function computeOrderRevenueStats(orders: readonly UpgradeOrderRecord[]): {
  approvedUzs: number;
  approvedUsd: number;
  approvedCount: number;
  pendingCount: number;
} {
  let approvedUzs = 0;
  let approvedUsd = 0;
  let approvedCount = 0;
  let pendingCount = 0;

  for (const order of orders) {
    if (order.status === 'pending') {
      pendingCount += 1;
    } else if (order.status === 'approved') {
      approvedCount += 1;
      if (order.currency === 'USD') {
        approvedUsd += order.amount;
      } else {
        approvedUzs += order.amount;
      }
    }
  }

  return {
    approvedUzs,
    approvedUsd,
    approvedCount,
    pendingCount,
  };
}
