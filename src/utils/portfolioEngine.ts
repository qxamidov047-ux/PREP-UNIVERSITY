import type { StudyLanguageCode } from './communityExperienceEngine';
import type { Locale, LocalizedText } from './i18n';

export type AboutStatusId = 'open-to-work' | 'sat-prep' | 'freelance-open';

export interface SkillItem {
  id: string;
  name: string;
  group: 'hard' | 'soft' | 'tools';
  levelLabel: string;
  percent: number;
}

export interface TestimonialQuote {
  id: string;
  author: string;
  role: LocalizedText;
  quote: LocalizedText;
}

export interface AboutProfile {
  fullName: string;
  headline: LocalizedText;
  bio: LocalizedText;
  statuses: AboutStatusId[];
  avatarUrl: string;
  verified: boolean;
  telegramUrl: string;
  githubUrl: string;
  location: string;
  ieltsScore: number;
  satScore: number;
  experienceYears: number;
  baseProjectsCount: number;
  lastUpdated: string;
  storySteps: { year: string; title: LocalizedText; detail: LocalizedText }[];
  caseStudy: {
    problem: LocalizedText;
    solution: LocalizedText;
    result: LocalizedText;
  };
  whyItEducation: LocalizedText;
  skills: SkillItem[];
  testimonials: TestimonialQuote[];
  interests: LocalizedText[];
  dailyRoutine: LocalizedText[];
  values: LocalizedText[];
  ogDescription: string;
}

export type ExperienceType =
  | 'internship'
  | 'freelance'
  | 'leadership'
  | 'open-source'
  | 'teaching';

export type ExperienceDomain = 'it' | 'education';

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  year: number;
  location: string;
  type: ExperienceType;
  domain: ExperienceDomain;
  isCurrent: boolean;
  featured: boolean;
  bullets: string[];
  stack: string[];
  demoUrl?: string;
  proofUrl?: string;
  previewNote?: string;
  quote?: string;
}

export type GoalCategoryId = 'study' | 'career' | 'health' | 'money' | 'skill';
export type GoalStatus = 'active' | 'done' | 'paused';
export type GoalHorizon = 'yearly' | 'monthly' | 'weekly';
export type GoalPriorityTag = 'Exam Prep' | 'Daily Habit' | 'Vocabulary' | 'Mock Test';
export type TimelineStatus = 'completed' | 'in-progress' | 'upcoming';

export interface GoalChecklistStep {
  id: string;
  text: string;
  done: boolean;
}

export interface SmartGoalItem {
  id: string;
  title: LocalizedText;
  category: LocalizedText;
  categoryKey: GoalCategoryId;
  done: boolean;
  status: GoalStatus;
  progress: number;
  deadline: string;
  year: number;
  horizon: GoalHorizon;
  featured: boolean;
  whyMatters: string;
  nextAction: string;
  checklist: GoalChecklistStep[];
  streakDays: number;
  weeklyCheckIn: string;
  beforeAfter?: string;
  proofLink?: string;
  updatedAt: string;
  languageCode?: StudyLanguageCode;
  targetValue?: number;
  currentValue?: number;
  unitLabel?: string;
  priorityTag?: GoalPriorityTag;
  xpReward?: number;
}

export type TimelineKind = 'education' | 'work' | 'award' | 'project' | 'life';

export interface TimelineMilestone {
  id: string;
  date: string; // e.g. '2026-03' or '2023-09'
  year: number;
  title: string;
  description: string;
  kind: TimelineKind;
  tags: string[];
  linkLabel?: string;
  linkSection?: 'about' | 'experiences' | 'loyihalar' | 'certificates' | 'goals';
  linkUrl?: string;
  isCurrent?: boolean;
  isFuture?: boolean;
  featured?: boolean;
  languageCode?: StudyLanguageCode;
  status?: TimelineStatus;
  trackTag?: string;
}

