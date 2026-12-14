import type { AboutProfile, ExperienceItem } from './portfolioEngine';
import type { StudyLanguageCode } from './communityExperienceEngine';

export type CertificateCategory = 'exam' | 'course' | 'contest' | 'leadership';
export type CertificateSourceType = 'app' | 'international';
export type CertificateUnlockStatus = 'earned' | 'in-progress';

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  year: number;
  category: CertificateCategory;
  credentialId?: string;
  scoreOrLevel: string;
  expiryDate?: string;
  noExpiry?: boolean;
  issueDate?: string;
  verifyUrl?: string;
  previewImageUrl: string;
  uploadedImageDataUrl?: string;
  featured: boolean;
  linkedScoreType?: 'ielts' | 'sat';
  summary: string;
  sourceType?: CertificateSourceType;
  languageCode?: StudyLanguageCode;
  status?: CertificateUnlockStatus;
  progressPercent?: number;
  xpReward?: number;
  recipientName?: string;
}

export type ActivityCategory = 'club' | 'event' | 'volunteer' | 'teaching';
export type ActivityRole = 'Lead' | 'Member' | 'Volunteer';
export type ActivityFrequency = 'Haftalik' | 'Oylik' | 'Bir martalik';

export interface ActivityItem {
  id: string;
  title: string;
  role: ActivityRole;
  organization: string;
  period: string;
  frequency: ActivityFrequency;
  category: ActivityCategory;
  outcomes: string[];
  tags: ('Club' | 'Hackathon' | 'Teaching' | 'OSS')[];
  isActive: boolean;
  reportUrl?: string;
  photoUrl?: string;
  complementsNote: string;
}

export interface UpcomingActivityEvent {
  id: string;
  date: string;
  time: string;
  title: string;
  location: string;
  category: ActivityCategory;
  activityId: string;
}

export type GalleryMediaCategory =
  | 'projects'
  | 'workflow'
  | 'team'
  | 'events'
  | 'before-after'
  | 'video';

export type GalleryFilterTab =
  | 'all'
  | 'projects'
  | 'events'
  | 'team'
  | 'before-after'
  | 'video';

export type GalleryLayoutMode = 'grid' | 'masonry' | 'slider';

export interface GalleryMediaItem {
  id: string;
  title: string;
  caption: string;
  category: GalleryMediaCategory;
  date: string;
  specs: string;
  imageUrl: string;
  isHero?: boolean;
  beforeImageUrl?: string;
  beforeLabel?: string;
  afterLabel?: string;
  videoDurationSec?: number;
  videoHighlights?: string[];
  syncedFromTripId?: string;
  fromTripTitle?: string;
  languageCode?: StudyLanguageCode;
}

export type TestimonialCategory = 'business' | 'education';
export type TestimonialMediaType = 'none' | 'screenshot' | 'video' | 'before-after';
export type TestimonialFilterTab = 'all' | '5star' | 'video' | 'business' | 'education';

export interface TestimonialItem {
  id: string;
  headline: string;
  text: string;
  authorName: string;
  authorRole: string;
  company: string;
  avatarUrl: string;
  rating: number;
  date: string;
  outcome: string;
  category: TestimonialCategory;
  mediaType: TestimonialMediaType;
  mediaCaption?: string;
  mediaImageUrl?: string;
  beforeLabel?: string;
  afterLabel?: string;
  featured: boolean;
  moderationStatus: 'approved' | 'pending';
  languageCode?: StudyLanguageCode;
}

