import rawUniversities from '../data/universities2000.json';
import type { Locale, LocalizedText } from './i18n';

export type ContinentId =
  | 'north-america'
  | 'europe'
  | 'asia'
  | 'oceania'
  | 'south-america'
  | 'africa';

export interface TopUniversityRecord {
  /** Global rank 1..2000 */
  r: number;
  /** Stable identifier (preserves 'uni-oxford', 'uni-mit', etc.) */
  id: string;
  /** Display name */
  n: string;
  /** ISO-3166 alpha-2 country code */
  cc: string;
  /** English country name */
  c: string;
  /** City */
  ct: string;
  /** Continent key */
  rg: ContinentId;
  /** Official website URL */
  u: string;
  /** English Wikipedia page slug */
  w: string;
  /** Research impact h-index */
  h: number;
  /** Preloaded campus photo URL */
  img?: string;
  /** Verified YouTube campus tour video ID */
  yt?: string;
}

export const TOP_2000_UNIVERSITIES: readonly TopUniversityRecord[] =
  rawUniversities as TopUniversityRecord[];

export const CONTINENT_OPTIONS: readonly {
  id: 'all' | ContinentId;
  label: LocalizedText;
}[] = [
  { id: 'all', label: { uz: 'Barchasi', en: 'All', ru: 'Все' } },
  {
    id: 'north-america',
    label: { uz: 'Shim. Amerika', en: 'North America', ru: 'Сев. Америка' },
  },
  { id: 'europe', label: { uz: 'Yevropa', en: 'Europe', ru: 'Европа' } },
  { id: 'asia', label: { uz: 'Osiyo', en: 'Asia', ru: 'Азия' } },
  { id: 'oceania', label: { uz: 'Okeaniya', en: 'Oceania', ru: 'Океания' } },
  {
    id: 'south-america',
    label: { uz: 'Jan. Amerika', en: 'South America', ru: 'Юж. Америка' },
  },
  { id: 'africa', label: { uz: 'Afrika', en: 'Africa', ru: 'Африка' } },
];

export type RankBand = 'all' | 'top10' | 'top50' | 'top200' | 'top500' | 'top1000';

export const RANK_BAND_OPTIONS: readonly {
  id: RankBand;
  maxRank: number;
  label: LocalizedText;
}[] = [
  { id: 'all', maxRank: 2000, label: { uz: 'Top 2000', en: 'Top 2000', ru: 'Топ 2000' } },
  { id: 'top10', maxRank: 10, label: { uz: 'Top 10', en: 'Top 10', ru: 'Топ 10' } },
  { id: 'top50', maxRank: 50, label: { uz: 'Top 50', en: 'Top 50', ru: 'Топ 50' } },
  { id: 'top200', maxRank: 200, label: { uz: 'Top 200', en: 'Top 200', ru: 'Топ 200' } },
  { id: 'top500', maxRank: 500, label: { uz: 'Top 500', en: 'Top 500', ru: 'Топ 500' } },
  { id: 'top1000', maxRank: 1000, label: { uz: 'Top 1000', en: 'Top 1000', ru: 'Топ 1000' } },
];

export type AchievementId =
  | 'intl-olympiad'
  | 'national-olympiad'
  | 'research-paper'
  | 'startup-project'
  | 'leadership-ngo'
  | 'arts-sports';

export interface AchievementOption {
  id: AchievementId;
  weight: number;
  label: LocalizedText;
}

export const ACHIEVEMENT_OPTIONS: readonly AchievementOption[] = [
  {
    id: 'intl-olympiad',
    weight: 14,
    label: {
      uz: 'Xalqaro olimpiada (IMO/IOI/IPhO)',
      en: 'Intl Olympiad Medal',
      ru: 'Междунар. олимпиада',
    },
  },
  {
    id: 'national-olympiad',
    weight: 8,
    label: {
      uz: 'Respublika olimpiadasi g‘olibi',
      en: 'National Olympiad Winner',
      ru: 'Победитель респ. олимпиады',
    },
  },
  {
    id: 'research-paper',
    weight: 9,
    label: {
      uz: 'Ilmiy maqola / ISEF tadqiqot',
      en: 'Research Paper / Science Fair',
      ru: 'Научная статья / ISEF',
    },
  },
  {
    id: 'startup-project',
    weight: 8,
    label: {
      uz: 'Startap / IT / Open-source loyiha',
      en: 'Startup / Tech Project',
      ru: 'Стартап / IT-проект',
    },
  },
  {
    id: 'leadership-ngo',
    weight: 6,
    label: {
      uz: 'Liderlik / Volontyorlik / MUN',
      en: 'Leadership / Volunteering / MUN',
      ru: 'Лидерство / Волонтёрство / MUN',
    },
  },
  {
    id: 'arts-sports',
    weight: 5,
    label: {
      uz: 'Sport / San’at / Musiqa yutuqlari',
      en: 'Sports / Arts / Music Awards',
      ru: 'Спорт / Искусство / Награды',
    },
  },
];

export interface StudentProfile {
  gpa: number;
  ielts: number;
  sat: number;
  hasSat: boolean;
  apCount: number;
  achievements: AchievementId[];
}

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  gpa: 3.8,
  ielts: 7.0,
  sat: 1420,
  hasSat: true,
  apCount: 3,
  achievements: ['national-olympiad', 'startup-project'],
};

export interface UniversityAdmissionsProfile {
  tierLabel: LocalizedText;
  ieltsMin: number;
  satMin: number;
  satMax: number;
  satNote: LocalizedText;
  gpaMin: number;
  apMinCount: number;
  apNote: LocalizedText;
  acceptanceRate: string;
  applicationPortal: string;
  howToApplySteps: readonly LocalizedText[];
  requiredActivities: readonly LocalizedText[];
  grantNames: readonly string[];
  grantOpenMonths: LocalizedText;
  grantDeadlineMonths: LocalizedText;
  intakeMonths: LocalizedText;
  fundingType: LocalizedText;
}

const REGION_GRANT_META: Record<
  string,
  {
    portal: string;
    grants: readonly string[];
    openMonths: LocalizedText;
    deadlineMonths: LocalizedText;
    intakeMonths: LocalizedText;
    fundingType: LocalizedText;
    steps: readonly LocalizedText[];
  }