export const INITIAL_ABOUT_PROFILE: AboutProfile = {
  fullName: 'Azizbek Karimov',
  headline: {
    uz: 'Student Developer · Product Designer · EdTech Builder',
    en: 'Student Developer · Product Designer · EdTech Builder',
    ru: 'Студент-разработчик · Продуктовый дизайнер · EdTech',
  },
  bio: {
    uz: 'Toshkentlik Full-Stack dasturchi va mahsulot dizayneri. React, TypeScript va AI vositalari yordamida ta’lim platformalari hamda tezkor veb-ilovalar yarataman. Maqsadim — Top-20 universitetga kirib, Global EdTech ekotizimini rivojlantirish.',
    en: 'Student full-stack developer and product designer in Tashkent building interactive learning platforms with React, TypeScript, and AI. Preparing for Top-20 global admissions while shipping real-world EdTech products.',
    ru: 'Студент full-stack разработчик и продуктовый дизайнер из Ташкента. Создаю образовательные платформы на React и TypeScript и готовлюсь к поступлению в ведущие мировые вузы.',
  },
  statuses: ['open-to-work', 'sat-prep', 'freelance-open'],
  avatarUrl: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
  verified: true,
  telegramUrl: 'https://t.me/azizbek_dev',
  githubUrl: 'https://github.com/azizbek-studio',
  location: 'Toshkent, O‘zbekiston',
  ieltsScore: 8.0,
  satScore: 1450,
  experienceYears: 3,
  baseProjectsCount: 15,
  lastUpdated: '2026-12-07',
  storySteps: [
    {
      year: '2023',
      title: { uz: 'Boshlanish: Ilk kod va algoritmlar', en: 'Start: First Code & Olympiad Track', ru: 'Старт: первый код' },
      detail: {
        uz: 'HTML/CSS va Python bilan ilk shaxsiy veb-sahifa hamda maktab IT klubida algoritm darslarini boshladim.',
        en: 'Built my first web apps in HTML/JS and joined the school algorithmic programming club.',
        ru: 'Создал первые веб-приложения и начал заниматься олимпиадным программированием.',
      },
    },
    {
      year: '2024',
      title: { uz: 'Burilish: EdTech & Olimpiada', en: 'Turning Point: EdTech & Hackathon', ru: 'Поворот: EdTech и хакатон' },
      detail: {
        uz: 'EduPulse platformasini ishga tushirib, 20+ o‘quvchiga SAT/IELTS tayyorgarligida yordam berdim.',
        en: 'Launched EduPulse Study Hub and mentored 20+ students through structured IELTS & SAT prep.',
        ru: 'Запустил EduPulse и помог 20+ ученикам в подготовке к IELTS и SAT.',
      },
    },
    {
      year: '2026',
      title: { uz: 'Hozir: AI Studio & Global Admissions', en: 'Now: AI Studio & Top Admissions', ru: 'Сейчас: AI-студия и поступление' },
      detail: {
        uz: '15+ loyiha, IELTS 8.0, SAT 1450+ natijalar bilan AI Project Builder va 2000 OTM portalini yaratmoqdaman.',
        en: 'Shipping 15+ projects with IELTS 8.0 & SAT 1450+ while building interactive AI & admissions tools.',
        ru: 'Развиваю 15+ проектов с IELTS 8.0 и SAT 1450+, создаю AI-инструменты и учебный портал.',
      },
    },
  ],
  caseStudy: {
    problem: {
      uz: 'O‘quvchilar IELTS, SAT va universitet grant muddatlarini tarqoq jadvallarda yo‘qotib qo‘yardi.',
      en: 'Students lost track of scattered IELTS/SAT scores, grants, and university deadlines.',
      ru: 'Ученики теряли баллы, гранты и дедлайны вузов в разрозненных таблицах.',
    },
    solution: {
      uz: 'Top 2000 universitetlar, kirish ehtimoli kalkulyatori va XP Study Hub ni bitta Prepare to University 2027-2035 portalga birlashtirdim.',
      en: 'Unified Top-2000 admissions data, chance calculator, and XP Study Hub in one web app.',
      ru: 'Объединил базу Топ-2000 вузов, калькулятор шансов и XP-трекер в одном приложении.',
    },
    result: {
      uz: 'Yuklanish −35% tezlashdi, 20+ o‘quvchi haftalik rejani muntazam bajarmoqda.',
      en: 'Cut page load by 35% and helped 20+ peers maintain consistent weekly study streaks.',
      ru: 'Ускорил загрузку на 35% и помог 20+ ученикам держать регулярный учебный ритм.',
    },
  },
  whyItEducation: {
    uz: 'Texnologiya — sifatli ta’limni har bir hududdagi o‘quvchi uchun arzon va tushunarli qilishning eng kuchli usuli. Kod yozish menga g‘oyani bir kunda ishlaydigan mahsulotga aylantirish erkinligini beradi.',
    en: 'Technology turns quality education into something accessible anywhere. Software engineering lets me turn a learning bottleneck into a working product within days.',
    ru: 'Технологии делают качественное образование доступным каждому, а программирование позволяет превратить идею в рабочий продукт за считанные дни.',
  },
  skills: [
    { id: 'sk-react', name: 'React / TypeScript', group: 'hard', levelLabel: 'Intermediate+', percent: 88 },
    { id: 'sk-js', name: 'JavaScript (ES2025)', group: 'hard', levelLabel: 'Advanced', percent: 90 },
    { id: 'sk-python', name: 'Python / FastAPI', group: 'hard', levelLabel: 'Intermediate', percent: 76 },
    { id: 'sk-node', name: 'Node.js / Express', group: 'hard', levelLabel: 'Intermediate', percent: 80 },
    { id: 'sk-team', name: 'Jamoa bilan ishlash', group: 'soft', levelLabel: 'Strong', percent: 92 },
    { id: 'sk-pitch', name: 'Taqdimot & Pitch', group: 'soft', levelLabel: 'Upper', percent: 85 },
    { id: 'sk-time', name: 'Vaqtni boshqarish', group: 'soft', levelLabel: 'Strong', percent: 89 },
    { id: 'sk-vscode', name: 'VS Code', group: 'tools', levelLabel: 'Daily Pro', percent: 95 },
    { id: 'sk-figma', name: 'Figma UI/UX', group: 'tools', levelLabel: 'Intermediate+', percent: 86 },
    { id: 'sk-git', name: 'Git & GitHub', group: 'tools', levelLabel: 'Intermediate+', percent: 88 },
  ],
  testimonials: [
    {
      id: 'q1',
      author: 'Sardorbek T., Senior Frontend Mentor',
      role: { uz: 'Mentor · Glass Studio', en: 'Mentor · Glass Studio', ru: 'Ментор · Glass Studio' },
      quote: {
        uz: '“Azizbek murakkab UI tizimlarni 2 barobar tez yig‘adi va har bir detalda foydalanuvchi qulayligini o‘ylaydi.”',
        en: '“Azizbek ships complex React interfaces twice as fast while keeping accessibility sharp.”',
        ru: '«Азизбек собирает сложные интерфейсы вдвое быстрее, всегда думая об удобстве пользователя.»',
      },
    },
    {
      id: 'q2',
      author: 'Malika R., EdTech Founder',
      role: { uz: 'Mijoz · EduPulse', en: 'Client · EduPulse', ru: 'Клиент · EduPulse' },
      quote: {
        uz: '“Landing sahifamiz va test modulini topshirgandan keyin o‘quvchilar murojaati 38% ga oshdi.”',
        en: '“After launching the redesigned landing and quiz module, student signups jumped by 38%.”',
        ru: '«После запуска лендинга и модуля тестов заявки учеников выросли на 38%.»',
      },
    },
    {
      id: 'q3',
      author: 'Jasur N., Hackathon Teammate',
      role: { uz: 'Hamkasb · IT Club', en: 'Teammate · IT Club', ru: 'Коллега · IT Club' },
      quote: {
        uz: '“48 soatlik hakatonda arxitekturani boshqarib, tayyor demoni o‘z vaqtida sahnaga chiqardi.”',
        en: '“Led our frontend architecture in a 48-hour hackathon and delivered a rock-solid live demo.”',
        ru: '«На 48-часовом хакатоне выстроил архитектуру и вовремя вывел рабочее демо.»',
      },
    },
  ],
  interests: [
    { uz: 'Shaxmat (1750+)', en: 'Chess (1750+)', ru: 'Шахматы (1750+)' },
    { uz: 'Ilmiy-badiiy kitoblar', en: 'Non-fiction Books', ru: 'Книги по дизайну' },
    { uz: 'AI & Avtomatlashtirish', en: 'AI & Automation', ru: 'AI и автоматизация' },
    { uz: 'Tonggi yugurish', en: 'Morning Running', ru: 'Утренний бег' },
  ],
  dailyRoutine: [
    { uz: '06:30 — 08:30: SAT Math & IELTS akademik mutolaa (kunlik XP)', en: '06:30 — 08:30: SAT Math & IELTS deep study block', ru: '06:30 — 08:30: Блок SAT Math и IELTS' },
    { uz: '10:00 — 16:00: React/TypeScript dasturlash va UI dizayn sprintlari', en: '10:00 — 16:00: React/TypeScript builds & UI design sprints', ru: '10:00 — 16:00: Разработка и UI-дизайн' },
    { uz: '19:30 — 21:30: Mentorlik darsi, kitob tahlili va ertangi reja', en: '19:30 — 21:30: Peer mentoring, reading review & next-day plan', ru: '19:30 — 21:30: Менторство, чтение и план' },
  ],
  values: [
    { uz: 'Aniqlik va o‘lchanadigan natija', en: 'Clarity & measurable outcomes', ru: 'Точность и измеримый результат' },
    { uz: 'Har kuni +1% uzluksiz o‘sish', en: 'Consistent +1% daily compounding', ru: 'Ежедневный рост +1%' },
    { uz: 'Jamiyat va ta’limga foydali mahsulot', en: 'Shipping useful tools for learners', ru: 'Польза для студентов и общества' },
  ],
  ogDescription: 'Azizbek Karimov · Student developer · IELTS 8.0 · SAT 1450',
};

