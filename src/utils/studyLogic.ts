import type { LocalizedText } from './i18n';

export type PracticeSubject = 'math' | 'sat' | 'ielts' | 'science';

export interface PracticeQuestion {
  id: string;
  subject: PracticeSubject;
  prompt: LocalizedText;
  options: readonly string[];
  correctIndex: number;
  explanation: LocalizedText;
}

export const PRACTICE_QUESTIONS: readonly PracticeQuestion[] = [
  {
    id: 'q-math-1',
    subject: 'math',
    prompt: {
      uz: 'Agar 3x + 7 = 22 bo‘lsa, x ning qiymati nechaga teng?',
      en: 'If 3x + 7 = 22, what is the value of x?',
      ru: 'Если 3x + 7 = 22, чему равен x?',
    },
    options: ['3', '5', '7', '15'],
    correctIndex: 1,
    explanation: {
      uz: '3x = 22 - 7 = 15, demak x = 15 / 3 = 5.',
      en: '3x = 22 - 7 = 15, so x = 15 / 3 = 5.',
      ru: '3x = 22 - 7 = 15, следовательно x = 15 / 3 = 5.',
    },
  },
  {
    id: 'q-sat-1',
    subject: 'sat',
    prompt: {
      uz: 'To‘g‘ri burchakli uchburchak katetlari 6 va 8 bo‘lsa, gipotenuza nechaga teng?',
      en: 'In a right triangle with legs 6 and 8, what is the hypotenuse?',
      ru: 'В прямоугольном треугольнике катеты равны 6 и 8. Найдите гипотенузу.',
    },
    options: ['10', '12', '14', '48'],
    correctIndex: 0,
    explanation: {
      uz: 'Pifagor teoremasi: √(6² + 8²) = √(36 + 64) = √100 = 10.',
      en: 'Pythagorean theorem: √(6² + 8²) = √100 = 10.',
      ru: 'Теорема Пифагора: √(6² + 8²) = √100 = 10.',
    },
  },
  {
    id: 'q-ielts-1',
    subject: 'ielts',
    prompt: {
      uz: 'Choose the most formal academic synonym for "improve significantly":',
      en: 'Choose the most formal academic synonym for "improve significantly":',
      ru: 'Выберите наиболее академичный синоним для «improve significantly»:',
    },
    options: ['get way better', 'enhance substantially', 'fix fast', 'bump up'],
    correctIndex: 1,
    explanation: {
      uz: '"enhance substantially" IELTS Writing Task 2 uchun eng mos akademik ibora.',
      en: '"enhance substantially" is precise formal register for IELTS Writing Task 2.',
      ru: '«enhance substantially» — точное академическое выражение для IELTS Task 2.',
    },
  },
  {
    id: 'q-sci-1',
    subject: 'science',
    prompt: {
      uz: 'Yorug‘likning vakuumdagi tezligi taxminan nechaga teng?',
      en: 'What is the approximate speed of light in a vacuum?',
      ru: 'Чему примерно равна скорость света в вакууме?',
    },
    options: ['3 × 10⁶ m/s', '3 × 10⁸ m/s', '1.5 × 10⁸ m/s', '9.8 m/s²'],
    correctIndex: 1,
    explanation: {
      uz: 'Vakuumda yorug‘lik tezligi c ≈ 299,792,458 m/s (3 × 10⁸ m/s).',
      en: 'The speed of light in vacuum c ≈ 3 × 10⁸ m/s.',
      ru: 'Скорость света в вакууме c ≈ 3 × 10⁸ м/с.',
    },
  },
  {
    id: 'q-math-2',
    subject: 'math',
    prompt: {
      uz: 'f(x) = x² - 4x + 7 funksiyaning minimum qiymati nechaga teng?',
      en: 'What is the minimum value of f(x) = x² - 4x + 7?',
      ru: 'Найдите минимальное значение функции f(x) = x² - 4x + 7.',
    },
    options: ['1', '2', '3', '7'],
    correctIndex: 2,
    explanation: {
      uz: 'f(x) = (x - 2)² + 3, demak x = 2 da eng kichik qiymat 3 bo‘ladi.',
      en: 'Completing the square gives (x - 2)² + 3, so minimum is 3 at x = 2.',
      ru: 'Выделение полного квадрата даёт (x - 2)² + 3, минимум равен 3.',
    },
  },
];

export function calculateIeltsOverall(scores: {
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
}): number {
  const clampBand = (v: number) => Math.max(0, Math.min(9, v));
  const avg =
    (clampBand(scores.listening) +
      clampBand(scores.reading) +
      clampBand(scores.writing) +
      clampBand(scores.speaking)) /
    4;
  // Official IELTS rounding to nearest 0.5 (0.25 rounds up to 0.5, 0.75 rounds up to next whole)
  return Math.round(avg * 2) / 2;
}

export function calculateSatTotal(ebrw: number, math: number): number {
  const safeEbrw = Math.max(200, Math.min(800, Math.round(ebrw / 10) * 10));
  const safeMath = Math.max(200, Math.min(800, Math.round(math / 10) * 10));
  return safeEbrw + safeMath;
}