> = {
  US: {
    portal: 'Common App / Coalition App / CSS Profile',
    grants: ['Need-Based Financial Aid', 'Merit Presidential Scholarship', 'CSS Profile Grant', 'Fulbright / El-yurt Umidi'],
    openMonths: { uz: 'Avgust – Oktyabr', en: 'August – October', ru: 'Август – Октябрь' },
    deadlineMonths: {
      uz: 'EA/ED: 1–15 Noyabr · Regular: 1–15 Yanvar',
      en: 'EA/ED: Nov 1–15 · Regular: Jan 1–15',
      ru: 'EA/ED: 1–15 нояб. · Regular: 1–15 янв.',
    },
    intakeMonths: { uz: 'Sentyabr (Fall) · Yanvar (Spring)', en: 'September (Fall) · January (Spring)', ru: 'Сентябрь · Январь' },
    fundingType: {
      uz: '50–100% Need/Merit grant + yotoqxona',
      en: '50–100% Need/Merit Aid + Housing',
      ru: '50–100% грант (Need/Merit)',
    },
    steps: [
      {
        uz: 'Common App yoki rasmiy portalda profil oching va akademik transkript (9–11/12 sinf) yuklang.',
        en: 'Create Common App profile and submit official high school transcripts.',
        ru: 'Создайте профиль в Common App и загрузите транскрипт оценок.',
      },
      {
        uz: 'IELTS / TOEFL va SAT / ACT natijalarini rasmiy tizimdan yuboring.',
        en: 'Send official IELTS/TOEFL and SAT/ACT score reports.',
        ru: 'Отправьте официальные результаты IELTS/TOEFL и SAT/ACT.',
      },
      {
        uz: 'Personal Essay + universitetga xos Supplemental insholar va 2–3 ta tavsiyanoma yozing.',
        en: 'Submit Personal Statement, Supplemental Essays, and 2–3 recommendation letters.',
        ru: 'Напишите Personal Essay, Supplemental эссе и 2–3 рекомендации.',
      },
      {
        uz: 'Grant uchun CSS Profile va oilaviy daromad hujjatlarini Noyabr–Fevral oralig‘ida topshiring.',
        en: 'File CSS Profile and financial aid docs between November and February.',
        ru: 'Подайте CSS Profile и финансовые документы с ноября по февраль.',
      },
    ],
  },
  GB: {
    portal: 'UCAS Portal + University Aid Portal',
    grants: ['Clarendon / Gates / Reach Scholarship', 'Chevening (Magistr)', 'GREAT Scholarship', 'College Bursary'],
    openMonths: { uz: 'Sentyabr – Oktyabr', en: 'September – October', ru: 'Сентябрь – Октябрь' },
    deadlineMonths: {
      uz: 'Oxbridge: 15 Oktyabr · Asosiy UCAS: 29 Yanvar · Grantlar: Fevral–Mart',
      en: 'Oxbridge: Oct 15 · Main UCAS: Jan 29 · Grants: Feb–Mar',
      ru: 'Oxbridge: 15 окт. · UCAS: 29 янв. · Гранты: фев.–март',
    },
    intakeMonths: { uz: 'Sentyabr / Oktyabr', en: 'September / October', ru: 'Сентябрь / Октябрь' },
    fundingType: {
      uz: 'Merit & Full Bursary (25–100%)',
      en: 'Merit & Full Bursaries (25–100%)',
      ru: 'Стипендии 25–100%',
    },
    steps: [
      {
        uz: 'UCAS orqali maksimal 5 ta Britaniya universitetini tanlang (1 ta Personal Statement).',
        en: 'Apply to up to 5 UK choices via UCAS with a focused academic Personal Statement.',
        ru: 'Выберите до 5 вузов через UCAS и подайте академическое Personal Statement.',
      },
      {
        uz: 'A-Level / IB yoki 3–5 ta AP (4–5 ball) + Foundation natijasini tayyorlang.',
        en: 'Meet A-Level, IB, AP (4–5 scores), or recognized Foundation entry criteria.',
        ru: 'Подготовьте баллы A-Level, IB, AP (4–5) или Foundation.',
      },
      {
        uz: 'Kerak bo‘lsa kirish testi (MAT/PAT/TMUA/ESAT) va akademik intervyudan o‘ting.',
        en: 'Complete subject admissions tests (MAT/PAT/TMUA) and academic interview if shortlisted.',
        ru: 'Сдайте профильный тест (MAT/PAT/TMUA) и пройдите интервью.',
      },
      {
        uz: 'Shartli taklif (Offer) olgach IELTS UKVI topshirib, grant arizasini Fevral–Martda yuboring.',
        en: 'Submit IELTS UKVI and scholarship applications in Feb–Mar after receiving offer.',
        ru: 'После оффера сдайте IELTS UKVI и подайте на грант в феврале–марте.',
      },
    ],
  },
  DE: {
    portal: 'Uni-Assist / Direct University Portal',
    grants: ['DAAD Scholarship', 'Deutschlandstipendium (€300/oy)', 'Heinrich Böll / Konrad Adenauer'],
    openMonths: { uz: 'Aprel – May (Qishki) · Noyabr (Yozgi)', en: 'Apr–May (Winter) · Nov (Summer)', ru: 'Апр.–май · Ноябрь' },
    deadlineMonths: {
      uz: 'Qishki semestr: 15 Iyul · DAAD granti: Oktyabr–Noyabr (1 yil oldin)',
      en: 'Winter intake: Jul 15 · DAAD Grants: Oct–Nov (prior year)',
      ru: 'Зима: 15 июля · Гранты DAAD: окт.–ноябрь',
    },
    intakeMonths: { uz: 'Oktyabr (Winter) · Aprel (Summer)', en: 'October (Winter) · April (Summer)', ru: 'Октябрь · Апрель' },
    fundingType: {
      uz: 'Bepul yoki arzon kontrakt (€0–€1500) + DAAD stipendiya',
      en: 'Tuition-free / Low Fee + DAAD Monthly Stipend',
      ru: 'Бесплатное обучение + стипендия DAAD',
    },
    steps: [
      {
        uz: '11-sinf attestatidan so‘ng Studienkolleg yoki 1 yil universitet / IB / 4+ AP bajaring.',
        en: 'Qualify via Studienkolleg, 1 year university study, IB, or required AP subjects.',
        ru: 'Пройдите Studienkolleg, 1 курс вуза, IB или профильные AP.',
      },
      {
        uz: 'Nemis tilida TestDaF/Goethe C1 yoki ingliz dasturlari uchun IELTS 6.5–7.0 oling.',
        en: 'Pass TestDaF/Goethe C1 for German tracks or IELTS 6.5–7.0 for English programs.',
        ru: 'Сдайте TestDaF/Goethe C1 или IELTS 6.5–7.0 для англоязычных программ.',
      },
      {
        uz: 'Hujjatlarni Uni-Assist yoki to‘g‘ridan-to‘g‘ri portalga 15 Iyulgacha topshiring.',
        en: 'Submit certified documents via Uni-Assist or direct portal by July 15.',
        ru: 'Подайте документы через Uni-Assist до 15 июля.',
      },
      {
        uz: 'DAAD yoki Deutschlandstipendium grantiga Oktyabr–May oylarida hujjat topshiring.',
        en: 'Apply for DAAD or Deutschlandstipendium between October and May.',
        ru: 'Подайте заявку на DAAD или Deutschlandstipendium с октября по май.',
      },
    ],
  },
  CH: {
    portal: 'Direct University Admissions Portal',
    grants: ['Swiss Government Excellence', 'ETH ESOP / Master Scholarship', 'Cantonal Bursary'],
    openMonths: { uz: 'Noyabr – Dekabr', en: 'November – December', ru: 'Ноябрь – Декабрь' },
    deadlineMonths: {
      uz: 'Bakalavr: 31 Mart / 30 Aprel · ESOP/Swiss Grant: 15 Dekabr',
      en: 'Bachelor: Mar 31 / Apr 30 · Excellence Grants: Dec 15',
      ru: 'Бакалавриат: 31 марта · Гранты: 15 декабря',
    },
    intakeMonths: { uz: 'Sentyabr', en: 'September', ru: 'Сентябрь' },
    fundingType: {
      uz: 'Past kontrakt (~CHF 1,500/yil) + Full Excellence Stipend',
      en: 'Low Tuition (~CHF 1,500/yr) + Full Stipend',
      ru: 'Низкий контракт (~1500 CHF) + стипендия',
    },
    steps: [
      {
        uz: 'Matematik/Tabiiy fanlar bo‘yicha kuchli attestat + AP/IB yoki kirish imtihoni topshiring.',
        en: 'Meet rigorous math/science diploma criteria (IB/AP/entrance exam).',
        ru: 'Подготовьте диплом с сильной математикой/физикой (IB/AP/экзамен).',
      },
      {
        uz: 'Bakalavr uchun nemis/fransuz C1, magistratura uchun IELTS 7.0+ taqdim eting.',
        en: 'Provide German/French C1 for Bachelor or IELTS 7.0+ for Master tracks.',
        ru: 'Для бакалавриата нужен C1 нем./фр., для магистратуры IELTS 7.0+.',
      },
      {
        uz: 'Hujjatlar va rezyumeni Noyabr–Mart oralig‘ida universitet portaliga yuklang.',
        en: 'Upload transcripts, CV, and motivation letter between November and March.',
        ru: 'Загрузите документы и резюме с ноября по март.',
      },
      {
        uz: 'ESOP yoki Swiss Excellence grantiga 15 Dekabrgacha ariza bering.',
        en: 'Apply for ESOP or Swiss Excellence scholarships before Dec 15.',
        ru: 'Подайте заявку на грант ESOP до 15 декабря.',
      },
    ],
  },
  KR: {
    portal: 'Direct University Portal / Study in Korea (GKS)',
    grants: ['GKS (Global Korea Scholarship 100%)', 'University Tuition Waiver (30–100%)', 'KAIST / UNIST Full Grant'],
    openMonths: { uz: 'Sentyabr (Spring) · Fevral–Mart (Fall)', en: 'Sep (Spring) · Feb–Mar (Fall)', ru: 'Сентябрь · Февраль–Март' },
    deadlineMonths: {
      uz: 'GKS Elchixona: Fevral–Mart · Universitet: Aprel–May / Sentyabr–Oktyabr',
      en: 'GKS: Feb–Mar · Direct: Apr–May (Fall) / Sep–Oct (Spring)',
      ru: 'GKS: фев.–март · Вуз: апр.–май / сент.–окт.',
    },
    intakeMonths: { uz: 'Mart (Spring) · Sentyabr (Fall)', en: 'March (Spring) · September (Fall)', ru: 'Март · Сентябрь' },
    fundingType: {
      uz: '100% GKS / Tech Grant + oylik stipendiya + aviabilet',
      en: '100% Full Scholarship + Monthly Living Stipend',
      ru: '100% грант + ежемесячная стипендия',
    },
    steps: [
      {
        uz: 'Ingliz trekida IELTS 6.5+ (yoki koreys trekida TOPIK 3–5+) sertifikatini oling.',
        en: 'Obtain IELTS 6.5+ for English tracks or TOPIK 3–5+ for Korean tracks.',
        ru: 'Получите IELTS 6.5+ для англ. программ или TOPIK 3–5+.',
      },
      {
        uz: 'SAT/AP va xalqaro STEM olimpiada yutuqlaringizni ilova qiling (katta ustunlik).',
        en: 'Attach SAT/AP scores and STEM competition awards for merit scholarships.',
        ru: 'Приложите SAT/AP и олимпиадные достижения (большое преимущество).',
      },
      {
        uz: 'Study Plan, Personal Statement va apostillangan attestatni mart–mayda yuklang.',
        en: 'Submit Study Plan, Personal Statement, and apostilled transcripts.',
        ru: 'Загрузите Study Plan, эссе и апостилированный аттестат.',
      },
      {
        uz: 'GKS granti uchun Fevral–Martda O‘zbekiston elchixonasi yoki universitet orqali topshiring.',
        en: 'Apply for 100% GKS scholarship via Embassy or University track in Feb–Mar.',
        ru: 'Подайте на полный грант GKS в феврале–марте.',
      },
    ],
  },
  JP: {
    portal: 'Direct English Track / MEXT Scholarship',
    grants: ['MEXT (Monbukagakusho 100%)', 'JASSO Honors Scholarship', 'University Tuition Exemption'],
    openMonths: { uz: 'Aprel – May (MEXT) · Oktyabr–Dekabr', en: 'Apr–May (MEXT) · Oct–Dec', ru: 'Апр.–май · Окт.–дек.' },
    deadlineMonths: {
      uz: 'MEXT Elchixona: May · Ingliz treklar (PEAK/G30): Noyabr–Yanvar',
      en: 'MEXT Embassy: May · English Tracks: Nov–Jan',
      ru: 'MEXT: май · Англоязычные программы: нояб.–янв.',
    },
    intakeMonths: { uz: 'Sentyabr / Oktyabr · Aprel', en: 'September / October · April', ru: 'Сентябрь / Октябрь · Апрель' },
    fundingType: {
      uz: '100% MEXT + ¥117,000–144,000/oy stipendiya',
      en: '100% MEXT + Monthly Stipend + Airfare',
      ru: '100% грант MEXT + ежемесячная стипендия',
    },
    steps: [
      {
        uz: 'Ingliz dasturlariga IELTS 6.5–7.0 va SAT 1380+ / AP natijalarini tayyorlang.',
        en: 'Prepare IELTS 6.5–7.0 and SAT/AP scores for English-taught degrees.',
        ru: 'Подготовьте IELTS 6.5–7.0 и SAT/AP для программ на английском.',
      },
      {
        uz: 'Yapon trekida EJU imtihoni va JLPT N2/N1 darajasi talab qilinadi.',
        en: 'For Japanese tracks, pass EJU and JLPT N2/N1.',
        ru: 'Для японских программ сдайте EJU и JLPT N2/N1.',
      },
      {
        uz: 'MEXT granti uchun Aprel–Mayda elchixonaga test va intervyu topshiring.',
        en: 'Apply for MEXT via Embassy in Apr–May including written test & interview.',
        ru: 'Подайте на MEXT через посольство в апреле–мае.',
      },
      {
        uz: 'Yoki Noyabr–Yanvarda to‘g‘ridan-to‘g‘ri universitet portalidan hujjat topshiring.',
        en: 'Or apply directly to university English degree portals between Nov and Jan.',
        ru: 'Либо подайте напрямую в вуз с ноября по январь.',
      },
    ],
  },
  CN: {
    portal: 'Campus China (CSC) + Direct University Portal',
    grants: ['CSC Chinese Gov Scholarship (100%)', 'Provincial Gov Grant', 'University Freshman Scholarship'],
    openMonths: { uz: 'Dekabr – Mart', en: 'December – March', ru: 'Декабрь – Март' },
    deadlineMonths: {
      uz: 'CSC Type A/B: 15 Mart · Universitetlar: Aprel–May',
      en: 'CSC Grants: Mar 15 · Direct Admission: Apr–May',
      ru: 'Гранты CSC: 15 марта · Вуз: апр.–май',
    },
    intakeMonths: { uz: 'Sentyabr', en: 'September', ru: 'Сентябрь' },
    fundingType: {
      uz: '100% CSC Grant (kontrakt + yotoqxona + stipendiya)',
      en: '100% CSC Full Grant + Dorm + Stipend',
      ru: '100% грант CSC + общежитие + стипендия',
    },
    steps: [
      {
        uz: 'Ingliz yo‘nalishida IELTS 6.0–6.5+, xitoy tilida HSK 4–5 tayyorlang.',
        en: 'Prepare IELTS 6.0–6.5+ (English tracks) or HSK 4–5 (Chinese tracks).',
        ru: 'Подготовьте IELTS 6.0–6.5+ или HSK 4–5.',
      },
      {
        uz: 'SAT / CSCA / universitet kirish testi va tibbiy ma’lumotnomani tayyorlang.',
        en: 'Complete SAT / CSCA exam and physical examination form.',
        ru: 'Сдайте SAT/CSCA и подготовьте медицинскую форму.',
      },
      {
        uz: 'Campus China (CSC) portalida 15 Martgacha grant arizasini topshiring.',
        en: 'Submit CSC scholarship application before mid-March.',
        ru: 'Подайте на грант CSC до 15 марта.',
      },
      {
        uz: 'Universitetning o‘z portalida parallel ravishda hujjat va intervyudan o‘ting.',
        en: 'Complete direct university portal application and online interview.',
        ru: 'Завершите заявку на портале вуза и пройдите онлайн-интервью.',
      },
    ],
  },
};

