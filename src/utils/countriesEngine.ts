import rawCountries from '../data/worldCountries.json';
import type { Locale, LocalizedText } from './i18n';

export type WorldContinentId =
  | 'asia'
  | 'europe'
  | 'africa'
  | 'north-america'
  | 'south-america'
  | 'oceania'
  | 'antarctica';

export interface WorldCountryRecord {
  cc: string;
  c3: string;
  n: string;
  nu: string;
  nr: string;
  on: string;
  cp: string;
  rg: WorldContinentId;
  sr: string;
  cu: string;
  cs: string;
  lg: readonly string[];
  ar: number;
  ll: readonly number[];
  ph: string;
  td: string;
  bd: readonly string[];
  un: boolean;
  ind: boolean;
  em: string;
  /** Nominal GDP in Billions USD (World Bank) */
  g?: number;
  /** GDP PPP in Billions USD */
  gp?: number;
  /** GDP per Capita USD */
  pc?: number;
  /** Annual GDP growth % */
  gr?: number;
  /** Population */
  p?: number;
  /** Military expenditure % of GDP */
  mp?: number;
  /** Latest World Bank data year */
  yr?: string;
}

export const WORLD_COUNTRIES: readonly WorldCountryRecord[] =
  rawCountries as unknown as WorldCountryRecord[];

export const WORLD_CONTINENT_OPTIONS: readonly {
  id: 'all' | WorldContinentId;
  label: LocalizedText;
}[] = [
  { id: 'all', label: { uz: 'Barchasi', en: 'All', ru: 'Все' } },
  { id: 'asia', label: { uz: 'Osiyo', en: 'Asia', ru: 'Азия' } },
  { id: 'europe', label: { uz: 'Yevropa', en: 'Europe', ru: 'Европа' } },
  { id: 'africa', label: { uz: 'Afrika', en: 'Africa', ru: 'Африка' } },
  {
    id: 'north-america',
    label: { uz: 'Shim. Amerika', en: 'North America', ru: 'Сев. Америка' },
  },
  {
    id: 'south-america',
    label: { uz: 'Jan. Amerika', en: 'South America', ru: 'Юж. Америка' },
  },
  { id: 'oceania', label: { uz: 'Okeaniya', en: 'Oceania', ru: 'Океания' } },
  { id: 'antarctica', label: { uz: 'Antarktida', en: 'Antarctica', ru: 'Антарктида' } },
];

export type CountryStatusFilter = 'all' | 'sovereign' | 'territory';
export type CountrySortMode = 'name' | 'gdp-desc' | 'pop-desc' | 'area-desc' | 'code';
export type CountryAspectId = 'economy' | 'culture' | 'history' | 'security';

export interface CountryGlobalStats {
  gdpRank: number | null;
  popRank: number | null;
  defenseBudgetUsdB: number | null;
  defenseRank: number | null;
  securityBlocs: readonly string[];
  militaryTier: LocalizedText;
}

export interface CountryArticleContent {
  aspect: CountryAspectId;
  title: string;
  lead: string;
  paragraphs: readonly string[];
  highlights: readonly { label: string; value: string }[];
}

export interface AspectMediaBundle {
  photos: string[];
  videos: { title: string; url: string; thumbUrl?: string; pageUrl: string }[];
  customYoutubeId?: string;
  collectedAt?: string;
}

export type CountryEncyclopediaCache = {
  wikiExtract?: string;
  aspects: Partial<Record<CountryAspectId, AspectMediaBundle>>;
};

// Precomputed global ranks for instant lookup
const GDP_RANK_MAP = new Map<string, number>();
const POP_RANK_MAP = new Map<string, number>();
const DEF_RANK_MAP = new Map<string, number>();

(() => {
  const byGdp = WORLD_COUNTRIES.filter((c) => typeof c.g === 'number' && c.g > 0).sort(
    (a, b) => (b.g || 0) - (a.g || 0),
  );
  byGdp.forEach((c, i) => GDP_RANK_MAP.set(c.cc, i + 1));

  const byPop = WORLD_COUNTRIES.filter((c) => typeof c.p === 'number' && c.p > 0).sort(
    (a, b) => (b.p || 0) - (a.p || 0),
  );
  byPop.forEach((c, i) => POP_RANK_MAP.set(c.cc, i + 1));

  const byDef = WORLD_COUNTRIES.filter(
    (c) => typeof c.g === 'number' && typeof c.mp === 'number' && c.g > 0 && c.mp > 0,
  ).sort((a, b) => ((b.g || 0) * (b.mp || 0)) - ((a.g || 0) * (a.mp || 0)));
  byDef.forEach((c, i) => DEF_RANK_MAP.set(c.cc, i + 1));
})();