export const INITIAL_EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-glass-studio',
    role: 'Lead Frontend Engineer',
    organization: 'Glass Studio Labs',
    period: '2025 — Hozir',
    year: 2026,
    location: 'Toshkent / Remote',
    type: 'leadership',
    domain: 'it',
    isCurrent: true,
    featured: true,
    bullets: [
      'React va TypeScript da 31 ta bo‘limli Prepare to University 2027-2035 portalini yig‘dim, yuklanish vaqtini −30% kamaytirdim',
      'Top 2000 OTM va 250 davlat qidiruv API integratsiyasini ulab, tezkor keshlash tizimini joriy qildim',
      '400+ shablonli AI Project Generator konstruktorini noldan loyihaladim',
    ],
    stack: ['React', 'TypeScript', 'Tailwind', 'Express', 'Git'],
    demoUrl: 'https://github.com/azizbek-studio',
    proofUrl: 'https://github.com/azizbek-studio',
    previewNote: 'Prepare to University 2027-2035 Web Architecture',
    quote: '“Har bir modul aniq tipografiya va 60fps animatsiyalar bilan ishlaydi.”',
  },
  {
    id: 'exp-edupulse',
    role: 'Full-Stack Developer & EdTech Builder',
    organization: 'EduPulse Platform',
    period: '2024 — 2025',
    year: 2025,
    location: 'Toshkent',
    type: 'freelance',
    domain: 'it',
    isCurrent: false,
    featured: true,
    bullets: [
      '5 ta ta’lim landing page va interaktiv IELTS/SAT kalkulyatorlarini ishga tushirdim (+38% konversiya)',
      'Form validatsiyasi va real-vaqt XP ball hisoblash tizimini yozib, talabalar faolligini +45% oshirdim',
      '12 ta qayta ishlatiladigan UI komponent kutubxonasini Figma dan kodga o‘tkazdim',
    ],
    stack: ['React', 'Node.js', 'Figma', 'Git'],
    demoUrl: 'https://github.com/azizbek-studio',
    previewNote: 'Adaptive IELTS & SAT Practice Module',
  },
  {
    id: 'exp-mentor',
    role: 'IELTS & Frontend Mentor',
    organization: 'Tashkent STEM & IT Club',
    period: '2024 — Hozir',
    year: 2025,
    location: 'Toshkent',
    type: 'teaching',
    domain: 'education',
    isCurrent: true,
    featured: true,
    bullets: [
      '20+ o‘quvchiga React asoslari va IELTS Writing strategiyasi bo‘yicha amaliy dars o‘tdim',
      '14 nafar ishtirokchining shaxsiy portfolio saytini code-review qilib tayyor holatga keltirdim',
      'O‘quv klubining haftalik SAT Math mock test tizimini avtomatlashtirdim',
    ],
    stack: ['React', 'Git', 'IELTS', 'SAT Math'],
    proofUrl: 'https://github.com/azizbek-studio',
    quote: '“O‘quvchilarning o‘rtacha IELTS natijasi 6.0 dan 7.5 ga ko‘tarildi.”',
  },
  {
    id: 'exp-intern',
    role: 'Frontend Intern',
    organization: 'Tashkent Digital Hub',
    period: '2023 — 2024',
    year: 2024,
    location: 'Toshkent',
    type: 'internship',
    domain: 'it',
    isCurrent: false,
    featured: true,
    bullets: [
      '3 ta mijoz loyihasida mobil moslashuvchan (responsive) sahifalarni qayta qurib, mobil xatolarni −80% kamaytirdim',
      'REST API orqali qidiruv va filtrlash panelini ulab, so‘rov tezligini 2x oshirdim',
    ],
    stack: ['JavaScript', 'React', 'CSS', 'Git'],
    previewNote: 'Mobile-first UI Refactor',
  },
  {
    id: 'exp-opensource',
    role: 'Open Source Contributor',
    organization: 'Uzbek EdTech & UI Snippets',
    period: '2024 — 2025',
    year: 2024,
    location: 'Remote',
    type: 'open-source',
    domain: 'it',
    isCurrent: false,
    featured: false,
    bullets: [
      '6 ta GitHub PR orqali o‘zbekcha i18n tarjimalar va klaviatura accessibility tuzatishlarini qo‘shdim',
      'Hujjatlarda 10+ kod misolini yangilab, yangi dasturchilar uchun ishga tushirish vaqtini qisqartirdim',
    ],
    stack: ['TypeScript', 'Git', 'A11y'],
    proofUrl: 'https://github.com/azizbek-studio',
  },
  {
    id: 'exp-hackathon',
    role: 'Hackathon Team Lead (Finalist)',
    organization: 'Central Asia Youth Hackathon',
    period: '2023',
    year: 2023,
    location: 'Toshkent',
    type: 'leadership',
    domain: 'education',
    isCurrent: false,
    featured: false,
    bullets: [
      '48 soat ichida talabalar uchun grant qidiruv MVP prototipini yaratib, 120 jamoa ichida Top-5 ga kirdik',
      'Jamoaning Figma prototipi va pitch taqdimotini hakamlar oldida himoya qildim',
    ],
    stack: ['Figma', 'React', 'Pitch'],
  },
];