function getSystemMeta(uni: TopUniversityRecord) {
  if (REGION_GRANT_META[uni.cc]) return REGION_GRANT_META[uni.cc];
  if (uni.cc === 'CA' || uni.cc === 'AU' || uni.cc === 'NZ') {
    return {
      portal: uni.cc === 'CA' ? 'OUAC / Direct University Portal' : 'Direct International Admissions Portal',
      grants: [
        uni.cc === 'CA' ? 'Lester B. Pearson / President Scholar' : 'Australia Awards / Vice-Chancellor Merit',
        'International Entrance Bursary (25–100%)',
      ],
      openMonths: { uz: 'Sentyabr – Noyabr', en: 'September – November', ru: 'Сентябрь – Ноябрь' },
      deadlineMonths: {
        uz: 'Grantlar: Noyabr–Fevral · Asosiy qabul: Yanvar–May',
        en: 'Grants: Nov–Feb · Regular Intake: Jan–May',
        ru: 'Гранты: нояб.–фев. · Основной набор: янв.–май',
      },
      intakeMonths: { uz: 'Sentyabr / Fevral', en: 'September / February', ru: 'Сентябрь / Февраль' },
      fundingType: {
        uz: '25–100% Merit / Research Grant',
        en: '25–100% Merit / Research Scholarships',
        ru: '25–100% гранты за достижения',
      },
      steps: [
        {
          uz: 'Universitetning xalqaro qabul portalida hisob ochib transkriptlarni yuklang.',
          en: 'Submit high school transcripts through the international portal.',
          ru: 'Подайте транскрипт оценок через международный портал.',
        },
        {
          uz: 'IELTS 6.5–7.0+ va ixtiyoriy SAT/AP ballarini topshiring.',
          en: 'Submit IELTS 6.5–7.0+ and optional SAT/AP scores.',
          ru: 'Предоставьте IELTS 6.5–7.0+ и при наличии SAT/AP.',
        },
        {
          uz: 'Noyabr–Fevral oralig‘ida alohida kirish granti (Scholarship) formasini to‘ldiring.',
          en: 'Submit separate entrance scholarship application between Nov and Feb.',
          ru: 'Подайте отдельную заявку на стипендию с ноября по февраль.',
        },
        {
          uz: 'Taklif xati kelgach viza va yotoqxona jarayonini boshlang.',
          en: 'Confirm offer and apply for student permit & campus housing.',
          ru: 'После оффера оформите учебную визу и общежитие.',
        },
      ],
    };
  }
  if (uni.rg === 'europe') {
    return {
      portal: 'National / Direct University Portal (Studielink / Parcoursup / Direct)',
      grants: ['Erasmus+ Mobility Grant', 'Government Merit Bursary', 'Holland / Eiffel / Stipendium Hungaricum'],
      openMonths: { uz: 'Oktyabr – Dekabr', en: 'October – December', ru: 'Октябрь – Декабрь' },
      deadlineMonths: {
        uz: 'Grantlar: Yanvar–Mart · Qabul: 15 Yanvar – 1 May',
        en: 'Grants: Jan–Mar · Admission: Jan 15 – May 1',
        ru: 'Гранты: янв.–март · Подача: 15 янв. – 1 мая',
      },
      intakeMonths: { uz: 'Sentyabr / Oktyabr', en: 'September / October', ru: 'Сентябрь / Октябрь' },
      fundingType: {
        uz: '50–100% Milliy / Yevropa grantlari',
        en: '50–100% National & EU Grants',
        ru: '50–100% европейские и гос. гранты',
      },
      steps: [
        {
          uz: '11–12 yillik ta’lim hujjati (attestat + kerak bo‘lsa 1 yil OTM/AP) tayyorlang.',
          en: 'Verify secondary diploma equivalency (AP/IB or 1st-year university if required).',
          ru: 'Подтвердите эквивалентность аттестата (AP/IB или 1 курс вуза).',
        },
        {
          uz: 'IELTS 6.0–7.0+ va motivatsion xat + CV tayyorlang.',
          en: 'Prepare IELTS 6.0–7.0+, Motivation Letter, and academic CV.',
          ru: 'Подготовьте IELTS 6.0–7.0+, мотивационное письмо и CV.',
        },
        {
          uz: 'Yanvar–May oralig‘ida hujjatlarni portalga topshirib kirish testidan o‘ting.',
          en: 'Submit application between Jan and May and sit any numerus clausus test.',
          ru: 'Подайте документы в январе–мае и пройдите вступительный тест.',
        },
        {
          uz: 'Davlat/universitet grantiga Fevral–Martda alohida ariza yuboring.',
          en: 'Apply separately for national or university scholarships in Feb–Mar.',
          ru: 'Отправьте заявку на стипендию в феврале–марте.',
        },
      ],
    };
  }
  return {
    portal: 'Direct International Portal / Government Scholarship Track',
    grants: ['University Merit Scholarship', 'Government Bilateral Grant', 'El-yurt Umidi / Research Fellowship'],
    openMonths: { uz: 'Noyabr – Fevral', en: 'November – February', ru: 'Ноябрь – Февраль' },
    deadlineMonths: {
      uz: 'Grantlar: Yanvar–Mart · Qabul: Mart–Iyun',
      en: 'Grants: Jan–Mar · Regular Admission: Mar–Jun',
      ru: 'Гранты: янв.–март · Набор: март–июнь',
    },
    intakeMonths: { uz: 'Avgust / Sentyabr', en: 'August / September', ru: 'Август / Сентябрь' },
    fundingType: {
      uz: '30–100% Merit Grant & Stipend',
      en: '30–100% Merit Grant & Stipend',
      ru: '30–100% стипендии и гранты',
    },
    steps: [
      {
        uz: 'Rasmiy xalqaro portal orqali transkript, pasport va diplom tarjimasini yuklang.',
        en: 'Upload translated transcripts and passport via the international admissions portal.',
        ru: 'Загрузите переведённые транскрипты и паспорт на портал вуза.',
      },
      {
        uz: 'IELTS / TOEFL va yo‘nalishga qarab SAT yoki ichki test natijasini topshiring.',
        en: 'Provide IELTS/TOEFL and SAT or university entrance examination results.',
        ru: 'Предоставьте IELTS/TOEFL и SAT или вступительный тест.',
      },
      {
        uz: 'Shaxsiy bayonot (SOP), 2 ta tavsiyanoma va yutuqlar portfoliosini yuboring.',
        en: 'Attach Statement of Purpose, 2 recommendation letters, and achievement portfolio.',
        ru: 'Приложите SOP, 2 рекомендации и портфолио достижений.',
      },
      {
        uz: 'Yanvar–Mart oylarida grant tanloviga alohida ro‘yxatdan o‘ting.',
        en: 'Register for international merit scholarships between January and March.',
        ru: 'Зарегистрируйтесь на грантовый конкурс в январе–марте.',
      },
    ],
  };
}