export const INITIAL_CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-ielts',
    title: 'IELTS Academic Official Report',
    issuer: 'British Council & IDP',
    year: 2025,
    category: 'exam',
    credentialId: '25UZ048291KAR',
    scoreOrLevel: 'Band 8.0 (C1)',
    expiryDate: '2027-11',
    verifyUrl: 'https://ielts.org/verify',
    previewImageUrl: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
    featured: true,
    linkedScoreType: 'ielts',
    summary: 'Listening 8.5 · Reading 8.5 · Writing 7.0 · Speaking 7.5 — xalqaro universitetlar talabi bajarilgan.',
  },
  {
    id: 'cert-sat',
    title: 'College Board Digital SAT Score',
    issuer: 'College Board',
    year: 2026,
    category: 'exam',
    credentialId: 'CB-SAT-948210',
    scoreOrLevel: 'SAT 1450',
    expiryDate: 'Muddatsiz',
    verifyUrl: 'https://satsuite.collegeboard.org',
    previewImageUrl: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
    featured: true,
    linkedScoreType: 'sat',
    summary: 'Math 780 (99-percentile) · Reading & Writing 670 — Top-20 STEM yo‘nalishlari uchun rasmiy natija.',
  },
  {
    id: 'cert-meta-fe',
    title: 'Meta Front-End Developer Specialization',
    issuer: 'Coursera · Meta',
    year: 2025,
    category: 'course',
    credentialId: 'COURSERA-MF8210A',
    scoreOrLevel: '98.4% Honors',
    expiryDate: 'Muddatsiz',
    verifyUrl: 'https://coursera.org/verify',
    previewImageUrl: '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
    featured: true,
    summary: 'React, TypeScript, Figma UI/UX, WCAG Accessibility va Capstone SPA loyihasi muvaffaqiyatli himoya qilingan.',
  },
  {
    id: 'cert-hackathon',
    title: 'Central Asia Youth Hackathon Top-5',
    issuer: 'IT Park & Youth Ventures',
    year: 2024,
    category: 'contest',
    credentialId: 'CAYH-2024-TOP5',
    scoreOrLevel: 'Finalist (120 jamoa)',
    expiryDate: 'Muddatsiz',
    verifyUrl: 'https://github.com/azizbek-studio',
    previewImageUrl: '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg',
    featured: true,
    summary: '48 soatlik marafonda grant topish platformasi MVP prototipini yaratib, Top-5 finalist safiga kirdi.',
  },
  {
    id: 'cert-leadership',
    title: 'STEM Peer Mentorship Leadership Award',
    issuer: 'Tashkent STEM Council',
    year: 2025,
    category: 'leadership',
    credentialId: 'STEM-LDR-2025',
    scoreOrLevel: 'Lead Mentor · 20+ o‘quvchi',
    expiryDate: 'Muddatsiz',
    verifyUrl: 'https://github.com/azizbek-studio',
    previewImageUrl: '/src/assets/images/project_audio_concept_1796479353728.jpg',
    featured: false,
    summary: 'Haftalik SAT Math va Frontend darslarini tashkil etish hamda 14 ta talaba portfoliyisini tayyorlash uchun.',
  },
  {
    id: 'cert-ts-arch',
    title: 'TypeScript & Web Systems Architecture',
    issuer: 'Open Studio Academy',
    year: 2026,
    category: 'course',
    credentialId: 'OSA-TS-2026-44',
    scoreOrLevel: 'Distinction',
    expiryDate: 'Muddatsiz',
    verifyUrl: 'https://github.com/azizbek-studio',
    previewImageUrl: '/src/assets/images/liquid_glass_dark_wallpaper_1796475600132.jpg',
    featured: false,
    summary: 'Full-stack Express API, tur xavfsizligi, modul testlash va PWA optimizatsiya sertifikati.',
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-stem-club',
    title: 'Tashkent Youth Coding & Algorithms Club',
    role: 'Lead',
    organization: 'Maktab & Hududiy IT Hamjamiyati',
    period: '2024 — Hozir',
    frequency: 'Haftalik',
    category: 'club',
    outcomes: ['35+ faol o‘quvchi a’zo', '12 ta amaliy code-review sessiyasi', '8 nafar a’zo olimpiada bosqichiga o‘tdi'],
    tags: ['Club', 'Teaching'],
    isActive: true,
    reportUrl: 'https://github.com/azizbek-studio',
    photoUrl: '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
    complementsNote: 'Experiences bo‘limidagi ish tajribasini takrorlamaydi — bu sof talabalar klubi va jamoaviy faoliyat.',
  },
  {
    id: 'act-hack-series',
    title: 'Weekend AI & EdTech Buildathon Series',
    role: 'Lead',
    organization: 'Central Asia Builders Network',
    period: '2025 — Hozir',
    frequency: 'Oylik',
    category: 'event',
    outcomes: ['4 ta yirik demo-day tadbiri', '60+ taqdim etilgan mini-ilova', '14 ta jamoaga pitch bo‘yicha ko‘mak'],
    tags: ['Hackathon', 'Club'],
    isActive: true,
    reportUrl: 'https://github.com/azizbek-studio',
    photoUrl: '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg',
    complementsNote: 'Oylik jamoat hakatonlari tashkilotchiligi (ish shartnomasidan alohida ijtimoiy faollik).',
  },
  {
    id: 'act-volunteer-edu',
    title: 'Viloyat O‘quvchilari Uchun Bepul IELTS/SAT BootCamp',
    role: 'Volunteer',
    organization: 'Oqilona Ta’lim Tashabbusi',
    period: '2025 — Hozir',
    frequency: 'Haftalik',
    category: 'volunteer',
    outcomes: ['45+ o‘quvchiga bepul onlayn konsultatsiya', '18 ta video dars va PDF qo‘llanma', 'O‘rtacha mock ball +110 ga oshdi'],
    tags: ['Teaching'],
    isActive: true,
    reportUrl: 'https://t.me/azizbek_dev',
    photoUrl: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
    complementsNote: 'To‘liq ko‘ngilli (volunteer) ta’lim loyihasi — pullik freelance va internshipdan mustaqil.',
  },
  {
    id: 'act-oss-day',
    title: 'Uzbek Open-Source Docs & A11y Sprint',
    role: 'Member',
    organization: 'Open Web Uzbekistan',
    period: '2024 — 2025',
    frequency: 'Bir martalik',
    category: 'teaching',
    outcomes: ['9 ta UI komponent qo‘llanmasi o‘zbek tiliga o‘girildi', '12 ta accessibility bug tuzatildi'],
    tags: ['OSS', 'Teaching'],
    isActive: false,
    reportUrl: 'https://github.com/azizbek-studio',
    photoUrl: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
    complementsNote: 'Jamoaviy open-source marafoni hisoboti.',
  },
];