export const INITIAL_SMART_GOALS: SmartGoalItem[] = [
  {
    id: 'g1',
    title: {
      uz: 'IELTS Academic 8.0 natijasini olish',
      en: 'Achieve IELTS Academic Band 8.0',
      ru: 'Получить IELTS Academic 8.0',
    },
    category: { uz: 'Ta’lim', en: 'Study', ru: 'Учёба' },
    categoryKey: 'study',
    done: true,
    status: 'done',
    progress: 100,
    deadline: '2025-11-20',
    year: 2025,
    horizon: 'yearly',
    featured: true,
    whyMatters: 'Top-20 universitetlar va to‘liq grantlar uchun rasmiy til talabini yopish.',
    nextAction: 'Natijani universitet arizalariga biriktirish',
    checklist: [
      { id: 'g1-1', text: 'Listening & Reading 8.5+ barqaror mock', done: true },
      { id: 'g1-2', text: '20 ta Writing Task 2 essay tahlili', done: true },
      { id: 'g1-3', text: 'British Council rasmiy imtihoni (8.0)', done: true },
    ],
    streakDays: 42,
    weeklyCheckIn: 'Rasmiy sertifikat olindi (L:8.5 R:8.5 W:7.0 S:7.5)',
    beforeAfter: 'Band 6.5 (2024) → Band 8.0 (2025)',
    proofLink: 'certificates',
    updatedAt: '2026-12-01',
  },
  {
    id: 'g2',
    title: {
      uz: 'Digital SAT 1500+ ga chiqish',
      en: 'Reach Digital SAT 1500+',
      ru: 'Набрать 1500+ по Digital SAT',
    },
    category: { uz: 'Ta’lim', en: 'Study', ru: 'Учёба' },
    categoryKey: 'study',
    done: false,
    status: 'active',
    progress: 75,
    deadline: '2026-06-15',
    year: 2026,
    horizon: 'yearly',
    featured: true,
    whyMatters: 'Hozirgi 1450 ballni 1500+ ga olib chiqib, MIT/Stanford/KAIST imkoniyatini kuchaytirish.',
    nextAction: 'Bluebook Module 2 Math qiyin 20 ta masalasini tahlil qilish',
    checklist: [
      { id: 'g2-1', text: 'SAT Math 780+ ga chiqish (Desmos tezligi)', done: true },
      { id: 'g2-2', text: '1450 baseline mock test topshirish', done: true },
      { id: 'g2-3', text: 'Reading & Writing xatolar daftarini yopish', done: true },
      { id: 'g2-4', text: '3 ta to‘liq Bluebook 1520+ simulyatsiyasi', done: false },
    ],
    streakDays: 19,
    weeklyCheckIn: 'Haftada 3 ta Math + 2 ta EBRW modul yechildi',
    beforeAfter: '1320 (2025) → 1450 (hozir) → 1500+ (maqsad)',
    updatedAt: '2026-12-07',
  },
  {
    id: 'g3',
    title: {
      uz: '15+ Real Loyiha va Prepare to University 2027-2035',
      en: 'Ship 15+ Projects & Prepare to University 2027-2035',
      ru: 'Выпустить 15+ проектов и Prepare to University 2027-2035',
    },
    category: { uz: 'Karyera', en: 'Career', ru: 'Карьера' },
    categoryKey: 'career',
    done: true,
    status: 'done',
    progress: 100,
    deadline: '2026-12-01',
    year: 2026,
    horizon: 'yearly',
    featured: true,
    whyMatters: 'Kuchli muhandislik portfoliysi va mijozlar uchun ishonchli isbot yaratish.',
    nextAction: 'Yangi AI Project Generator shablonlarini kengaytirish',
    checklist: [
      { id: 'g3-1', text: '31-bo‘limli interaktiv portal arxitekturasi', done: true },
      { id: 'g3-2', text: 'Top 2000 universitetlar va 250 davlat bazasi', done: true },
      { id: 'g3-3', text: 'SEO, Contact Inbox va XP tizimini ulash', done: true },
    ],
    streakDays: 30,
    weeklyCheckIn: 'Barcha asosiy modullar ishga tushirildi',
    beforeAfter: '4 ta kichik sayt → 15+ to‘liq mahsulot',
    proofLink: 'loyihalar',
    updatedAt: '2026-12-07',
  },
  {
    id: 'g4',
    title: {
      uz: 'Top 10 Universitetlar & Grant arizalari',
      en: 'Submit Top 10 University & Scholarship Apps',
      ru: 'Подать заявки в Топ-10 вузов на грант',
    },
    category: { uz: 'Ko‘nikma', en: 'Skill', ru: 'Навыки' },
    categoryKey: 'skill',
    done: false,
    status: 'active',
    progress: 50,
    deadline: '2026-11-01',
    year: 2026,
    horizon: 'monthly',
    featured: false,
    whyMatters: 'El-yurt Umidi, CSS Profile va GKS/KAIST to‘liq grantlariga o‘z vaqtida topshirish.',
    nextAction: 'Personal Statement 2-qoralama va 2 ta tavsiyanoma olish',
    checklist: [
      { id: 'g4-1', text: '10 ta mos universitet ro‘yxatini shakllantirish', done: true },
      { id: 'g4-2', text: 'Activity list va 3 ta loyiha isbotini tayyorlash', done: true },
      { id: 'g4-3', text: 'Personal Statement yakuniy tahriri', done: false },
      { id: 'g4-4', text: 'CSS Profile va hujjatlarni yuklash', done: false },
    ],
    streakDays: 12,
    weeklyCheckIn: 'Grant oylari kalendari tuzildi',
    beforeAfter: 'Aniq ro‘yxat yo‘q → 10 ta saralangan OTM',
    updatedAt: '2026-12-06',
  },
  {
    id: 'g5',
    title: {
      uz: '30 kunlik tonggi yugurish & sog‘lom rejim',
      en: '30-Day Morning Run & Focus Routine',
      ru: '30-дневный утренний бег и режим',
    },
    category: { uz: 'Salomatlik', en: 'Health', ru: 'Здоровье' },
    categoryKey: 'health',
    done: false,
    status: 'active',
    progress: 60,
    deadline: '2026-12-31',
    year: 2026,
    horizon: 'weekly',
    featured: false,
    whyMatters: 'Yuqori aqliy yuklama paytida diqqat va energiyani barqaror ushlash.',
    nextAction: 'Ertaga 06:30 da 3 km yugurish',
    checklist: [
      { id: 'g5-1', text: '10 kun ketma-ket 3 km yugurish', done: true },
      { id: 'g5-2', text: 'Uyqu rejimini 23:00 gacha barqarorlash', done: true },
      { id: 'g5-3', text: '30 kunlik marraga yetish', done: false },
    ],
    streakDays: 18,
    weeklyCheckIn: 'Haftada 5 kun 3.5 km yugurildi',
    updatedAt: '2026-12-07',
  },
];