export function getUniversityAdmissionsProfile(
  uni: TopUniversityRecord,
): UniversityAdmissionsProfile {
  const r = uni.r;
  const sys = getSystemMeta(uni);

  let ieltsMin = 6.0;
  let satMin = 1120;
  let satMax = 1260;
  let gpaMin = 3.0;
  let apMinCount = 1;
  let acceptanceRate = '48–68%';
  let tierLabel: LocalizedText = {
    uz: 'Global Top 2000',
    en: 'Global Top 2000',
    ru: 'Глобальный Топ 2000',
  };
  let apNote: LocalizedText = {
    uz: '1–2 AP yoki kuchli maktab baholari yetarli',
    en: '1–2 APs optional (strengthens scholarship)',
    ru: '1–2 AP по желанию (плюс к гранту)',
  };

  if (r <= 10) {
    ieltsMin = 7.5;
    satMin = 1510;
    satMax = 1580;
    gpaMin = 3.92;
    apMinCount = 6;
    acceptanceRate = '3.5–7%';
    tierLabel = { uz: 'Elita Top 10', en: 'Elite Top 10', ru: 'Элита Топ 10' };
    apNote = {
      uz: '6–10 ta AP (5 ball) yoki IB 42–45 / A*A*A*',
      en: '6–10 APs (score 5) or IB 42–45 / A*A*A*',
      ru: '6–10 AP (балл 5) или IB 42–45',
    };
  } else if (r <= 30) {
    ieltsMin = 7.5;
    satMin = 1470;
    satMax = 1550;
    gpaMin = 3.85;
    apMinCount = 5;
    acceptanceRate = '7–14%';
    tierLabel = { uz: 'Super Top 30', en: 'Global Top 30', ru: 'Мировой Топ 30' };
    apNote = {
      uz: '5–8 ta AP (4–5 ball) yoki IB 40+ / A*AA',
      en: '5–8 APs (4–5) or IB 40+ / A*AA',
      ru: '5–8 AP (4–5) или IB 40+',
    };
  } else if (r <= 80) {
    ieltsMin = 7.0;
    satMin = 1410;
    satMax = 1510;
    gpaMin = 3.72;
    apMinCount = 4;
    acceptanceRate = '14–24%';
    tierLabel = { uz: 'Top 100 Flagman', en: 'Top 100 Flagship', ru: 'Флагман Топ 100' };
    apNote = {
      uz: '4+ ta AP (4–5 ball) yoki IB 38+',
      en: '4+ APs (4–5) or IB 38+',
      ru: '4+ AP (4–5) или IB 38+',
    };
  } else if (r <= 250) {
    ieltsMin = 6.5;
    satMin = 1330;
    satMax = 1440;
    gpaMin = 3.55;
    apMinCount = 3;
    acceptanceRate = '22–38%';
    tierLabel = { uz: 'Top 250 Kuchli', en: 'Top 250 Tier', ru: 'Топ 250' };
    apNote = {
      uz: '3+ ta AP (4+ ball) yoki IB 35+',
      en: '3+ APs (4+) or IB 35+',
      ru: '3+ AP (4+) или IB 35+',
    };
  } else if (r <= 600) {
    ieltsMin = 6.5;
    satMin = 1240;
    satMax = 1360;
    gpaMin = 3.35;
    apMinCount = 2;
    acceptanceRate = '34–52%';
    tierLabel = { uz: 'Top 600 Universitet', en: 'Top 600 University', ru: 'Топ 600' };
    apNote = {
      uz: '2+ ta AP grant olish imkoniyatini oshiradi',
      en: '2+ APs recommended for merit scholarships',
      ru: '2+ AP повышают шанс на грант',
    };
  } else if (r <= 1200) {
    ieltsMin = 6.0;
    satMin = 1170;
    satMax = 1290;
    gpaMin = 3.15;
    apMinCount = 1;
    acceptanceRate = '45–65%';
    tierLabel = { uz: 'Top 1200 Universitet', en: 'Top 1200 University', ru: 'Топ 1200' };
  }

  // Slight UK/SG adjustment: Oxford/Cambridge/Imperial need 7.5
  if (uni.cc === 'GB' && r <= 25) {
    ieltsMin = 7.5;
  }

  const satNote: LocalizedText =
    uni.cc === 'US'
      ? {
          uz: `${satMin}–${satMax} (yuqori ball grant va qabul uchun hal qiluvchi)`,
          en: `${satMin}–${satMax} (competitive target range)`,
          ru: `${satMin}–${satMax} (конкурентный диапазон)`,
        }
      : {
          uz: `${satMin}–${satMax} ekvivalent (ixtiyoriy, lekin grant uchun katta plyus)`,
          en: `${satMin}–${satMax} equivalent (optional, boosts merit aid)`,
          ru: `${satMin}–${satMax} эквивалент (усиливает заявку на грант)`,
        };

  const requiredActivities: LocalizedText[] =
    r <= 50
      ? [
          {
            uz: 'Xalqaro yoki Respublika fan olimpiadasi medali (IMO, IOI, IPhO, IChO)',
            en: 'International or National Olympiad Medal (STEM / Humanities)',
            ru: 'Медаль международной или национальной олимпиады',
          },
          {
            uz: 'Ilmiy maqola, patent yoki Regeneron ISEF / xalqaro tadqiqot loyihasi',
            en: 'Published research paper, patent, or international science fair project',
            ru: 'Научная публикация, патент или международный проект ISEF',
          },
          {
            uz: 'Haqiqiy foydalanuvchisi bor startap, IT mahsulot yoki ijtimoiy tashabbus',
            en: 'Founded startup, impactful tech product, or measurable community NGO',
            ru: 'Основанный стартап, IT-продукт или масштабный соц. проект',
          },
          {
            uz: '2–3 yillik izchil liderlik va kuchli tavsiyanomalar (Recommendation Letters)',
            en: 'Sustained multi-year leadership and standout recommendation letters',
            ru: 'Многолетнее лидерство и сильные рекомендации',
          },
        ]
      : r <= 400
        ? [
            {
              uz: 'Viloyat / Respublika olimpiadasi yoki hackathon g‘olibligi',
              en: 'Regional / National competition or hackathon awards',
              ru: 'Призовые места на олимпиадах или хакатонах',
            },
            {
              uz: 'Shaxsiy loyiha (GitHub, tadqiqot, biznes yoki maktab klubi rahbarligi)',
              en: 'Personal initiative (tech portfolio, research, or club presidency)',
              ru: 'Личный проект (портфолио, исследование или руководство клубом)',
            },
            {
              uz: 'Kamida 50–100 soatlik volontyorlik va ijtimoiy faollik',
              en: '50–100+ hours of verified volunteering and community leadership',
              ru: '50–100+ часов волонтёрства и общественной активности',
            },
          ]
        : [
            {
              uz: 'Maktab/kollej klublari, sport yoki san’at to‘garaklarida faol ishtirok',
              en: 'Active participation in school clubs, sports, or arts',
              ru: 'Активное участие в клубах, спорте или творчестве',
            },
            {
              uz: 'Kuchli motivatsion xat va amaliy loyiha/amaliyot tajribasi',
              en: 'Clear motivation essay and internship or project experience',
              ru: 'Сильное мотивационное письмо и опыт проектов/стажировки',
            },
            {
              uz: 'Volontyorlik yoki jamoaviy liderlik sertifikatlari',
              en: 'Community volunteering or teamwork leadership certificates',
              ru: 'Сертификаты волонтёрства и командной работы',
            },
          ];

  return {
    tierLabel,
    ieltsMin,
    satMin,
    satMax,
    satNote,
    gpaMin,
    apMinCount,
    apNote,
    acceptanceRate,
    applicationPortal: sys.portal,
    howToApplySteps: sys.steps,
    requiredActivities,
    grantNames: sys.grants,
    grantOpenMonths: sys.openMonths,
    grantDeadlineMonths: sys.deadlineMonths,
    intakeMonths: sys.intakeMonths,
    fundingType: sys.fundingType,
  };
}

