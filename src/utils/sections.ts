export type SectionId =
  | 'asosiy'
  | 'about'
  | 'experiences'
  | 'loyihalar'
  | 'goals'
  | 'timeline'
  | 'certificates'
  | 'articles'
  | 'books'
  | 'news'
  | 'activities'
  | 'galereya'
  | 'testimonials'
  | 'trips'
  | 'study-hub'
  | 'practice-lab'
  | 'resources-hub'
  | 'ielts'
  | 'sat'
  | 'cefr'
  | 'languages'
  | 'ap'
  | 'math'
  | 'science'
  | 'universities'
  | 'flags-countries'
  | 'upgrade'
  | 'aloqa'
  | 'integrations'
  | 'progress'
  | 'settings'
  | 'admin-panel';

export type SectionGroupId =
  | 'portfolio'
  | 'media'
  | 'study'
  | 'global'
  | 'workspace';

export type GlassTheme = 'dark' | 'light';
export type GlassClarity = 'clear' | 'tinted';

export function clampBatteryLevel(level: number): number {
  if (!Number.isFinite(level)) return 96;
  return Math.max(5, Math.min(100, Math.round(level)));
}

export function getBatteryFillWidth(level: number, maxWidth = 23): number {
  const clamped = clampBatteryLevel(level);
  return Number(((clamped / 100) * maxWidth).toFixed(2));
}

export interface SectionDefinition {
  id: SectionId;
  label: string;
  group: SectionGroupId;
  description: string;
}

export const SECTIONS: readonly SectionDefinition[] = [
  { id: 'asosiy', label: 'Asosiy', group: 'portfolio', description: 'Asosiy boshqaruv va tezkor kirish oynasi.' },
  { id: 'about', label: 'About', group: 'portfolio', description: 'Shaxsiy profil, ko‘nikmalar va yo‘nalish haqida.' },
  { id: 'experiences', label: 'Experiences', group: 'portfolio', description: 'Ish tajribasi va amaliyot bosqichlari.' },
  { id: 'loyihalar', label: 'Projects', group: 'portfolio', description: 'Tanlangan raqamli va dizayn loyihalari.' },
  { id: 'goals', label: 'Goals', group: 'portfolio', description: 'Maqsadlar va bosqichma-bosqich bajarilish holati.' },
  { id: 'timeline', label: 'Timeline', group: 'portfolio', description: 'Muhim voqealar va yutuqlar xronologiyasi.' },
  { id: 'certificates', label: 'Certificates', group: 'portfolio', description: 'Sertifikatlar va tasdiqlangan malakalar.' },
  { id: 'articles', label: 'Articles', group: 'media', description: 'Texnologiya va dizayn bo‘yicha maqolalar.' },
  { id: 'books', label: 'Books', group: 'media', description: 'O‘qilayotgan va tugallangan kitoblar javoni.' },
  { id: 'news', label: 'News', group: 'media', description: 'So‘nggi yangiliklar va e’lonlar.' },
  { id: 'activities', label: 'Activities', group: 'media', description: 'Jamoaviy faoliyat, tadbirlar va xakatonlar.' },
  { id: 'galereya', label: 'Galereya', group: 'media', description: 'Prepare to University 2027-2035 vizual studiya galereyasi.' },
  { id: 'testimonials', label: 'Testimonials', group: 'media', description: 'Hamkorlar va ustozlar fikr-mulohazalari.' },
  { id: 'trips', label: 'Trips', group: 'media', description: 'Sayohatlar va tashrif buyurilgan shaharlar.' },
  { id: 'study-hub', label: 'Study Hub', group: 'study', description: 'O‘quv markazi va kunlik vazifalar.' },
  { id: 'practice-lab', label: 'Practice Lab', group: 'study', description: 'Interaktiv mashqlar va test laboratoriyasi.' },
  { id: 'resources-hub', label: 'Resources Hub', group: 'study', description: 'Saralangan o‘quv manbalari va qo‘llanmalar.' },
  { id: 'ielts', label: 'IELTS', group: 'study', description: 'IELTS ball hisoblagich va tayyorgarlik moduli.' },
  { id: 'sat', label: 'SAT', group: 'study', description: 'SAT Math va EBRW tayyorgarlik paneli.' },
  { id: 'cefr', label: 'CEFR', group: 'study', description: 'CEFR A1–C2 daraja va ko‘nikma xaritasi.' },
  { id: 'languages', label: 'Tillar va CDI Testlar', group: 'study', description: '7 tilda CDI Reading testlari, matn marker va Gemini AI tahlilchi.' },
  { id: 'ap', label: 'AP', group: 'study', description: 'Advanced Placement fanlari va maqsad ballari.' },
  { id: 'math', label: 'Math', group: 'study', description: 'Matematika formulalari va tezkor masalalar.' },
  { id: 'science', label: 'Science', group: 'study', description: 'Fizika, kimyo va biologiya asoslari.' },
  { id: 'universities', label: 'Universities', group: 'global', description: 'Xalqaro universitetlar katalogi va saqlanganlar.' },
  { id: 'flags-countries', label: 'Flags & Countries', group: 'global', description: 'Davlatlar, bayroqlar va asosiy ma’lumotlar.' },
  { id: 'upgrade', label: 'Upgrade', group: 'workspace', description: 'Plus, Pro va Ultra rejalari hamda karta orqali to‘lov.' },
  { id: 'aloqa', label: 'Aloqa', group: 'workspace', description: 'To‘g‘ridan-to‘g‘ri bog‘lanish va xabar yuborish.' },
  { id: 'integrations', label: 'Integrations', group: 'workspace', description: 'Tashqi xizmatlar va vositalar integratsiyasi.' },
  { id: 'progress', label: 'Progress', group: 'workspace', description: 'Umumiy o‘sish va o‘quv statistikasi.' },
  { id: 'settings', label: 'Settings', group: 'workspace', description: 'Tizim ko‘rinishi, fon va ovoz sozlamalari.' },
  { id: 'admin-panel', label: 'Admin Panel', group: 'workspace', description: 'Bo‘limlar, bildirishnomalar va boshqaruv paneli.' },
] as const;