export function getCefrBandFromIelts(band: number): 'A2' | 'B1' | 'B2' | 'C1' | 'C2' {
  if (band >= 8.5) return 'C2';
  if (band >= 7.0) return 'C1';
  if (band >= 5.5) return 'B2';
  if (band >= 4.0) return 'B1';
  return 'A2';
}

export interface UniversityItem {
  id: string;
  name: string;
  country: string;
  region: 'north-america' | 'europe' | 'asia';
  qsRank: string;
  satRange: string;
  ieltsMin: string;
}

export const UNIVERSITIES_DATA: readonly UniversityItem[] = [
  {
    id: 'uni-mit',
    name: 'MIT',
    country: 'USA',
    region: 'north-america',
    qsRank: '#1',
    satRange: '1520–1580',
    ieltsMin: '7.5',
  },
  {
    id: 'uni-oxford',
    name: 'University of Oxford',
    country: 'United Kingdom',
    region: 'europe',
    qsRank: '#3',
    satRange: '1480+',
    ieltsMin: '7.5',
  },
  {
    id: 'uni-eth',
    name: 'ETH Zurich',
    country: 'Switzerland',
    region: 'europe',
    qsRank: '#7',
    satRange: '1450+',
    ieltsMin: '7.0',
  },
  {
    id: 'uni-stanford',
    name: 'Stanford University',
    country: 'USA',
    region: 'north-america',
    qsRank: '#6',
    satRange: '1500–1570',
    ieltsMin: '7.0',
  },
  {
    id: 'uni-kaist',
    name: 'KAIST',
    country: 'South Korea',
    region: 'asia',
    qsRank: '#53',
    satRange: '1420+',
    ieltsMin: '6.5',
  },
  {
    id: 'uni-nus',
    name: 'National Univ. of Singapore',
    country: 'Singapore',
    region: 'asia',
    qsRank: '#8',
    satRange: '1460+',
    ieltsMin: '7.0',
  },
];

export function filterUniversities(
  region: 'all' | UniversityItem['region'],
  query: string,
): UniversityItem[] {
  const q = query.trim().toLowerCase();
  return UNIVERSITIES_DATA.filter((uni) => {
    if (region !== 'all' && uni.region !== region) return false;
    if (!q) return true;
    return (
      uni.name.toLowerCase().includes(q) || uni.country.toLowerCase().includes(q)
    );
  });
}

export interface CountryFlagItem {
  code: string;
  name: LocalizedText;
  capital: LocalizedText;
  continent: 'asia' | 'europe' | 'americas';
  currency: string;
  colors: readonly [string, string, string];
}

export const COUNTRIES_DATA: readonly CountryFlagItem[] = [
  {
    code: 'UZ',
    name: { uz: "O'zbekiston", en: 'Uzbekistan', ru: 'Узбекистан' },
    capital: { uz: 'Toshkent', en: 'Tashkent', ru: 'Ташкент' },
    continent: 'asia',
    currency: 'UZS',
    colors: ['#0099B5', '#FFFFFF', '#1EB53A'],
  },
  {
    code: 'US',
    name: { uz: 'AQSh', en: 'United States', ru: 'США' },
    capital: { uz: 'Vashington', en: 'Washington, D.C.', ru: 'Вашингтон' },
    continent: 'americas',
    currency: 'USD',
    colors: ['#1D4ED8', '#FFFFFF', '#DC2626'],
  },
  {
    code: 'GB',
    name: { uz: 'Buyuk Britaniya', en: 'United Kingdom', ru: 'Великобритания' },
    capital: { uz: 'London', en: 'London', ru: 'Лондон' },
    continent: 'europe',
    currency: 'GBP',
    colors: ['#1E3A8A', '#FFFFFF', '#DC2626'],
  },
  {
    code: 'CH',
    name: { uz: 'Shveytsariya', en: 'Switzerland', ru: 'Швейцария' },
    capital: { uz: 'Bern', en: 'Bern', ru: 'Берн' },
    continent: 'europe',
    currency: 'CHF',
    colors: ['#DC2626', '#FFFFFF', '#DC2626'],
  },
  {
    code: 'KR',
    name: { uz: 'Janubiy Koreya', en: 'South Korea', ru: 'Южная Корея' },
    capital: { uz: 'Seul', en: 'Seoul', ru: 'Сеул' },
    continent: 'asia',
    currency: 'KRW',
    colors: ['#FFFFFF', '#DC2626', '#1D4ED8'],
  },
  {
    code: 'SG',
    name: { uz: 'Singapur', en: 'Singapore', ru: 'Сингапур' },
    capital: { uz: 'Singapur', en: 'Singapore', ru: 'Сингапур' },
    continent: 'asia',
    currency: 'SGD',
    colors: ['#DC2626', '#FFFFFF', '#DC2626'],
  },
];

export function filterCountries(
  continent: 'all' | CountryFlagItem['continent'],
  query: string,
  locale: 'uz' | 'en' | 'ru',
): CountryFlagItem[] {
  const q = query.trim().toLowerCase();
  return COUNTRIES_DATA.filter((country) => {
    if (continent !== 'all' && country.continent !== continent) return false;
    if (!q) return true;
    return (
      country.name[locale].toLowerCase().includes(q) ||
      country.capital[locale].toLowerCase().includes(q) ||
      country.code.toLowerCase().includes(q)
    );
  });
}