export interface AdmissionChanceResult {
  percent: number;
  category: 'safety' | 'target' | 'reach' | 'long-reach';
  categoryLabel: LocalizedText;
  breakdown: {
    gpaDelta: number;
    ieltsDelta: number;
    satDelta: number;
    apDelta: number;
    achievementBonus: number;
  };
}

export function calculateAdmissionChance(
  uni: TopUniversityRecord,
  student: StudentProfile,
): AdmissionChanceResult {
  const req = getUniversityAdmissionsProfile(uni);

  // Baseline difficulty by rank (top 10 harder than #1500)
  const baseByRank =
    uni.r <= 10
      ? 24
      : uni.r <= 30
        ? 34
        : uni.r <= 80
          ? 44
          : uni.r <= 250
            ? 56
            : uni.r <= 600
              ? 66
              : uni.r <= 1200
                ? 74
                : 80;

  // GPA factor (-28 to +12)
  const gpaDiff = student.gpa - req.gpaMin;
  const gpaDelta = Math.max(-28, Math.min(12, Math.round(gpaDiff * 24)));

  // IELTS factor (-26 to +10)
  const ieltsDiff = student.ielts - req.ieltsMin;
  const ieltsDelta = Math.max(-26, Math.min(10, Math.round(ieltsDiff * 14)));

  // SAT factor (-20 to +14; gentler penalty if non-US and test-optional)
  const satMid = (req.satMin + req.satMax) / 2;
  let satDelta = 0;
  if (student.hasSat) {
    satDelta = Math.max(-22, Math.min(14, Math.round(((student.sat - satMid) / 100) * 11)));
  } else {
    satDelta = uni.cc === 'US' && uni.r <= 100 ? -12 : -3;
  }

  // AP factor (-10 to +10)
  const apDelta = Math.max(
    -10,
    Math.min(10, Math.round((student.apCount - req.apMinCount) * 2.5)),
  );

  // Achievements bonus (0 to +28 capped)
  const rawAchBonus = student.achievements.reduce((sum, id) => {
    const found = ACHIEVEMENT_OPTIONS.find((a) => a.id === id);
    return sum + (found ? found.weight : 0);
  }, 0);
  const achievementBonus = Math.min(28, rawAchBonus);

  let rawPercent =
    baseByRank + gpaDelta + ieltsDelta + satDelta + apDelta + achievementBonus;

  // Cap ultra-selective universities realistically while still rewarding exceptional profiles
  if (uni.r <= 10) {
    rawPercent = Math.min(rawPercent, 82);
  } else if (uni.r <= 30) {
    rawPercent = Math.min(rawPercent, 88);
  }

  const percent = Math.max(3, Math.min(98, Math.round(rawPercent)));

  let category: AdmissionChanceResult['category'] = 'reach';
  let categoryLabel: LocalizedText = {
    uz: 'Qiyin (Reach)',
    en: 'Reach',
    ru: 'Сложный (Reach)',
  };

  if (percent >= 72) {
    category = 'safety';
    categoryLabel = { uz: 'Yuqori imkoniyat', en: 'Safety / High', ru: 'Высокий шанс' };
  } else if (percent >= 48) {
    category = 'target';
    categoryLabel = { uz: 'Mos (Target)', en: 'Target / Match', ru: 'Оптимальный' };
  } else if (percent >= 25) {
    category = 'reach';
    categoryLabel = { uz: 'Raqobatli (Reach)', en: 'Reach', ru: 'Конкурентный' };
  } else {
    category = 'long-reach';
    categoryLabel = { uz: 'Juda yuqori raqobat', en: 'High Reach', ru: 'Очень высокий конкурс' };
  }

  return {
    percent,
    category,
    categoryLabel,
    breakdown: {
      gpaDelta,
      ieltsDelta,
      satDelta,
      apDelta,
      achievementBonus,
    },
  };
}