export const DEFAULT_SECTION_ID: SectionId = 'asosiy';

export function isValidSectionId(value: string): value is SectionId {
  return SECTIONS.some((section) => section.id === value);
}

export function getSectionById(id: SectionId): SectionDefinition {
  return SECTIONS.find((section) => section.id === id) ?? SECTIONS[0];
}

export function getSectionsByGroup(group: SectionGroupId): SectionDefinition[] {
  return SECTIONS.filter((section) => section.group === group);
}

export function getAdjacentSectionId(
  currentId: SectionId,
  direction: 'next' | 'prev' | 'first' | 'last',
): SectionId {
  if (direction === 'first') {
    return SECTIONS[0].id;
  }
  if (direction === 'last') {
    return SECTIONS[SECTIONS.length - 1].id;
  }
  const currentIndex = SECTIONS.findIndex((s) => s.id === currentId);
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;
  const delta = direction === 'next' ? 1 : -1;
  const nextIndex = (safeIndex + delta + SECTIONS.length) % SECTIONS.length;
  return SECTIONS[nextIndex].id;
}

export function resolveSectionFromHash(hash: string): SectionId {
  const normalized = hash.replace(/^#/, '').trim().toLowerCase();
  return isValidSectionId(normalized) ? normalized : DEFAULT_SECTION_ID;
}

export function formatStatusTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatStatusSeconds(date: Date): string {
  return String(date.getSeconds()).padStart(2, '0');
}

const SHORT_MONTHS: Record<'uz' | 'en' | 'ru', readonly string[]> = {
  uz: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
};

const SHORT_WEEKDAYS: Record<'uz' | 'en' | 'ru', readonly string[]> = {
  uz: ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
};

export function formatStatusDate(
  date: Date,
  locale: 'uz' | 'en' | 'ru',
): string {
  const day = date.getDate();
  const month = SHORT_MONTHS[locale][date.getMonth()];
  const weekday = SHORT_WEEKDAYS[locale][date.getDay()];
  if (locale === 'en') {
    return `${weekday}, ${month} ${day}`;
  }
  return `${weekday}, ${day} ${month}`;
}

export type NetworkBadge = '5G' | 'LTE';

export function getBatteryAccentColor(options: {
  isCharging: boolean;
  isLowPower: boolean;
}): 'green' | 'amber' | 'default' {
  if (options.isCharging) return 'green';
  if (options.isLowPower) return 'amber';
  return 'default';
}

export type BatteryStatusVariant = 'charging' | 'low-power' | 'critical' | 'default';

export function getBatteryStatusVariant(
  level: number,
  options: { isCharging: boolean; isLowPower: boolean },
): BatteryStatusVariant {
  if (options.isCharging) return 'charging';
  if (options.isLowPower) return 'low-power';
  if (clampBatteryLevel(level) <= 20) return 'critical';
  return 'default';
}

export function clampPercent(value: number, min = 0, max = 100): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export type AccentColorId = 'sky' | 'violet' | 'emerald' | 'amber';
export type WallpaperId = 'classic' | 'aurora' | 'amethyst';

export interface AccentPalette {
  id: AccentColorId;
  swatchClass: string;
  solidBgClass: string;
  solidHoverClass: string;
  softBgClass: string;
  textAccentClass: string;
  ringClass: string;
  borderAccentClass: string;
  strokeHex: string;
}

export const ACCENT_PALETTES: Record<AccentColorId, AccentPalette> = {
  sky: {
    id: 'sky',
    swatchClass: 'bg-sky-400',
    solidBgClass: 'bg-sky-500 text-white',
    solidHoverClass: 'hover:bg-sky-400',
    softBgClass: 'bg-sky-500/15 dark:bg-sky-400/20',
    textAccentClass: 'text-sky-600 dark:text-sky-300',
    ringClass: 'focus-visible:outline-sky-400',
    borderAccentClass: 'border-sky-400/45',
    strokeHex: '#38bdf8',
  },
  violet: {
    id: 'violet',
    swatchClass: 'bg-violet-400',
    solidBgClass: 'bg-violet-500 text-white',
    solidHoverClass: 'hover:bg-violet-400',
    softBgClass: 'bg-violet-500/15 dark:bg-violet-400/20',
    textAccentClass: 'text-violet-600 dark:text-violet-300',
    ringClass: 'focus-visible:outline-violet-400',
    borderAccentClass: 'border-violet-400/45',
    strokeHex: '#a78bfa',
  },
  emerald: {
    id: 'emerald',
    swatchClass: 'bg-emerald-400',
    solidBgClass: 'bg-emerald-500 text-white',
    solidHoverClass: 'hover:bg-emerald-400',
    softBgClass: 'bg-emerald-500/15 dark:bg-emerald-400/20',
    textAccentClass: 'text-emerald-600 dark:text-emerald-300',
    ringClass: 'focus-visible:outline-emerald-400',
    borderAccentClass: 'border-emerald-400/45',
    strokeHex: '#34d399',
  },
  amber: {
    id: 'amber',
    swatchClass: 'bg-amber-400',
    solidBgClass: 'bg-amber-500 text-slate-950',
    solidHoverClass: 'hover:bg-amber-400',
    softBgClass: 'bg-amber-500/15 dark:bg-amber-400/20',
    textAccentClass: 'text-amber-600 dark:text-amber-300',
    ringClass: 'focus-visible:outline-amber-400',
    borderAccentClass: 'border-amber-400/45',
    strokeHex: '#fbbf24',
  },
};

export function getAccentPalette(accent: AccentColorId): AccentPalette {
  return ACCENT_PALETTES[accent] ?? ACCENT_PALETTES.sky;
}

export function getWallpaperUrl(
  wallpaperId: WallpaperId,
  theme: GlassTheme,
): string {
  if (wallpaperId === 'aurora') {
    return '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg';
  }
  if (wallpaperId === 'amethyst') {
    return '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg';
  }
  return theme === 'dark'
    ? '/src/assets/images/liquid_glass_dark_wallpaper_1796475600132.jpg'
    : '/src/assets/images/liquid_glass_light_wallpaper_1796475601032.jpg';
}
