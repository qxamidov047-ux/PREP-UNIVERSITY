import { escapeHtml, normalizeSafeSiteUrl } from './memberWelcomeEngine.ts';
import {
  DEFAULT_SECTION_ID,
  SECTIONS,
  getSectionById,
  isValidSectionId,
  type SectionId,
} from './sections.ts';

export interface SeoConfig {
  siteName: string;
  defaultTitle: string;
  defaultDescription: string;
  keywords: string;
  googleVerificationCode: string;
  yandexVerificationCode: string;
  bingVerificationCode: string;
  indexNowKey: string;
  updatedAt?: string;
}

export const DEFAULT_SEO_CONFIG: SeoConfig = {
  siteName: 'Prepare to University 2027-2035',
  defaultTitle: 'Prepare to University 2027-2035 – Global Ta’lim, Universitetlar va Portal',
  defaultDescription:
    'Top 2000 universitetlar, grant kalkulyatori, 250 davlat ensiklopediyasi, IELTS, SAT, CEFR va AP tayyorgarlik hamda interaktiv shaxsiy web sayt.',
  keywords:
    'top 2000 universitetlar, grant kalkulyatori, davlatlar ensiklopediyasi, IELTS tayyorgarlik, SAT mashqlar, Prepare to University 2027-2035, O‘zbekiston ta’lim portali',
  googleVerificationCode: '',
  yandexVerificationCode: '',
  bingVerificationCode: '',
  indexNowKey: 'a1b2c3d4e5f60718293a4b5c6d7e8f90',
};

const ROUTE_SEO_OVERRIDES: Partial<
  Record<SectionId, { title: string; description: string }>
> = {
  universities: {
    title: 'Top 2000 Jahon Universitetlari & Grant Kalkulyatori | Prepare to University 2027-2035',
    description:
      'Dunyoning Top 2000 universitetlari, IELTS/SAT/AP kirish talablari, grant oylari va shaxsiy qabul foizi kalkulyatori.',
  },
  'flags-countries': {
    title: '250 Davlat Bayroqlari, Iqtisodiyoti va Tarixi | Prepare to University 2027-2035',
    description:
      'Butun dunyo 250 davlat bayroqlari, GDP, iqtisodiyot, madaniyat, tarix va xavfsizlik haqida suratli maqolalar ensiklopediyasi.',
  },
  ielts: {
    title: 'IELTS Ball Hisoblagich va Tayyorgarlik Moduli | Prepare to University 2027-2035',
    description:
      'Listening, Reading, Writing va Speaking ko‘rsatkichlari asosida IELTS Overall hisoblash va tayyorgarlik rejasi.',
  },
  sat: {
    title: 'Digital SAT Tayyorgarlik va Ball Kalkulyatori | Prepare to University 2027-2035',
    description:
      'Digital SAT Math va EBRW bo‘yicha natija hisoblash, mashqlar va universitet talablariga moslash.',
  },
  upgrade: {
    title: 'Upgrade — Plus, Pro va Ultra Kuchaytirish Rejalari | Prepare to University 2027-2035',
    description:
      'IELTS/SAT 5x XP tezlashtirish, Top 2000 universitetlar cheksiz saqlash, grant kalendari va VIP mentorlik rejalari.',
  },
  aloqa: {
    title: 'Bog‘lanish va Murojaat Yuborish | Prepare to University 2027-2035',
    description:
      'Loyiha, hamkorlik va savollar yuzasidan sayt egasining qabulxonasiga to‘g‘ridan-to‘g‘ri xabar yuboring.',
  },
  about: {
    title: 'Azizbek Karimov · Student Developer | Prepare to University 2027-2035',
    description: 'Azizbek Karimov · Student developer · IELTS 8.0 · SAT 1450',
  },
};