export const INITIAL_TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    id: 'tl-vision-2027',
    date: '2027-09',
    year: 2027,
    title: 'Vision: Top-20 Universitetda CS & AI Ta’limi',
    description: 'To‘liq grant asosida xalqaro universitetda o‘qishni boshlash va global EdTech startapini kengaytirish.',
    kind: 'life',
    tags: ['Vision 2027+', 'Scholarship', 'CS'],
    linkLabel: 'Goals',
    linkSection: 'goals',
    isFuture: true,
    featured: true,
  },
  {
    id: 'tl-2026-studio',
    date: '2026-12',
    year: 2026,
    title: 'Hozir: Prepare to University 2027-2035 & AI Builder',
    description: 'Top 2000 universitetlar, 250 davlat ensiklopediyasi, XP tizimi va 400+ shablonli AI loyiha konstruktorini ishga tushirdim.',
    kind: 'project',
    tags: ['Hozir', 'React', 'AI Studio'],
    linkLabel: 'Projects',
    linkSection: 'loyihalar',
    isCurrent: true,
    featured: true,
  },
  {
    id: 'tl-2026-sat',
    date: '2026-04',
    year: 2026,
    title: 'SAT 1450 Mock & 1500+ Final Tayyorgarlik',
    description: 'Math qismida 780 ballga chiqib, Top-10 universitetlar uchun ariza portfoliosini tizimlashtirdim.',
    kind: 'education',
    tags: ['SAT 1450+', 'STEM'],
    linkLabel: 'Goals',
    linkSection: 'goals',
    featured: true,
  },
  {
    id: 'tl-2025-ielts',
    date: '2025-11',
    year: 2025,
    title: 'IELTS Academic Band 8.0 Sertifikati',
    description: 'British Council rasmiy imtihonida Reading/Listening 8.5 natija bilan C1 Advanced darajasini tasdiqladim.',
    kind: 'award',
    tags: ['IELTS 8.0', 'Cambridge C1'],
    linkLabel: 'Certificates',
    linkSection: 'certificates',
    featured: true,
  },
  {
    id: 'tl-2025-edupulse',
    date: '2025-02',
    year: 2025,
    title: 'EduPulse Freelance Launch & 20+ O‘quvchi',
    description: '5 ta ta’lim sahifasi va test platformasini ishga tushirib, IT klubda yoshlarga mentorlik qila boshladim.',
    kind: 'work',
    tags: ['Freelance', 'Teaching', 'EdTech'],
    linkLabel: 'Experiences',
    linkSection: 'experiences',
    featured: true,
  },
  {
    id: 'tl-2024-opensource',
    date: '2024-06',
    year: 2024,
    title: 'Ilk Open Source PR & Digital Hub Internship',
    description: 'Tashkent Digital Hub da amaliyot o‘tab, React va TypeScript da Accessibility yaxshilanishlarini nashr qildim.',
    kind: 'work',
    tags: ['Internship', 'Open Source'],
    linkLabel: 'Experiences',
    linkSection: 'experiences',
    featured: true,
  },
  {
    id: 'tl-2023-hack',
    date: '2023-10',
    year: 2023,
    title: 'Youth Hackathon Top-5 & STEM Boshlanishi',
    description: 'Birinchi 48 soatlik hakatonda jamoamiz bilan grant qidiruv prototipini yaratib, IT va ta’lim yo‘lini tanladim.',
    kind: 'award',
    tags: ['Hackathon', 'IT Club'],
    linkLabel: 'About',
    linkSection: 'about',
    featured: false,
  },
];