const NATO_CODES = new Set([
  'US', 'GB', 'FR', 'DE', 'IT', 'CA', 'ES', 'PL', 'NL', 'BE', 'TR', 'GR', 'NO',
  'DK', 'PT', 'CZ', 'HU', 'RO', 'BG', 'SK', 'SI', 'HR', 'AL', 'LT', 'LV', 'EE',
  'LU', 'IS', 'ME', 'MK', 'FI', 'SE',
]);
const CSTO_SCO_CODES = new Set(['UZ', 'KZ', 'KG', 'TJ', 'RU', 'BY', 'AM', 'CN', 'IN', 'PK', 'IR']);
const ASEAN_CODES = new Set(['SG', 'ID', 'MY', 'TH', 'VN', 'PH', 'BN', 'KH', 'LA', 'MM']);
const NEUTRAL_CODES = new Set(['CH', 'AT', 'IE', 'CR', 'IS', 'MC', 'VA', 'AD', 'LI', 'SM']);

export function getCountryFlagSvgUrl(cca2: string): string {
  return `https://flagcdn.com/${cca2.toLowerCase()}.svg`;
}

export function getCountryLocalizedName(
  country: WorldCountryRecord,
  locale: Locale,
): string {
  if (locale === 'uz') return country.nu || country.n;
  if (locale === 'ru') return country.nr || country.n;
  return country.n;
}

export function formatGdpBillions(gdpB: number | undefined, locale: Locale): string {
  if (typeof gdpB !== 'number' || gdpB <= 0) return '—';
  if (gdpB >= 1000) {
    const tVal = (gdpB / 1000).toFixed(2);
    return locale === 'uz' ? `$${tVal} trln` : locale === 'ru' ? `$${tVal} трлн` : `$${tVal}T`;
  }
  if (gdpB >= 1) {
    const bVal = gdpB.toFixed(1);
    return locale === 'uz' ? `$${bVal} mlrd` : locale === 'ru' ? `$${bVal} млрд` : `$${bVal}B`;
  }
  const mVal = Math.round(gdpB * 1000);
  return locale === 'uz' ? `$${mVal} mln` : locale === 'ru' ? `$${mVal} млн` : `$${mVal}M`;
}

export function formatPopulation(pop: number | undefined, locale: Locale): string {
  if (typeof pop !== 'number' || pop <= 0) return '—';
  if (pop >= 1_000_000) {
    const m = (pop / 1_000_000).toFixed(2);
    return locale === 'uz' ? `${m} mln` : locale === 'ru' ? `${m} млн` : `${m}M`;
  }
  if (pop >= 1_000) {
    const k = (pop / 1_000).toFixed(1);
    return locale === 'uz' ? `${k} ming` : locale === 'ru' ? `${k} тыс.` : `${k}K`;
  }
  return pop.toLocaleString();
}