const COUNTRY_NAME_UZ: Record<string, string> = {
  US: 'AQSh',
  GB: 'Buyuk Britaniya',
  CA: 'Kanada',
  DE: 'Germaniya',
  FR: 'Fransiya',
  CH: 'Shveytsariya',
  CN: 'Xitoy',
  JP: 'Yaponiya',
  KR: 'Janubiy Koreya',
  SG: 'Singapur',
  AU: 'Avstraliya',
  NL: 'Niderlandiya',
  IT: 'Italiya',
  ES: 'Ispaniya',
  SE: 'Shvetsiya',
  RU: 'Rossiya',
  TR: 'Turkiya',
  IN: 'Hindiston',
  BR: 'Braziliya',
  AE: 'BAA',
  SA: 'Saudiya Arabistoni',
  PL: 'Polsha',
  AT: 'Avstriya',
  BE: 'Belgiya',
  DK: 'Daniya',
  FI: 'Finlyandiya',
  NO: 'Norvegiya',
  NZ: 'Yangi Zelandiya',
  MY: 'Malayziya',
  KZ: "Qozog'iston",
  UZ: "O'zbekiston",
};

export function getCountryDisplayName(
  countryCode: string,
  fallbackEnglish: string,
  locale: Locale,
): string {
  if (locale === 'uz' && COUNTRY_NAME_UZ[countryCode]) {
    return COUNTRY_NAME_UZ[countryCode];
  }
  try {
    const langTag = locale === 'uz' ? 'uz' : locale === 'ru' ? 'ru' : 'en';
    const dn = new Intl.DisplayNames([langTag], { type: 'region' });
    return dn.of(countryCode) || fallbackEnglish;
  } catch {
    return fallbackEnglish;
  }
}