export function filterExperiences(
  items: readonly ExperienceItem[],
  opts: {
    type: 'all' | ExperienceType;
    domain: 'all' | ExperienceDomain;
    year: 'all' | number;
  },
): ExperienceItem[] {
  return items.filter((item) => {
    if (opts.type !== 'all' && item.type !== opts.type) return false;
    if (opts.domain !== 'all' && item.domain !== opts.domain) return false;
    if (opts.year !== 'all' && item.year !== opts.year) return false;
    return true;
  });
}

export function computeGoalProgressFromChecklist(
  checklist: readonly GoalChecklistStep[],
  fallbackProgress = 0,
): number {
  if (!checklist.length) {
    return Math.max(0, Math.min(100, Math.round(fallbackProgress)));
  }
  const done = checklist.filter((step) => step.done).length;
  return Math.round((done / checklist.length) * 100);
}

export function sortTimelineMilestones(
  items: readonly TimelineMilestone[],
): TimelineMilestone[] {
  return [...items].sort((a, b) => {
    const da = a.date.padEnd(7, '-00');
    const db = b.date.padEnd(7, '-00');
    return db.localeCompare(da);
  });
}

export function generateAiGoalBreakdown(
  title: string,
  categoryKey: GoalCategoryId,
  locale: Locale,
): {
  steps: GoalChecklistStep[];
  weeklyPlan: string[];
  blockerAnalysis: string;
  suggestedDeadline: string;
} {
  const cleanTitle = title.trim() || 'Yangi Maqsad';
  const now = new Date();
  const target = new Date(now.getTime() + 90 * 86400 * 1000);
  const suggestedDeadline = target.toISOString().slice(0, 10);

  const prefixByCat: Record<GoalCategoryId, [string, string, string, string, string]> = {
    study: [
      `${cleanTitle}: boshlang‘ich diagnostika testi va bo‘shliqlarni aniqlash`,
      `Kunlik 45 daqiqalik asosiy mavzular va formulalar mashqi`,
      `Haftalik vaqt bilan chegaralangan mock sinov topshirish`,
      `Xatolar ro‘yxatini tahlil qilib zaif qismlarni qayta ishlash`,
      `Yakuniy rasmiy sinov yoki sertifikat bosqichini topshirish`,
    ],
    career: [
      `${cleanTitle}: aniq texnik talablar va bozor/OTM namunasini o‘rganish`,
      `MVP prototipi va Figma dizayn tizimini yaratish`,
      `Asosiy funksiyalar, API va testlarni yakunlash`,
      `Haqiqiy foydalanuvchi/mentor fikrini olib 2 ta yaxshilash kiritish`,
      `Live havola, README va portfolio isbotini nashr qilish`,
    ],
    skill: [
      `${cleanTitle}: asosiy nazariya va 3 ta amaliy namuna tahlili`,
      `Har kuni 30 daqiqa amaliy mashg‘ulot va qisqa konspekt`,
      `1 ta kichik real topshiriqda ko‘nikmani sinab ko‘rish`,
      `Mentor yoki hamkasbdan qayta aloqa (feedback) olish`,
      `Natijani portfolioda hujjatlashtirish`,
    ],
    health: [
      `${cleanTitle}: hozirgi rejim va uyqu/mashq vaqtini belgilash`,
      `Birinchi 7 kunlik yengil start odatini shakllantirish`,
      `Haftada kamida 4 marta 30+ daqiqa jismoniy yuklama`,
      `Chalg‘ituvchi omillarni kamaytirish va suv/uyqu balansi`,
      `30 kunlik yakuniy natijani o‘lchash`,
    ],
    money: [
      `${cleanTitle}: oylik daromad/xarajat byudjetini aniq yozib chiqish`,
      `Ortiqcha 15% xarajatni optimallashtirish`,
      `Qo‘shimcha freelance yoki loyiha daromad manbasini ishga tushirish`,
      `Har hafta belgilangan foizni jamg‘armaga ajratish`,
      `Oylik moliyaviy hisobot va keyingi bosqich rejasi`,
    ],
  };

  const steps = prefixByCat[categoryKey].map((text, idx) => ({
    id: `ai-step-${Date.now()}-${idx}`,
    text,
    done: false,
  }));

  const weeklyPlan =
    locale === 'en'
      ? [
          `Mon–Tue: Audit baseline & complete Step 1 (${cleanTitle})`,
          'Wed–Thu: Deep 60m execution blocks + XP tracking',
          'Fri: Mini-review / practice check',
          'Sat–Sun: Fix bottlenecks & prepare next week action',
        ]
      : [
          `Du–Se: Boshlang‘ich holat tahlili va 1-qadam (${cleanTitle})`,
          'Chor–Pay: Kuniga 60 daqiqa fokus + XP nazorati',
          'Juma: Oraliq natija va xatolar tahlili',
          'Sha–Yak: Keyingi hafta uchun bitta aniq harakatni rejalash',
        ];

  const blockerAnalysis =
    locale === 'en'
      ? `Main risk for "${cleanTitle}": trying to do too much without daily 1-step check-ins. Keep each sprint under 45m and update progress weekly.`
      : `Asosiy to‘siq ("${cleanTitle}"): katta maqsadni kichik kunlik qadamlarga bo‘lmaslik. Har kuni 1 ta aniq kichik qadamni yopib, Progress bar ni yangilab boring.`;

  return { steps, weeklyPlan, blockerAnalysis, suggestedDeadline };
}