export const INITIAL_UPCOMING_ACTIVITY_EVENTS: UpcomingActivityEvent[] = [
  {
    id: 'ev-1',
    date: '2026-12-12',
    time: '16:00',
    title: 'Saturday SAT Math Desmos Speed Workshop',
    location: 'Tashkent STEM Hub / Zoom',
    category: 'teaching',
    activityId: 'act-volunteer-edu',
  },
  {
    id: 'ev-2',
    date: '2026-12-19',
    time: '14:30',
    title: 'Winter AI Mini-Hackathon Demo Day',
    location: 'IT Park Coworking Hall',
    category: 'event',
    activityId: 'act-hack-series',
  },
  {
    id: 'ev-3',
    date: '2026-12-26',
    time: '18:00',
    title: 'Coding Club: React & Portfolio Audit Night',
    location: 'Online Community Discord',
    category: 'club',
    activityId: 'act-stem-club',
  },
];

export const INITIAL_GALLERY_MEDIA: GalleryMediaItem[] = [
  {
    id: 'gal-hero-studio',
    title: 'Prepare to University 2027-2035 — Bosh Ekran',
    caption: 'Optik shaffoflik, Prepare to University 2027-2035 va 31 bo‘limni birlashtirgan asosiy veb-interfeys.',
    category: 'projects',
    date: '2026-12-05',
    specs: 'Desktop 1440px · Glass UI · 60fps',
    imageUrl: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
    isHero: true,
  },
  {
    id: 'gal-before-after-ui',
    title: 'Portal Qayta Dizayni: Oldin va Keyin',
    caption: 'Oddiy statik sahifadan zamonaviy adaptiv Prepare to University 2027-2035 studiyasiga o‘tish taqqoslovi.',
    category: 'before-after',
    date: '2026-11-28',
    specs: 'Before & After · Yuklanish −35%',
    imageUrl: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
    beforeImageUrl: '/src/assets/images/liquid_glass_light_wallpaper_1796475601032.jpg',
    beforeLabel: 'Oldin (Statik HTML)',
    afterLabel: 'Keyin (Prepare to University 2027-2035)',
  },
  {
    id: 'gal-video-demo',
    title: 'AI Project Builder — Jonli Ishlash Videosi',
    caption: 'G‘oyadan 15 soniyada ishlaydigan HTML/JS ilova yaratish jarayonining qisqa demo lavhasi.',
    category: 'video',
    date: '2026-12-06',
    specs: 'Demo Reel · 0:24 · Interactive',
    imageUrl: '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg',
    videoDurationSec: 24,
    videoHighlights: [
      '0:00 — AI chatda SAT quiz g‘oyasini yozish',
      '0:08 — To‘liq brief va README avtomatik shakllanishi',
      '0:16 — Sandboxed jonli HTML ilovani ishga tushirish',
    ],
  },
  {
    id: 'gal-titanium-workflow',
    title: 'Komponentlar va Dizayn Tizimi Ish Jarayoni',
    caption: 'Figma prototiplaridan TypeScript va Tailwind v4 tokenlariga o‘tish jarayoni.',
    category: 'workflow',
    date: '2026-11-18',
    specs: 'Workflow · Figma → React',
    imageUrl: '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
  },
  {
    id: 'gal-hackathon-event',
    title: 'Central Asia Youth Hackathon Sahna Taqdimoti',
    caption: '48 soatlik sprint yakunida 120 jamoa ichida Top-5 loyihamiz taqdimoti.',
    category: 'events',
    date: '2025-10-14',
    specs: 'Tadbir · Toshkent · Top-5',
    imageUrl: '/src/assets/images/project_audio_concept_1796479353728.jpg',
  },
  {
    id: 'gal-team-bts',
    title: 'Jamoaviy Sprint va Code Review Kechasi',
    caption: 'EduPulse va IT klub mentorlari bilan tungi dizayn va kod muhokamasi (Behind the Scenes).',
    category: 'team',
    date: '2026-11-02',
    specs: 'Behind the Scenes · 4 ishtirokchi',
    imageUrl: '/src/assets/images/liquid_glass_dark_wallpaper_1796475600132.jpg',
  },
];

