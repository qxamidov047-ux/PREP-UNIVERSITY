import type { Locale, LocalizedText } from './i18n';

export type ProjectCategory = 'all' | 'mobile' | 'web' | 'system';

export interface ProjectItem {
  id: string;
  category: Exclude<ProjectCategory, 'all'>;
  year: string;
  imageUrl: string;
  title: LocalizedText;
  summary: LocalizedText;
  details: LocalizedText;
  stack: string;
}

export const PROJECTS_DATA: readonly ProjectItem[] = [
  {
    id: 'spatial-speaker',
    category: 'mobile',
    year: '2027',
    imageUrl: '/src/assets/images/project_audio_concept_1796479353728.jpg',
    title: {
      uz: 'Akustik Fazoviy Pleyer',
      en: 'Spatial Acoustic Player',
      ru: 'Пространственный аудиоплеер',
    },
    summary: {
      uz: 'Prepare to University 2027-2035 va Split Capsule bilan sinxron ishlaydigan fazoviy musiqa interfeysi.',
      en: 'Spatial audio control interface synced with Prepare to University 2027-2035 and Split Capsule.',
      ru: 'Пространственный аудиоинтерфейс с поддержкой Prepare to University 2027-2035 и Split Capsule.',
    },
    details: {
      uz: 'Web Audio API asosida past kechikishli sintez, jonli ekvalayzer va Boshqaruv markazidan uzluksiz ovoz boshqaruvi bilan ishlab chiqilgan.',
      en: 'Built around low-latency Web Audio synthesis, live equalizer telemetry, and seamless Control Center volume scaling.',
      ru: 'Построен на синтезе Web Audio с низкой задержкой, живым эквалайзером и плавным управлением громкостью.',
    },
    stack: 'React 19 · Web Audio · Prepare to University 2027-2035',
  },
  {
    id: 'titanium-kit',
    category: 'system',
    year: '2027',
    imageUrl: '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
    title: {
      uz: 'Titan Shisha UI Tizimi',
      en: 'Titanium Glass Design System',
      ru: 'Дизайн-система Titanium Glass',
    },
    summary: {
      uz: 'Prepare to University 2027-2035 uslubidagi shaffof qatlamlar, yorqinlik refleksiyasi va fokus halqalari to‘plami.',
      en: 'Collection of translucent glass layers, specular rims, and accessible focus tokens.',
      ru: 'Набор полупрозрачных стеклянных слоёв, световых граней и токенов доступности.',
    },
    details: {
      uz: 'Clear va Tinted shisha rejimlari, 4 ta aksent rang palitrasi hamda yuqori kontrastli status bar komponentlarini birlashtiradi.',
      en: 'Unifies Clear and Tinted glass materials, four dynamic accent palettes, and dual-layer contrast status indicators.',
      ru: 'Объединяет режимы прозрачного и матового стекла, четыре палитры акцентов и контрастный статус-бар.',
    },
    stack: 'Tailwind v4 · CSS Optics · ARIA',
  },
  {
    id: 'prism-canvas',
    category: 'web',
    year: '2027',
    imageUrl: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
    title: {
      uz: 'Prizma Optik Veb-Studio',
      en: 'Prism Optical Web Studio',
      ru: 'Оптическая веб-студия Prism',
    },
    summary: {
      uz: 'Kuzatuvchan navigatsiya linzasi va moslashuvchan fon yorqinligiga ega veb-platforma.',
      en: 'Fluid web platform featuring a sliding refraction lens and adaptive luminance backdrop.',
      ru: 'Платформа со скользящей линзой навигации и адаптивной яркостью фона.',
    },
    details: {
      uz: 'Har bir ekran o‘lchamida silliq ishlovchi 60fps kompozitor animatsiyalari va klaviatura navigatsiyasi bilan jihozlangan.',
      en: 'Engineered with GPU-composited transitions and full keyboard tablist navigation across desktop and mobile viewports.',
      ru: 'Создана с плавными композитными переходами и полной поддержкой клавиатурной навигации.',
    },
    stack: 'TypeScript · Vite · Motion',
  },
  {
    id: 'aurora-lock',
    category: 'mobile',
    year: '2027',
    imageUrl: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
    title: {
      uz: 'Qulf Ekrani va StandBy',
      en: 'Lock Screen & StandBy',
      ru: 'Экран блокировки и StandBy',
    },
    summary: {
      uz: 'Soat vidjeti, fonar va tezkor ochish imkoniyatiga ega interaktiv qulf ekrani.',
      en: 'Interactive Lock Screen featuring StandBy clock view, flashlight glow, and quick unlock.',
      ru: 'Интерактивный экран блокировки с режимом StandBy, фонариком и быстрой разблокировкой.',
    },
    details: {
      uz: 'Tizim vaqti bilan sinxron ishlaydi, ijro etilayotgan musiqani qulf ekranida ko‘rsatadi va bir bosishda StandBy holatiga o‘tadi.',
      en: 'Syncs with live system clock, surfaces active media playback, and transitions cleanly into horizontal StandBy mode.',
      ru: 'Синхронизируется с системным временем, отображает медиаплеер и поддерживает режим StandBy.',
    },
    stack: 'Prepare to University 2027-2035 UX · Responsive · Touch',
  },
];