export function sanitizeVerificationToken(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  // Accept plain token OR pasted <meta ... content="TOKEN"> snippet safely
  const metaMatch = /content\s*=\s*["']([A-Za-z0-9._-]{4,140})["']/i.exec(trimmed);
  const candidate = metaMatch ? metaMatch[1] : trimmed;
  return /^[A-Za-z0-9._-]{4,140}$/.test(candidate) ? candidate : '';
}

export function buildSectionUrlPath(sectionId: SectionId): string {
  return sectionId === DEFAULT_SECTION_ID ? '/' : `/${sectionId}`;
}

export function resolveSectionFromLocation(pathname: string, hash: string): SectionId {
  const cleanPath = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (cleanPath && isValidSectionId(cleanPath)) {
    return cleanPath;
  }
  const cleanHash = hash.replace(/^#/, '').trim().toLowerCase();
  if (cleanHash && isValidSectionId(cleanHash)) {
    return cleanHash;
  }
  return DEFAULT_SECTION_ID;
}

export function getRouteSeoMeta(
  sectionId: SectionId,
  config: SeoConfig,
  originUrl: string,
): {
  title: string;
  description: string;
  canonicalUrl: string;
  path: string;
} {
  const safeBase = normalizeSafeSiteUrl(originUrl);
  const path = buildSectionUrlPath(sectionId);
  const canonicalUrl = safeBase ? `${safeBase}${path}` : path;

  if (sectionId === DEFAULT_SECTION_ID) {
    return {
      title: config.defaultTitle || DEFAULT_SEO_CONFIG.defaultTitle,
      description: config.defaultDescription || DEFAULT_SEO_CONFIG.defaultDescription,
      canonicalUrl,
      path,
    };
  }

  const override = ROUTE_SEO_OVERRIDES[sectionId];
  if (override) {
    return { ...override, canonicalUrl, path };
  }

  const sec = getSectionById(sectionId);
  return {
    title: `${sec.label} – ${config.siteName || DEFAULT_SEO_CONFIG.siteName}`,
    description: `${sec.description} ${config.siteName || DEFAULT_SEO_CONFIG.siteName} platformasida.`,
    canonicalUrl,
    path,
  };
}

export function getPublicIndexableRoutes(): Array<{
  id: SectionId;
  path: string;
  label: string;
  priority: string;
  changefreq: string;
}> {
  return SECTIONS.filter((s) => s.id !== 'admin-panel').map((s) => {
    let priority = '0.7';
    let changefreq = 'weekly';
    if (s.id === 'asosiy') {
      priority = '1.0';
      changefreq = 'daily';
    } else if (s.id === 'universities' || s.id === 'flags-countries') {
      priority = '0.9';
      changefreq = 'daily';
    } else if (
      s.id === 'ielts' ||
      s.id === 'sat' ||
      s.id === 'cefr' ||
      s.id === 'ap' ||
      s.id === 'upgrade' ||
      s.id === 'aloqa'
    ) {
      priority = '0.8';
    }
    return {
      id: s.id,
      path: buildSectionUrlPath(s.id),
      label: s.label,
      priority,
      changefreq,
    };
  });
}

export function buildRobotsTxt(baseUrl: string): string {
  const safeBase = normalizeSafeSiteUrl(baseUrl);
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin-panel',
    '',
    'User-agent: Yandex',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin-panel',
    'Clean-param: utm_source&utm_medium&utm_campaign&utm_content /',
  ];
  if (safeBase) {
    lines.push('', `Sitemap: ${safeBase}/sitemap.xml`);
  }
  return lines.join('\n') + '\n';
}

export function buildSitemapXml(baseUrl: string, lastmodIso?: string): string {
  const safeBase = normalizeSafeSiteUrl(baseUrl);
  if (!safeBase) return '';
  const dateOnly = (lastmodIso || new Date().toISOString()).slice(0, 10);
  const urls = getPublicIndexableRoutes()
    .map(
      (route) => `  <url>
    <loc>${escapeHtml(`${safeBase}${route.path}`)}</loc>
    <lastmod>${escapeHtml(dateOnly)}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function buildSchemaOrgJsonLd(
  sectionId: SectionId,
  config: SeoConfig,
  originUrl: string,
): string {
  const meta = getRouteSeoMeta(sectionId, config, originUrl);
  const safeOrigin = normalizeSafeSiteUrl(originUrl);
  const structured = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: config.siteName || DEFAULT_SEO_CONFIG.siteName,
        url: safeOrigin || '/',
        description: config.defaultDescription || DEFAULT_SEO_CONFIG.defaultDescription,
        inLanguage: ['uz', 'en', 'ru'],
        potentialAction: {
          '@type': 'SearchAction',
          target: `${safeOrigin || ''}/universities?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'WebApplication',
        name: meta.title,
        url: meta.canonicalUrl,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'All',
        description: meta.description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
    ],
  };

  return JSON.stringify(structured).replaceAll('<', '\\u003c');
}