export const PARTNER_LOGOS = [
  { id: 'p1', name: 'EduPulse', subtitle: 'EdTech Lab' },
  { id: 'p2', name: 'Glass Studio', subtitle: 'UI Systems' },
  { id: 'p3', name: 'Tashkent Digital', subtitle: 'Engineering' },
  { id: 'p4', name: 'STEM Club', subtitle: 'Youth Mentors' },
  { id: 'p5', name: 'Open Studio', subtitle: 'Open Source' },
] as const;

export const INITIAL_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    headline: 'O‘quvchilar murojaati bir oyda +38% oshdi',
    text: 'Azizbek EduPulse landing sahifasi va interaktiv IELTS/SAT kalkulyatorini noldan loyihaladi. Dizayn tez yuklanadi va foydalanuvchilar darhol ro‘yxatdan o‘ta boshladi.',
    authorName: 'Malika Rakhimova',
    authorRole: 'Asoschi & CEO',
    company: 'EduPulse EdTech',
    avatarUrl: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
    rating: 5,
    date: '2026-11-22',
    outcome: '+38% konversiya',
    category: 'business',
    mediaType: 'before-after',
    mediaCaption: 'Landing qayta dizaynidan keyingi natija',
    mediaImageUrl: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
    beforeLabel: '2.4% konversiya',
    afterLabel: '3.3% konversiya',
    featured: true,
    moderationStatus: 'approved',
  },
  {
    id: 'test-2',
    headline: 'Murakkab React arxitekturasini 2x tez topshirdi',
    text: 'TypeScript tur xavfsizligi, mobil moslashuvchanlik va accessibility talablariga qat’iy amal qiladi. Har bir bo‘lim testlar bilan himoyalangan.',
    authorName: 'Dilshod Karimov',
    authorRole: 'Senior Engineering Lead',
    company: 'Tashkent Digital Hub',
    avatarUrl: '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
    rating: 5,
    date: '2026-10-30',
    outcome: 'Yuklanish −30%',
    category: 'business',
    mediaType: 'screenshot',
    mediaCaption: 'Dashboard Lighthouse 99/100 natijasi',
    mediaImageUrl: '/src/assets/images/project_audio_concept_1796479353728.jpg',
    featured: true,
    moderationStatus: 'approved',
  },
  {
    id: 'test-3',
    headline: 'IELTS 6.0 dan 7.5 ga va birinchi React portfoliyo',
    text: 'Haftalik mentorlik darslarida nafaqat ingliz tili strategiyasini, balki shaxsiy saytimni kodlashni ham o‘rgandim. Natijada universitet grantiga hujjat topshirdim.',
    authorName: 'Madina Sobirova',
    authorRole: 'Talaba & Menti',
    company: 'Tashkent STEM Club',
    avatarUrl: '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg',
    rating: 5,
    date: '2026-12-01',
    outcome: 'IELTS 6.0 → 7.5',
    category: 'education',
    mediaType: 'video',
    mediaCaption: 'Talaba video fikri (0:42 demo)',
    mediaImageUrl: '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg',
    featured: true,
    moderationStatus: 'approved',
  },
  {
    id: 'test-4',
    headline: 'Hakaton MVP 48 soatda muammosiz ishladi',
    text: 'Jamoamizning frontend qismini boshqarib, jonli ma’lumotlar bazasi va qidiruv tizimini muddatidan oldin yakunladi.',
    authorName: 'Jasur Nazarov',
    authorRole: 'Product Manager',
    company: 'Youth Ventures Lab',
    avatarUrl: '/src/assets/images/liquid_glass_dark_wallpaper_1796475600132.jpg',
    rating: 4.8,
    date: '2025-11-12',
    outcome: 'Top-5 Finalist',
    category: 'education',
    mediaType: 'none',
    featured: false,
    moderationStatus: 'approved',
  },
];