export function getCountryGlobalStats(country: WorldCountryRecord): CountryGlobalStats {
  const gdpRank = GDP_RANK_MAP.get(country.cc) ?? null;
  const popRank = POP_RANK_MAP.get(country.cc) ?? null;
  const defenseRank = DEF_RANK_MAP.get(country.cc) ?? null;
  const defenseBudgetUsdB =
    typeof country.g === 'number' && typeof country.mp === 'number'
      ? Number(((country.g * country.mp) / 100).toFixed(2))
      : null;

  const securityBlocs: string[] = [];
  if (country.un) securityBlocs.push('UN');
  if (NATO_CODES.has(country.cc)) securityBlocs.push('NATO');
  if (CSTO_SCO_CODES.has(country.cc)) securityBlocs.push('SCO / Regional');
  if (ASEAN_CODES.has(country.cc)) securityBlocs.push('ASEAN');
  if (country.rg === 'africa' && country.ind) securityBlocs.push('African Union');
  if (NEUTRAL_CODES.has(country.cc)) securityBlocs.push('Neutrality');
  if (securityBlocs.length === 0) securityBlocs.push(country.ind ? 'National Sovereignty' : 'Autonomous / Administered');

  let militaryTier: LocalizedText = {
    uz: 'Hududiy mudofaa va tinchlikparvar tizim',
    en: 'Territorial Defense & Civil Security',
    ru: 'Территориальная оборона',
  };
  if (defenseRank && defenseRank <= 5) {
    militaryTier = {
      uz: 'Global Superpower (Top 5 Qurolli Kuchlar)',
      en: 'Global Superpower Tier (Top 5)',
      ru: 'Глобальная сверхдержава (Топ 5)',
    };
  } else if (defenseRank && defenseRank <= 20) {
    militaryTier = {
      uz: 'Yuqori strategik harbiy qudrat (Top 20)',
      en: 'Major Strategic Military Power (Top 20)',
      ru: 'Крупная военная держава (Топ 20)',
    };
  } else if (defenseRank && defenseRank <= 65) {
    militaryTier = {
      uz: 'Kuchli mintaqaviy mudofaa salohiyati (Top 65)',
      en: 'Strong Regional Defense Capability (Top 65)',
      ru: 'Сильный региональный потенциал (Топ 65)',
    };
  } else if (!country.ind || (country.mp !== undefined && country.mp === 0)) {
    militaryTier = {
      uz: 'Neytral / Xalqaro himoya shartnomasi',
      en: 'Neutral / Defense Pact Protected',
      ru: 'Нейтралитет / Договор о защите',
    };
  }

  return {
    gdpRank,
    popRank,
    defenseBudgetUsdB,
    defenseRank,
    securityBlocs,
    militaryTier,
  };
}