export interface CountrySummary {
  code: string;
  name: string;
  continent: ContinentId;
  count: number;
}

export function getAvailableCountries(
  continent: 'all' | ContinentId,
  locale: Locale,
): CountrySummary[] {
  const map = new Map<string, CountrySummary>();
  for (const uni of TOP_2000_UNIVERSITIES) {
    if (continent !== 'all' && uni.rg !== continent) continue;
    const existing = map.get(uni.cc);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(uni.cc, {
        code: uni.cc,
        name: getCountryDisplayName(uni.cc, uni.c, locale),
        continent: uni.rg,
        count: 1,
      });
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export interface TopUniversityFilterParams {
  query: string;
  continent: 'all' | ContinentId;
  countryCode: 'all' | string;
  rankBand: RankBand;
  savedOnly: boolean;
  savedIds: readonly string[];
  locale: Locale;
  sortBy?: 'rank' | 'chance-desc';
  studentProfile?: StudentProfile;
}

export function filterTopUniversities(
  params: TopUniversityFilterParams,
): TopUniversityRecord[] {
  const maxRank =
    RANK_BAND_OPTIONS.find((b) => b.id === params.rankBand)?.maxRank ?? 2000;
  const q = params.query.trim().toLowerCase();
  const savedSet = params.savedOnly ? new Set(params.savedIds) : null;
  const numericRankQuery = q.startsWith('#') ? Number(q.slice(1)) : Number(q);
  const isRankLookup = Number.isInteger(numericRankQuery) && numericRankQuery > 0;

  const filtered = TOP_2000_UNIVERSITIES.filter((uni) => {
    if (uni.r > maxRank) return false;
    if (params.continent !== 'all' && uni.rg !== params.continent) return false;
    if (params.countryCode !== 'all' && uni.cc !== params.countryCode) return false;
    if (savedSet && !savedSet.has(uni.id)) return false;
    if (!q) return true;
    if (isRankLookup && uni.r === numericRankQuery) return true;
    const localCountry = getCountryDisplayName(uni.cc, uni.c, params.locale).toLowerCase();
    return (
      uni.n.toLowerCase().includes(q) ||
      uni.ct.toLowerCase().includes(q) ||
      uni.c.toLowerCase().includes(q) ||
      localCountry.includes(q) ||
      uni.cc.toLowerCase() === q
    );
  });

  if (params.sortBy === 'chance-desc' && params.studentProfile) {
    const profile = params.studentProfile;
    return [...filtered].sort((a, b) => {
      const ca = calculateAdmissionChance(a, profile).percent;
      const cb = calculateAdmissionChance(b, profile).percent;
      return cb - ca || a.r - b.r;
    });
  }

  return filtered;
}

export function parseYouTubeIdFromInput(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
  try {
    const normalized = raw.startsWith('http') ? raw : `https://${raw}`;
    const u = new URL(normalized);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (embedIdx >= 0 && parts[embedIdx + 1] && /^[A-Za-z0-9_-]{11}$/.test(parts[embedIdx + 1])) {
        return parts[embedIdx + 1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

interface MediaListItem {
  type?: string;
  title?: string;
  srcset?: Array<{ src?: string; scale?: string }>;
}

export function extractCampusPhotoUrls(items: readonly MediaListItem[]): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();

  const scored = items
    .filter((item) => {
      if (item.type !== 'image' || !item.srcset?.length) return false;
      const t = (item.title || '').toLowerCase();
      if (!/\.(jpe?g|png|webp)$/i.test(t)) return false;
      if (/(logo|seal|coat|arms|crest|flag|map|emblem|wordmark|signature|icon|chart|diagram|location)/i.test(t)) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const score = (title = '') => {
        const lower = title.toLowerCase();
        let s = 0;
        if (/(campus|aerial|quad|yard|hall|library|building|tower|dome|gates|chapel|facade|university)/i.test(lower)) s += 5;
        if (/(18\d\d|19\d\d|engraving|drawing|plan)/i.test(lower)) s -= 4;
        return s;
      };
      return score(b.title) - score(a.title);
    });

  for (const item of scored) {
    const rawSrc = item.srcset?.[0]?.src || '';
    if (!rawSrc) continue;
    const httpsSrc = rawSrc.startsWith('//') ? `https:${rawSrc}` : rawSrc;
    if (!seen.has(httpsSrc)) {
      seen.add(httpsSrc);
      urls.push(httpsSrc);
    }
    if (urls.length >= 8) break;
  }
  return urls;
}

export interface DossierChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface DossierLinkItem {
  id: string;
  title: string;
  url: string;
}

export interface UniversityDossierRecord {
  uniId: string;
  collectedAt?: string;
  summaryText?: string;
  coordinates?: { lat: number; lon: number };
  galleryImages: string[];
  commonsVideoTitles: string[];
  notes: string;
  customYoutubeId?: string;
  customLinks: DossierLinkItem[];
  checklist: DossierChecklistItem[];
}

export function createDefaultDossier(
  uni: TopUniversityRecord,
  locale: Locale,
): UniversityDossierRecord {
  const req = getUniversityAdmissionsProfile(uni);
  const checklistLabels: Record<Locale, string[]> = {
    uz: [
      `IELTS ${req.ieltsMin}+ sertifikatini tayyorlash`,
      `SAT ${req.satMin}+ yoki muqobil imtihonni topshirish`,
      `Personal Essay va 2 ta tavsiyanoma yig‘ish`,
      `Grant (${req.grantDeadlineMonths.uz}) uchun ariza topshirish`,
    ],
    en: [
      `Achieve IELTS ${req.ieltsMin}+ score`,
      `Target SAT ${req.satMin}+ or equivalent exam`,
      `Draft Personal Essay & gather 2 recommendation letters`,
      `Submit scholarship application (${req.grantDeadlineMonths.en})`,
    ],
    ru: [
      `Сдать IELTS на ${req.ieltsMin}+`,
      `Подготовить SAT ${req.satMin}+ или эквивалент`,
      `Написать эссе и собрать 2 рекомендации`,
      `Подать на грант (${req.grantDeadlineMonths.ru})`,
    ],
  };

  return {
    uniId: uni.id,
    galleryImages: uni.img ? [uni.img] : [],
    commonsVideoTitles: [],
    notes: '',
    customYoutubeId: uni.yt,
    customLinks: [],
    checklist: checklistLabels[locale].map((label, idx) => ({
      id: `chk-${idx + 1}`,
      label,
      done: false,
    })),
  };
}

export async function collectLiveUniversityInfo(
  uni: TopUniversityRecord,
): Promise<{
  summaryText: string;
  coordinates?: { lat: number; lon: number };
  galleryImages: string[];
  commonsVideoTitles: string[];
  collectedAt: string;
}> {
  let wikiSlug = uni.w;
  if (!wikiSlug) {
    // Try OpenSearch fallback by university name
    try {
      const searchUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(uni.n)}&limit=1&format=json&origin=*`;
      const sr = await fetch(searchUrl);
      if (sr.ok) {
        const sj = (await sr.json()) as [string, string[], string[], string[]];
        const link = sj?.[3]?.[0];
        if (link && link.includes('/wiki/')) {
          wikiSlug = decodeURIComponent(link.split('/wiki/')[1]);
        }
      }
    } catch {
      // ignore search failure
    }
  }

  let summaryText = `${uni.n} — #${uni.r} global research university located in ${uni.ct ? `${uni.ct}, ` : ''}${uni.c}.`;
  let coordinates: { lat: number; lon: number } | undefined;
  let galleryImages: string[] = uni.img ? [uni.img] : [];
  let commonsVideoTitles: string[] = [];

  if (wikiSlug) {
    const [sumRes, mediaRes] = await Promise.allSettled([
      fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiSlug)}`),
      fetch(`https://en.wikipedia.org/api/rest_v1/page/media-list/${encodeURIComponent(wikiSlug)}`),
    ]);

    if (sumRes.status === 'fulfilled' && sumRes.value.ok) {
      const sumJson = await sumRes.value.json();
      if (sumJson?.extract) {
        summaryText = String(sumJson.extract);
      }
      if (
        sumJson?.coordinates &&
        typeof sumJson.coordinates.lat === 'number' &&
        typeof sumJson.coordinates.lon === 'number'
      ) {
        coordinates = {
          lat: sumJson.coordinates.lat,
          lon: sumJson.coordinates.lon,
        };
      }
      const thumb = sumJson?.originalimage?.source || sumJson?.thumbnail?.source;
      if (
        typeof thumb === 'string' &&
        !/\.svg/i.test(thumb) &&
        !/(coat_of_arms|seal|logo)/i.test(thumb) &&
        !galleryImages.includes(thumb)
      ) {
        galleryImages = [thumb, ...galleryImages];
      }
    }

    if (mediaRes.status === 'fulfilled' && mediaRes.value.ok) {
      const mediaJson = await mediaRes.value.json();
      const extracted = extractCampusPhotoUrls(mediaJson?.items || []);
      const merged = [...galleryImages];
      for (const imgUrl of extracted) {
        if (!merged.includes(imgUrl)) merged.push(imgUrl);
      }
      galleryImages = merged.slice(0, 8);
    }
  }

  try {
    const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srsearch=${encodeURIComponent(`${uni.n} campus filetype:video`)}&srlimit=3&format=json&origin=*`;
    const cRes = await fetch(commonsUrl);
    if (cRes.ok) {
      const cJson = await cRes.json();
      commonsVideoTitles = ((cJson?.query?.search || []) as Array<{ title?: string }>)
        .map((x) => x.title || '')
        .filter(Boolean);
    }
  } catch {
    // ignore commons error
  }

  return {
    summaryText,
    coordinates,
    galleryImages,
    commonsVideoTitles,
    collectedAt: new Date().toISOString(),
  };
}