export function syncCertificatesWithAboutScores(
  certificates: readonly CertificateItem[],
  aboutProfile: Pick<AboutProfile, 'ieltsScore' | 'satScore'>,
): CertificateItem[] {
  return certificates.map((cert) => {
    if (cert.linkedScoreType === 'ielts') {
      const band = aboutProfile.ieltsScore.toFixed(1);
      const cefr = aboutProfile.ieltsScore >= 8.5 ? 'C2' : aboutProfile.ieltsScore >= 7.0 ? 'C1' : 'B2';
      return {
        ...cert,
        scoreOrLevel: `Band ${band} (${cefr})`,
      };
    }
    if (cert.linkedScoreType === 'sat') {
      return {
        ...cert,
        scoreOrLevel: `SAT ${aboutProfile.satScore}`,
      };
    }
    return cert;
  });
}

export function filterCertificates(
  certificates: readonly CertificateItem[],
  category: 'all' | CertificateCategory,
): CertificateItem[] {
  const filtered =
    category === 'all'
      ? [...certificates]
      : certificates.filter((c) => c.category === category);

  return filtered.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.year - a.year;
  });
}

export function buildCertificatePrintHtml(cert: CertificateItem, holderName: string): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  return `<!doctype html>
<html lang="uz">
<head>
<meta charset="utf-8" />
<title>${esc(cert.title)} — ${esc(holderName)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 40px; background: #0f172a; color: #f8fafc; }
  .sheet { max-width: 780px; margin: 0 auto; border: 2px solid #38bdf8; border-radius: 24px; padding: 44px; background: #111827; }
  .kicker { font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #38bdf8; font-weight: 700; }
  h1 { font-size: 28px; margin: 12px 0 6px; }
  .holder { font-size: 20px; color: #e2e8f0; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin: 24px 0; }
  .box { padding: 14px; border-radius: 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); }
  .label { font-size: 11px; color: #94a3b8; }
  .val { font-size: 15px; font-weight: 600; margin-top: 4px; }
  .summary { font-size: 14px; line-height: 1.6; color: #cbd5e1; margin-top: 16px; }
</style>
</head>
<body>
  <div class="sheet">
    <div class="kicker">Rasmiy Sertifikat Tasdiqnomasi</div>
    <h1>${esc(cert.title)}</h1>
    <div class="holder">Egasi: <strong>${esc(holderName)}</strong></div>
    <div class="grid">
      <div class="box"><div class="label">Beruvchi tashkilot</div><div class="val">${esc(cert.issuer)}</div></div>
      <div class="box"><div class="label">Daraja / Ball</div><div class="val">${esc(cert.scoreOrLevel)}</div></div>
      <div class="box"><div class="label">Yil & Muddat</div><div class="val">${cert.year} · ${esc(cert.expiryDate || 'Muddatsiz')}</div></div>
      <div class="box"><div class="label">Credential ID</div><div class="val">${esc(cert.credentialId || 'Tasdiqlangan')}</div></div>
    </div>
    <p class="summary">${esc(cert.summary)}</p>
    ${cert.verifyUrl ? `<p class="summary">Verify URL: ${esc(cert.verifyUrl)}</p>` : ''}
  </div>
</body>
</html>`;
}