export function filterProjects(category: ProjectCategory): ProjectItem[] {
  if (category === 'all') return [...PROJECTS_DATA];
  return PROJECTS_DATA.filter((item) => item.category === category);
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  title: LocalizedText;
  caption: LocalizedText;
  specs: string;
}

export const GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    id: 'gal-titanium',
    imageUrl: '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
    title: {
      uz: 'Titan Modullar Studiyasi',
      en: 'Titanium Modular Study',
      ru: 'Студия титановых модулей',
    },
    caption: {
      uz: 'Mat qora tosh ustida joylashtirilgan titan va tutunli shisha detallari.',
      en: 'Brushed titanium and smoked optical glass hardware arranged on dark slate.',
      ru: 'Матовый титан и дымчатое стекло на тёмном сланцевом фоне.',
    },
    specs: '50mm · f/2.0 · ISO 125',
  },
  {
    id: 'gal-orb',
    imageUrl: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
    title: {
      uz: 'Optik Prizma Refleksiyasi',
      en: 'Optical Prism Refraction',
      ru: 'Рефракция оптической призмы',
    },
    caption: {
      uz: 'Quyosh nuri ostida iliq va sovuq spektrga ajralayotgan shisha kristall.',
      en: 'Sculptural glass lens splitting daylight into warm amber and cool blue caustics.',
      ru: 'Стеклянная линза, преломляющая дневной свет в янтарный и голубой спектр.',
    },
    specs: '35mm · f/1.8 · ISO 100',
  },
  {
    id: 'gal-speaker',
    imageUrl: '/src/assets/images/project_audio_concept_1796479353728.jpg',
    title: {
      uz: 'Fazoviy Akustika Konsepti',
      en: 'Spatial Audio Concept',
      ru: 'Концепт пространственной акустики',
    },
    caption: {
      uz: 'Anodlangan alyuminiy korpus va yaltiroq shisha boshqaruv yuzasi.',
      en: 'Anodized aluminum enclosure paired with a capacitive dark glass touch deck.',
      ru: 'Анодированный алюминий в сочетании с тёмной стеклянной панелью.',
    },
    specs: '28mm · f/2.8 · ISO 200',
  },
  {
    id: 'gal-aurora',
    imageUrl: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
    title: {
      uz: 'Zumrad Aurora To‘lqini',
      en: 'Emerald Aurora Ribbon',
      ru: 'Изумрудная волна Aurora',
    },
    caption: {
      uz: 'To‘q obsidian fonida suzuvchi zumrad va feruza shisha lentalari.',
      en: 'Curved emerald and teal glass ribbons casting caustic shadows.',
      ru: 'Изогнутые изумрудные и бирюзовые стеклянные ленты с каустикой.',
    },
    specs: 'CGI · 8K · Raytraced',
  },
  {
    id: 'gal-amethyst',
    imageUrl: '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg',
    title: {
      uz: 'Ametist Shisha Qatlamlari',
      en: 'Amethyst Crystal Folds',
      ru: 'Аметистовые грани',
    },
    caption: {
      uz: 'Binafsha va indigo ohanglaridagi yarim shaffof qirrali shisha.',
      en: 'Translucent violet and indigo crystal folds against midnight slate.',
      ru: 'Полупрозрачные фиолетовые и индиго грани на тёмном фоне.',
    },
    specs: 'CGI · 8K · Specular',
  },
  {
    id: 'gal-obsidian',
    imageUrl: '/src/assets/images/liquid_glass_dark_wallpaper_1796475600132.jpg',
    title: {
      uz: 'Obsidian Prepare to University 2027-2035',
      en: 'Obsidian Prepare to University 2027-2035',
      ru: 'Обсидиановый Prepare to University 2027-2035',
    },
    caption: {
      uz: 'Prepare to University 2027-2035 tizimi uchun maxsus yaratilgan klassik qorong‘i shisha fon.',
      en: 'Signature dark refractive glass wallpaper crafted for Prepare to University 2027-2035.',
      ru: 'Фирменные тёмные стеклянные обои для стиля Prepare to University 2027-2035.',
    },
    specs: '24mm · Studio · HDR',
  },
];

export function getAdjacentGalleryId(
  currentId: string,
  direction: 'next' | 'prev',
): string {
  const idx = GALLERY_ITEMS.findIndex((item) => item.id === currentId);
  if (idx === -1) return GALLERY_ITEMS[0].id;
  const delta = direction === 'next' ? 1 : -1;
  return GALLERY_ITEMS[(idx + delta + GALLERY_ITEMS.length) % GALLERY_ITEMS.length].id;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  timeLabel: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: {
    name?: keyof LocalizedText | 'required';
    email?: 'invalid';
    message?: 'short';
  };
}

export function validateContactForm(input: {
  name: string;
  email: string;
  message: string;
}): ContactValidationResult {
  const errors: ContactValidationResult['errors'] = {};
  if (input.name.trim().length < 2) {
    errors.name = 'required';
  }
  const emailTrimmed = input.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = 'invalid';
  }
  if (input.message.trim().length < 8) {
    errors.message = 'short';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function getLocalizedValue(entry: LocalizedText, locale: Locale): string {
  return entry[locale];
}