export function buildAboutCvMarkdown(
  profile: AboutProfile,
  experiences: readonly ExperienceItem[],
  goals: readonly SmartGoalItem[],
  projectsCount: number,
): string {
  const expLines = experiences
    .map(
      (e) =>
        `### ${e.role} — ${e.organization} (${e.period}, ${e.location})\n` +
        e.bullets.map((b) => `- ${b}`).join('\n') +
        `\nStack: ${e.stack.join(', ')}`,
    )
    .join('\n\n');

  const goalLines = goals
    .map((g) => `- [${g.done ? 'x' : ' '}] ${g.title.uz} (${g.progress}% · ${g.deadline})`)
    .join('\n');

  const skillLines = profile.skills
    .map((s) => `- **${s.name}** (${s.group}): ${s.levelLabel} (${s.percent}%)`)
    .join('\n');

  return `# ${profile.fullName}
**${profile.headline.uz}**
📍 ${profile.location} | IELTS ${profile.ieltsScore.toFixed(1)} | SAT ${profile.satScore} | ${projectsCount}+ Loyiha | ${profile.experienceYears}+ yil tajriba

## Bio
${profile.bio.uz}

## Tajriba (Experiences)
${expLines}

## Ko‘nikmalar (Skills)
${skillLines}

## Asosiy Maqsadlar (SMART Goals)
${goalLines}

---
Last updated: ${profile.lastUpdated}
Telegram: ${profile.telegramUrl} | GitHub: ${profile.githubUrl}
`;
}