export function filterActivities(
  items: readonly ActivityItem[],
  category: 'all' | ActivityCategory,
): ActivityItem[] {
  const list = category === 'all' ? [...items] : items.filter((a) => a.category === category);
  return list.sort((a, b) => Number(b.isActive) - Number(a.isActive));
}

export function hasExperienceOverlap(
  activity: Pick<ActivityItem, 'title' | 'organization'>,
  experiences: readonly Pick<ExperienceItem, 'role' | 'organization'>[],
): boolean {
  const norm = (s: string) => s.trim().toLowerCase();
  const actTitle = norm(activity.title);
  const actOrg = norm(activity.organization);
  return experiences.some(
    (e) => norm(e.organization) === actOrg && norm(e.role) === actTitle,
  );
}

export function filterGalleryMedia(
  items: readonly GalleryMediaItem[],
  tab: GalleryFilterTab,
): GalleryMediaItem[] {
  if (tab === 'all') return [...items];
  if (tab === 'projects') {
    return items.filter((item) => item.category === 'projects' || item.category === 'workflow');
  }
  return items.filter((item) => item.category === tab);
}

export function getAdjacentGalleryMediaId(
  items: readonly GalleryMediaItem[],
  currentId: string,
  direction: 'next' | 'prev',
): string {
  if (!items.length) return currentId;
  const idx = items.findIndex((item) => item.id === currentId);
  if (idx === -1) return items[0].id;
  const delta = direction === 'next' ? 1 : -1;
  return items[(idx + delta + items.length) % items.length].id;
}

export function filterTestimonials(
  items: readonly TestimonialItem[],
  tab: TestimonialFilterTab,
): TestimonialItem[] {
  const visible = items.filter((item) => item.moderationStatus === 'approved');
  if (tab === 'all') return visible;
  if (tab === '5star') return visible.filter((item) => item.rating >= 5);
  if (tab === 'video') return visible.filter((item) => item.mediaType === 'video');
  return visible.filter((item) => item.category === tab);
}

export function computeTestimonialAggregateRating(
  items: readonly TestimonialItem[],
): { average: number; total: number; fiveStarPercent: number } {
  const approved = items.filter((item) => item.moderationStatus === 'approved');
  if (!approved.length) {
    return { average: 5.0, total: 0, fiveStarPercent: 100 };
  }
  const totalRating = approved.reduce((sum, item) => sum + item.rating, 0);
  const fiveStars = approved.filter((item) => item.rating >= 4.9).length;
  return {
    average: Number((totalRating / approved.length).toFixed(1)),
    total: approved.length,
    fiveStarPercent: Math.round((fiveStars / approved.length) * 100),
  };
}