export function getCountryArticle(
  country: WorldCountryRecord,
  aspect: CountryAspectId,
  locale: Locale,
): CountryArticleContent {
  const name = getCountryLocalizedName(country, locale);
  const stats = getCountryGlobalStats(country);
  const gdpText = formatGdpBillions(country.g, locale);
  const pppText = formatGdpBillions(country.gp, locale);
  const popText = formatPopulation(country.p, locale);
  const pcText = typeof country.pc === 'number' ? `$${country.pc.toLocaleString()}` : '—';
  const grText = typeof country.gr === 'number' ? `${country.gr > 0 ? '+' : ''}${country.gr}%` : '—';
  const defText = stats.defenseBudgetUsdB ? formatGdpBillions(stats.defenseBudgetUsdB, locale) : '—';
  const mpText = typeof country.mp === 'number' ? `${country.mp}%` : '—';
  const langsText = country.lg.length ? country.lg.join(', ') : name;
  const contName =
    WORLD_CONTINENT_OPTIONS.find((x) => x.id === country.rg)?.label[locale] || country.sr;

  if (aspect === 'economy') {
    const tierUz =
      (country.pc || 0) >= 25000
        ? "yuqori daromadli innovatsion va xizmatlar iqtisodiyoti"
        : (country.pc || 0) >= 6000
          ? "jadal sanoatlashayotgan va eksportga yo‘naltirilgan o‘rta daromadli iqtisodiyot"
          : "rivojlanayotgan, qishloq xo‘jaligi va xomashyo sektorlari muhim o‘rin tutuvchi iqtisodiyot";

    const highlights = [
      { label: locale === 'uz' ? 'Nominal YaIM (GDP)' : 'Nominal GDP', value: gdpText },
      { label: locale === 'uz' ? 'Xarid qobiliyati (PPP)' : 'GDP (PPP)', value: pppText },
      { label: locale === 'uz' ? 'Aholi jon boshiga' : 'GDP per Capita', value: pcText },
      { label: locale === 'uz' ? 'Yillik o‘sish' : 'Annual Growth', value: grText },
    ];

    if (locale === 'uz') {
      return {
        aspect,
        title: `${name} iqtisodiyoti, YaIM (GDP) va global bozordagi o‘rni`,
        lead: `${name} (${country.sr}) ${stats.gdpRank ? `dunyodagi #${stats.gdpRank}-yirik iqtisodiyot sifatida` : "o‘z mintaqaviy bozorida"} ${gdpText} nominal YaIM va ${pppText} xarid qobiliyati pariteti (PPP) hajmiga ega.`,
        paragraphs: [
          `Makroiqtisodiy tuzilmasiga ko‘ra ${name} ${tierUz} hisoblanadi. So‘nggi Jahon banki hisob-kitoblariga (${country.yr || '2025'}) ko‘ra, mamlakatda aholi jon boshiga to‘g‘ri keladigan YaIM ${pcText} ni tashkil etib, yillik real o‘sish sur’ati ${grText} darajasida qayd etilgan.`,
          `Mamlakatning moliyaviy tizimi ${country.cu || country.c3} milliy valyutasi asosida yuritiladi va ${country.cp || name} poytaxt markazi biznes hamda investitsiya loyihalarining asosiy tuguni bo‘lib xizmat qiladi. Umumiy aholisi ${popText} (${stats.popRank ? `dunyoda #${stats.popRank}` : 'mintaqaviy'}) bo‘lgan ${name} ichki iste’mol bozori va mehnat resurslari bilan ajralib turadi.`,
          `${country.sr} mintaqasida joylashgan ${name} uchun tashqi savdo, logistika yo‘laklari va raqamli texnologiyalar eksporti strategik drayverlar sanaladi. Energetika, ishlab chiqarish va turizm tarmoqlariga xorijiy investitsiyalarni jalb etish mamlakatning YaIM ko‘rsatkichlarini barqaror oshirmoqda.`,
        ],
        highlights,
      };
    }

    if (locale === 'ru') {
      return {
        aspect,
        title: `Экономика и ВВП (GDP) страны ${name}`,
        lead: `${name} обладает номинальным ВВП в ${gdpText}${stats.gdpRank ? ` (#${stats.gdpRank} в мире)` : ''} и ВВП по ППС в ${pppText}.`,
        paragraphs: [
          `По последним данным Всемирного банка (${country.yr || '2025'}), ВВП на душу населения составляет ${pcText}, а темпы экономического роста оцениваются в ${grText}.`,
          `Финансовая система опирается на валюту ${country.cu || country.c3}, а деловой центр сосредоточен в городе ${country.cp || name}. Население составляет ${popText}.`,
          `Развитие внешней торговли в регионе ${country.sr}, модернизация инфраструктуры и инвестиции в промышленность и сферу услуг формируют ключевые точки роста экономики.`,
        ],
        highlights,
      };
    }

    return {
      aspect,
      title: `Economy, Nominal GDP & Macroeconomic Profile of ${name}`,
      lead: `${name} stands as ${stats.gdpRank ? `the #${stats.gdpRank} largest economy globally` : `a notable economy in ${country.sr}`}, with a Nominal GDP of ${gdpText} and GDP (PPP) of ${pppText}.`,
      paragraphs: [
        `According to recent World Bank indicators (${country.yr || '2025'}), GDP per capita in ${name} reaches ${pcText}, supported by an annual real growth rate of ${grText} across its ${popText} population.`,
        `Commerce is anchored by its national currency (${country.cu || country.c3}) and financial hub in ${country.cp || name}. Key productivity drivers combine industrial exports, services, logistics, and digital modernization.`,
        `Geographically integrated within ${contName} (${country.sr}), ${name} balances domestic consumer demand with international trade partnerships and strategic infrastructure development.`,
      ],
      highlights,
    };
  }

  if (aspect === 'culture') {
    const highlights = [
      { label: locale === 'uz' ? 'Rasmiy / asosiy tillar' : 'Languages', value: langsText },
      { label: locale === 'uz' ? 'Madaniy markaz' : 'Cultural Capital', value: country.cp || name },
      { label: locale === 'uz' ? 'Qit’a / Hudud' : 'Region', value: `${contName} · ${country.sr}` },
      { label: locale === 'uz' ? 'Aholisi' : 'Population', value: popText },
    ];

    if (locale === 'uz') {
      return {
        aspect,
        title: `${name} madaniyati, san’ati va milliy merosi`,
        lead: `${name} madaniyati ${country.sr} sivilizatsiyasining ko‘p asrlik an’analari, ${langsText} til merosi va zamonaviy ijodiy muhitining uyg‘unligidir.`,
        paragraphs: [
          `Mamlakatning madaniy qiyofasida poytaxt ${country.cp || name} hamda tarixiy shaharlardagi me’moriy obidalar, muzeylar va xalq amaliy san’ati markaziy o‘rin tutadi. Milliy bayramlar, musiqa janrlari va adabiy maktablar avloddan avlodga o‘tib kelayotgan o‘ziga xos qadriyatlarni saqlab qolgan.`,
          `Oshxona madaniyati va mehmondo‘stlik an’analari ${name} jamiyatining kundalik hayotida muhim ahamiyatga ega. Mahalliy ziravorlar, hunarmandchilik va oilaviy marosimlar dunyo sayyohlari uchun ham katta qiziqish uyg‘otadi.`,
          `Bugungi kunda ${name}da zamonaviy kino, sport, universitetlararo almashinuv va raqamli san’at jadal rivojlanib, mamlakatning xalqaro madaniy diplomatiyasini mustahkamlamoqda.`,
        ],
        highlights,
      };
    }

    if (locale === 'ru') {
      return {
        aspect,
        title: `Культура, традиции и наследие — ${name}`,
        lead: `Культурный облик страны ${name} объединяет традиции региона ${country.sr}, языковое наследие (${langsText}) и современное искусство.`,
        paragraphs: [
          `Историческая архитектура, музеи и фестивали города ${country.cp || name} отражают богатую духовную и художественную преемственность народа.`,
          `Национальная кухня, ремёсла и музыкальные традиции занимают центральное место в повседневной жизни и привлекают путешественников со всего мира.`,
          `Современная культурная сцена активно развивается через образование, кинематограф, спорт и международный культурный обмен.`,
        ],
        highlights,
      };
    }

    return {
      aspect,
      title: `Culture, Heritage & Arts of ${name}`,
      lead: `The culture of ${name} blends centuries-old heritage from ${country.sr}, linguistic traditions (${langsText}), and vibrant contemporary creativity.`,
      paragraphs: [
        `Centered around ${country.cp || name} and historic provinces, the nation’s architecture, museums, literature, and performing arts preserve a distinct cultural identity across generations.`,
        `Traditional cuisine, craftsmanship, and seasonal festivals play a central role in community life, celebrating local ingredients, music, and renowned hospitality.`,
        `In the modern era, ${name} projects soft power globally through international tourism, sports, higher education, cinema, and digital media.`,
      ],
      highlights,
    };
  }

  if (aspect === 'history') {
    const highlights = [
      { label: locale === 'uz' ? 'Davlat maqomi' : 'Status', value: country.un ? 'UN Sovereign State' : 'Autonomous / Territory' },
      { label: locale === 'uz' ? 'Chegaradosh qo‘shnilar' : 'Land Borders', value: `${country.bd.length}` },
      { label: locale === 'uz' ? 'Maydoni' : 'Total Area', value: `${country.ar.toLocaleString()} km²` },
      { label: locale === 'uz' ? 'Rasmiy nomi' : 'Official Name', value: country.on },
    ];

    if (locale === 'uz') {
      return {
        aspect,
        title: `${name} tarixi: qadimiy davrlardan zamonaviy davlatchilikka qadar`,
        lead: `${name} (${country.on}) tarixi ${contName} mintaqasidagi savdo yo‘llari, sivilizatsiyalar almashinuvi va milliy mustaqillik kurashlari bilan chambarchas bog‘liq.`,
        paragraphs: [
          `Qadimiy va o‘rta asrlarda ${country.sr} hududi muhim geografik chorraha vazifasini bajargan. ${country.ar.toLocaleString()} km² maydonda shakllangan ilk shahar-davlatlar, ilm-fan markazlari va sulolalar mintaqaviy tamaddun rivojiga sezilarli hissa qo‘shgan.`,
          `Keyingi asrlardagi siyosiy o‘zgarishlar, imperiyalar ta’siri va ma’rifatparvarlik harakatlari zamonaviy milliy o‘zlik hamda huquqiy institutlarning shakllanishiga zamin yaratdi. ${country.bd.length > 0 ? `${country.bd.length} ta qo‘shni davlat bilan` : 'Dengiz va qo‘shni hududlar bilan'} olib borilgan diplomatik aloqalar davlatchilik poydevorini mustahkamladi.`,
          `Zamonaviy davrda ${name} ${country.un ? 'BMTning to‘laqonli a’zosi sifatida' : 'o‘z hududiy maqomi doirasida'} konstitutsiyaviy islohotlar, ta’lim va iqtisodiy modernizatsiya bosqichini boshdan kechirmoqda.`,
        ],
        highlights,
      };
    }

    if (locale === 'ru') {
      return {
        aspect,
        title: `История государства ${name}`,
        lead: `Исторический путь ${name} (${country.on}) тесно связан с цивилизациями и торговыми маршрутами региона ${country.sr}.`,
        paragraphs: [
          `С древнейших времён территория площадью ${country.ar.toLocaleString()} км² играла важную роль перекрёстка культур, ремёсел и политических союзов.`,
          `В новое и новейшее время страна прошла через становление национальных институтов, реформы государственности и укрепление суверенитета.`,
          `Сегодня ${name} ${country.un ? 'как государство-член ООН' : ''} продолжает развивать современную дипломатию, науку и общественные институты.`,
        ],
        highlights,
      };
    }

    return {
      aspect,
      title: `Historical Evolution & Statehood of ${name}`,
      lead: `The history of ${name} (${country.on}) spans ancient civilizations, pivotal crossroads across ${country.sr}, and modern constitutional statehood.`,
      paragraphs: [
        `Across ${country.ar.toLocaleString()} km², early settlements and classical polities helped shape regional trade, scholarship, and governance traditions over centuries.`,
        `Transformations through the early modern and industrial eras catalyzed national identity, legal modernization, and diplomatic alignment with ${country.bd.length ? `${country.bd.length} bordering neighbors` : 'maritime neighbors'}.`,
        `In the contemporary era, ${name} operates ${country.un ? 'as a sovereign United Nations member state' : 'with distinct territorial governance'}, advancing education, diplomacy, and global cooperation.`,
      ],
      highlights,
    };
  }

  // security
  const highlights = [
    { label: locale === 'uz' ? 'Harbiy byudjet (taxm.)' : 'Est. Defense Budget', value: defText },
    { label: locale === 'uz' ? 'YaIMdagi ulushi' : 'Military % of GDP', value: mpText },
    { label: locale === 'uz' ? 'Global harbiy o‘rni' : 'Global Defense Rank', value: stats.defenseRank ? `#${stats.defenseRank}` : '—' },
    { label: locale === 'uz' ? 'Xavfsizlik bloklari' : 'Security Blocs', value: stats.securityBlocs.join(' · ') },
  ];

  if (locale === 'uz') {
    return {
      aspect,
      title: `${name} xavfsizligi va qurolli kuchlardagi o‘rni`,
      lead: `${name} mudofaa salohiyati bo‘yicha "${stats.militaryTier.uz}" toifasiga kiradi; mudofaa xarajatlari YaIMning ${mpText} qismini (taxminan ${defText}) tashkil etadi.`,
      paragraphs: [
        `Qurolli kuchlar tuzilmasi quruqlikdagi qo‘shinlar, havo mudofaasi va ${country.bd.length > 0 ? `${country.bd.length} ta quruqlik chegarasini qo‘riqlovchi` : 'dengiz hamda qirg‘oq xavfsizligini ta’minlovchi'} chegara-maxsus bo‘linmalaridan iborat. ${stats.defenseRank ? `Global mudofaa xarajatlari reytingida #${stats.defenseRank}-o‘rinda turadi.` : ''}`,
        `Geosiyosiy xavfsizlik arxitekturasida ${name} ${stats.securityBlocs.join(', ')} kabi xalqaro tuzilmalar va ikki tomonlama mudofaa kelishuvlari doirasida hamkorlik qiladi. Terrorizmga qarshi kurash, favqulodda vaziyatlar va tinchlikparvar missiyalardagi ishtiroki barqarorlikni ta’minlaydi.`,
        `Zamonaviy bosqichda kiberxavfsizlik, uchuvchisiz tizimlar va professional harbiy kadrlarni tayyorlash ${name} milliy xavfsizlik doktrinasining ustuvor yo‘nalishlariga aylangan.`,
      ],
      highlights,
    };
  }

  if (locale === 'ru') {
    return {
      aspect,
      title: `Безопасность и вооружённые силы — ${name}`,
      lead: `${name} относится к категории «${stats.militaryTier.ru}»; оборонные расходы составляют ${mpText} ВВП (около ${defText}).`,
      paragraphs: [
        `Вооружённые силы включают сухопутные войска, силы ПВО и пограничные подразделения${country.bd.length ? ` для защиты ${country.bd.length} сухопутных границ` : ''}. ${stats.defenseRank ? `В мировом рейтинге оборонных бюджетов занимает #${stats.defenseRank} место.` : ''}`,
        `В сфере международной безопасности страна взаимодействует в рамках ${stats.securityBlocs.join(', ')}, участвуя в миротворческих и антитеррористических инициативах.`,
        `Приоритетами доктрины национальной безопасности выступают киберзащита, модернизация техники и подготовка профессиональных кадров.`,
      ],
      highlights,
    };
  }

  return {
    aspect,
    title: `National Security & Armed Forces Standing of ${name}`,
    lead: `${name} is classified under "${stats.militaryTier.en}", allocating approximately ${mpText} of GDP (${defText}) to national defense${stats.defenseRank ? ` (#${stats.defenseRank} globally by defense spending)` : ''}.`,
    paragraphs: [
      `Its defense posture integrates ground forces, air defense, and specialized border or maritime units tasked with safeguarding territorial integrity across ${country.bd.length ? `${country.bd.length} land borders` : 'maritime zones'}.`,
      `Strategically, ${name} engages within ${stats.securityBlocs.join(', ')} frameworks, contributing to regional stability, counter-terrorism readiness, and diplomatic conflict prevention.`,
      `Recent defense modernization prioritizes cyber resilience, reconnaissance technology, and joint humanitarian disaster-response capabilities.`,
    ],
    highlights,
  };
}

export function filterWorldCountries(params: {
  continent: 'all' | WorldContinentId;
  status: CountryStatusFilter;
  query: string;
  locale: Locale;
  sortBy?: CountrySortMode;
}): WorldCountryRecord[] {
  const q = params.query.trim().toLowerCase();

  const filtered = WORLD_COUNTRIES.filter((c) => {
    if (params.continent !== 'all' && c.rg !== params.continent) return false;
    if (params.status === 'sovereign' && !c.ind) return false;
    if (params.status === 'territory' && c.ind) return false;
    if (!q) return true;
    return (
      c.n.toLowerCase().includes(q) ||
      c.nu.toLowerCase().includes(q) ||
      c.nr.toLowerCase().includes(q) ||
      c.on.toLowerCase().includes(q) ||
      c.cp.toLowerCase().includes(q) ||
      c.cc.toLowerCase() === q ||
      c.c3.toLowerCase() === q ||
      c.cu.toLowerCase().includes(q) ||
      c.sr.toLowerCase().includes(q) ||
      (c.ph && c.ph.toLowerCase().includes(q))
    );
  });

  if (params.sortBy === 'gdp-desc') {
    return [...filtered].sort((a, b) => (b.g || 0) - (a.g || 0) || a.n.localeCompare(b.n));
  }
  if (params.sortBy === 'pop-desc') {
    return [...filtered].sort((a, b) => (b.p || 0) - (a.p || 0) || a.n.localeCompare(b.n));
  }
  if (params.sortBy === 'area-desc') {
    return [...filtered].sort((a, b) => b.ar - a.ar || a.n.localeCompare(b.n));
  }
  if (params.sortBy === 'code') {
    return [...filtered].sort((a, b) => a.cc.localeCompare(b.cc));
  }
  return [...filtered].sort((a, b) =>
    getCountryLocalizedName(a, params.locale).localeCompare(
      getCountryLocalizedName(b, params.locale),
    ),
  );
}

export function getContinentCounts(
  status: CountryStatusFilter,
): Record<'all' | WorldContinentId, number> {
  const counts: Record<'all' | WorldContinentId, number> = {
    all: 0,
    asia: 0,
    europe: 0,
    africa: 0,
    'north-america': 0,
    'south-america': 0,
    oceania: 0,
    antarctica: 0,
  };

  for (const c of WORLD_COUNTRIES) {
    if (status === 'sovereign' && !c.ind) continue;
    if (status === 'territory' && c.ind) continue;
    counts.all += 1;
    counts[c.rg] += 1;
  }
  return counts;
}

export function findCountryByCca3(cca3: string): WorldCountryRecord | undefined {
  return WORLD_COUNTRIES.find((c) => c.c3 === cca3);
}

const ASPECT_PHOTO_QUERIES: Record<CountryAspectId, string> = {
  economy: '(economy OR skyline OR financial OR bank OR industry OR port OR trade)',
  culture: '(culture OR festival OR traditional OR cuisine OR folk OR dance OR museum)',
  history: '(historic OR monument OR ancient OR palace OR fortress OR heritage OR ruins)',
  security: '(military OR army OR soldier OR parade OR defense OR aviation OR navy)',
};

const ASPECT_VIDEO_QUERIES: Record<CountryAspectId, string> = {
  economy: '(city OR skyline OR market OR railway OR port OR industry)',
  culture: '(festival OR music OR dance OR traditional OR culture)',
  history: '(historic OR monument OR palace OR museum OR heritage)',
  security: '(military OR army OR parade OR airforce OR navy)',
};

const ASPECT_FALLBACK_OFFSETS: Record<CountryAspectId, number> = {
  economy: 0,
  culture: 5,
  history: 10,
  security: 15,
};

interface CommonsPage {
  title?: string;
  imageinfo?: Array<{
    url?: string;
    thumburl?: string;
    mime?: string;
  }>;
}

function filterValidCommonsBitmaps(pages: CommonsPage[]): string[] {
  const urls: string[] = [];
  for (const page of pages) {
    const title = (page.title || '').toLowerCase();
    const info = page.imageinfo?.[0];
    if (!info) continue;
    if (
      /(svg|map|locator|coat|arms|seal|diagram|chart|graph|flag_of|signature|\.pdf|\.djvu)/i.test(
        title,
      )
    ) {
      continue;
    }
    const candidate = info.thumburl || info.url;
    if (candidate && !/\.svg/i.test(candidate) && !urls.includes(candidate)) {
      urls.push(candidate);
    }
    if (urls.length >= 5) break;
  }
  return urls;
}

export async function fetchAspectMediaFromCommons(
  country: WorldCountryRecord,
  aspect: CountryAspectId,
): Promise<AspectMediaBundle> {
  const queryPrimary = `"${country.n}" ${ASPECT_PHOTO_QUERIES[aspect]} filetype:bitmap`;
  const querySecondary = country.cp
    ? `"${country.cp}" ${ASPECT_PHOTO_QUERIES[aspect]} filetype:bitmap`
    : `"${country.n}" landmark filetype:bitmap`;
  const queryFallback = `"${country.n}" ${country.cp ? `"${country.cp}"` : country.sr} filetype:bitmap`;

  const videoQueryPrimary = `"${country.n}" ${ASPECT_VIDEO_QUERIES[aspect]} filetype:video`;
  const videoQueryFallback = `"${country.n}" filetype:video`;

  const fetchPhotos = async (q: string, offset = 0): Promise<string[]> => {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=12&gsroffset=${offset}&prop=imageinfo&iiprop=url|mime|thumburl&iiurlwidth=640&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const json = await res.json();
    const pages = Object.values((json?.query?.pages || {}) as Record<string, CommonsPage>);
    return filterValidCommonsBitmaps(pages);
  };

  const fetchVideos = async (q: string, offset = 0): Promise<AspectMediaBundle['videos']> => {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=6&gsroffset=${offset}&prop=imageinfo&iiprop=url|mime|thumburl&iiurlwidth=640&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const json = await res.json();
    const pages = Object.values((json?.query?.pages || {}) as Record<string, CommonsPage>);
    return pages
      .map((p) => {
        const info = p.imageinfo?.[0];
        if (!info?.url) return null;
        return {
          title: (p.title || 'Documentary Clip').replace(/^File:/, ''),
          url: info.url,
          thumbUrl: info.thumburl,
          pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent((p.title || '').replace(/\s+/g, '_'))}`,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .slice(0, 3);
  };

  const [initialPhotos, initialVideos] = await Promise.all([
    fetchPhotos(queryPrimary, 0).catch((): string[] => []),
    fetchVideos(videoQueryPrimary, 0).catch((): AspectMediaBundle['videos'] => []),
  ]);

  const photos: string[] = [...initialPhotos];
  let videos: AspectMediaBundle['videos'] = initialVideos;

  if (photos.length < 5) {
    const sec: string[] = await fetchPhotos(querySecondary, 0).catch((): string[] => []);
    for (const u of sec) {
      if (!photos.includes(u)) photos.push(u);
      if (photos.length >= 5) break;
    }
  }

  if (photos.length < 5) {
    const extra: string[] = await fetchPhotos(
      queryFallback,
      ASPECT_FALLBACK_OFFSETS[aspect],
    ).catch((): string[] => []);
    for (const u of extra) {
      if (!photos.includes(u)) photos.push(u);
      if (photos.length >= 5) break;
    }
  }

  if (videos.length === 0) {
    videos = await fetchVideos(videoQueryFallback, ASPECT_FALLBACK_OFFSETS[aspect] % 3).catch(
      (): AspectMediaBundle['videos'] => [],
    );
  }

  return {
    photos: photos.slice(0, 5),
    videos,
    collectedAt: new Date().toISOString(),
  };
}

export async function fetchCountryWikiExtract(country: WorldCountryRecord): Promise<string> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(country.n.replace(/\s+/g, '_'))}`,
    );
    if (!res.ok) return '';
    const json = await res.json();
    return typeof json?.extract === 'string' ? json.extract : '';
  } catch {
    return '';
  }
}
