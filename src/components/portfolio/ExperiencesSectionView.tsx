import {
  Briefcase,
  Check,
  Edit3,
  ExternalLink,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { type Locale } from '../../utils/i18n';
import type { TelegramNotifyConfig } from '../../utils/communityExperienceEngine';
import {
  filterExperiences,
  type ExperienceDomain,
  type ExperienceItem,
  type ExperienceType,
} from '../../utils/portfolioEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';
import { CommunityExperiencePanel } from './CommunityExperiencePanel';

interface ExperiencesSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  experiences: readonly ExperienceItem[];
  onAddExperience: (item: ExperienceItem) => void;
  onUpdateExperience: (item: ExperienceItem) => void;
  onDeleteExperience: (id: string) => void;
  totalProjectsCount: number;
  onNavigateSection: (id: SectionId) => void;
  telegramConfig?: TelegramNotifyConfig;
  onEarnXp?: (amount: number, reason: string) => void;
  onNotifyBanner?: (message: string) => void;
}

const EXP_TYPES: readonly { id: 'all' | ExperienceType; label: string }[] = [
  { id: 'all', label: 'Barchasi' },
  { id: 'internship', label: 'Internship' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'open-source', label: 'Open Source' },
  { id: 'teaching', label: 'Teaching' },
];

export function ExperiencesSectionView({
  locale,
  accentColor,
  experiences,
  onAddExperience,
  onUpdateExperience,
  onDeleteExperience,
  totalProjectsCount,
  onNavigateSection,
  telegramConfig,
  onEarnXp,
  onNotifyBanner,
}: ExperiencesSectionViewProps) {
  const palette = getAccentPalette(accentColor);
  const [typeFilter, setTypeFilter] = useState<'all' | ExperienceType>('all');
  const [domainFilter, setDomainFilter] = useState<'all' | ExperienceDomain>('all');
  const [yearFilter, setYearFilter] = useState<'all' | number>('all');
  const [showAll, setShowAll] = useState(false);

  // Add/Edit Drawer
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [period, setPeriod] = useState('2026 — 2027');
  const [year, setYear] = useState(2027);
  const [location, setLocation] = useState('Toshkent / Remote');
  const [type, setType] = useState<ExperienceType>('freelance');
  const [domain, setDomain] = useState<ExperienceDomain>('it');
  const [isCurrent, setIsCurrent] = useState(false);
  const [bulletsText, setBulletsText] = useState('');
  const [stackText, setStackText] = useState('React, TypeScript, Git');
  const [demoUrl, setDemoUrl] = useState('');
  const [quote, setQuote] = useState('');

  const availableYears = Array.from(new Set(experiences.map((e) => e.year))).sort((a, b) => b - a);
  const filtered = filterExperiences(experiences, {
    type: typeFilter,
    domain: domainFilter,
    year: yearFilter,
  });

  const visibleList =
    showAll || filtered.length <= 4 ? filtered : filtered.slice(0, 4);

  const openCreate = () => {
    setEditingId(null);
    setRole('');
    setOrganization('');
    setPeriod('2027 — Hozir');
    setYear(2027);
    setLocation('Toshkent / Remote');
    setType('freelance');
    setDomain('it');
    setIsCurrent(true);
    setBulletsText('');
    setStackText('React, Figma, Git');
    setDemoUrl('');
    setQuote('');
    setIsFormOpen(true);
  };

  const openEdit = (item: ExperienceItem) => {
    setEditingId(item.id);
    setRole(item.role);
    setOrganization(item.organization);
    setPeriod(item.period);
    setYear(item.year);
    setLocation(item.location);
    setType(item.type);
    setDomain(item.domain);
    setIsCurrent(item.isCurrent);
    setBulletsText(item.bullets.join('\n'));
    setStackText(item.stack.join(', '));
    setDemoUrl(item.demoUrl || '');
    setQuote(item.quote || '');
    setIsFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!role.trim() || !organization.trim()) return;
    const bullets = bulletsText
      .split('\n')
      .map((b) => b.trim())
      .filter(Boolean);
    const stack = stackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const nextItem: ExperienceItem = {
      id: editingId || `exp-${Date.now()}`,
      role: role.trim(),
      organization: organization.trim(),
      period: period.trim() || String(year),
      year: Number(year) || 2027,
      location: location.trim() || 'Remote',
      type,
      domain,
      isCurrent,
      featured: true,
      bullets: bullets.length ? bullets : ['Amaliy natija va o‘lchov qo‘shildi'],
      stack: stack.length ? stack : ['React'],
      demoUrl: demoUrl.trim() || undefined,
      quote: quote.trim() || undefined,
    };

    if (editingId) {
      onUpdateExperience(nextItem);
    } else {
      onAddExperience(nextItem);
    }
    setIsFormOpen(false);
  };

  return (
    <div data-testid="section-experiences-content" className="animate-glass-in flex flex-col gap-4">
      {/* Header linked with About KPIs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Experiences
            </h1>
            <button
              type="button"
              onClick={() => onNavigateSection('about')}
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
            >
              {Math.max(15, totalProjectsCount + 12)}+ loyiha · {experiences.length} ta rol
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Har bir tajriba fe’l + aniq natija + o‘lchov formatida yozilgan.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          data-testid="exp-add-btn"
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tajriba qo‘shish</span>
        </button>
      </div>

      <CommunityExperiencePanel
        locale={locale}
        accentColor={accentColor}
        telegramConfig={telegramConfig}
        onEarnXp={onEarnXp}
        onNotifyBanner={onNotifyBanner}
      />

      {/* Portfolio & Career Roles Filters Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10">
          {EXP_TYPES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTypeFilter(item.id)}
              data-testid={`exp-filter-type-${item.id}`}
              className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                typeFilter === item.id
                  ? palette.solidBgClass
                  : 'text-slate-700 dark:text-white/75'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'Hammasi' },
              { id: 'it', label: 'Faqat IT' },
              { id: 'education', label: 'Faqat ta’lim' },
            ] as const
          ).map((dom) => (
            <button
              key={dom.id}
              type="button"
              onClick={() => setDomainFilter(dom.id)}
              data-testid={`exp-filter-domain-${dom.id}`}
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                domainFilter === dom.id
                  ? palette.solidBgClass
                  : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200'
              }`}
            >
              {dom.label}
            </button>
          ))}

          <select
            aria-label="Yil bo‘yicha filtrlash"
            value={yearFilter}
            onChange={(e) =>
              setYearFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            data-testid="exp-filter-year"
            className="min-h-[32px] rounded-full bg-white/75 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 px-3 text-xs font-semibold text-slate-900 dark:text-white"
          >
            <option value="all">Barcha yillar</option>
            {availableYears.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Add / Edit Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          data-testid="exp-form"
          className="rounded-[22px] bg-white/70 dark:bg-slate-950/60 border border-white/70 dark:border-white/15 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <input
            type="text"
            required
            placeholder="Lavozim (masalan: Frontend Intern)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            data-testid="exp-input-role"
            className="min-h-[38px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
          />
          <input
            type="text"
            required
            placeholder="Tashkilot / loyiha"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            data-testid="exp-input-org"
            className="min-h-[38px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
          />
          <input
            type="text"
            placeholder="Muddat (masalan: 2024 — 2025)"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="min-h-[38px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
          />
          <input
            type="text"
            placeholder="Joy (Toshkent / Remote)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="min-h-[38px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ExperienceType)}
            className="min-h-[38px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
          >
            <option value="internship">Internship</option>
            <option value="freelance">Freelance</option>
            <option value="leadership">Leadership</option>
            <option value="open-source">Open Source</option>
            <option value="teaching">Teaching</option>
          </select>
          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value as ExperienceDomain)}
            className="min-h-[38px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
          >
            <option value="it">IT Yo‘nalish</option>
            <option value="education">Ta’lim Yo‘nalish</option>
          </select>
          <textarea
            rows={3}
            placeholder="Har qatorda 1 ta natija (masalan: 5 ta landing page yig‘dim, konversiya +30% oshdi)"
            value={bulletsText}
            onChange={(e) => setBulletsText(e.target.value)}
            data-testid="exp-input-bullets"
            className="sm:col-span-2 rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 p-2.5 text-sm text-slate-900 dark:text-white"
          />
          <input
            type="text"
            placeholder="Stack (vergul bilan: React, Figma, Git)"
            value={stackText}
            onChange={(e) => setStackText(e.target.value)}
            className="min-h-[38px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
          />
          <input
            type="number"
            min={2020}
            max={2030}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="min-h-[38px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
          />
          <input
            type="url"
            placeholder="Demo / GitHub havolasi (ixtiyoriy)"
            value={demoUrl}
            onChange={(e) => setDemoUrl(e.target.value)}
            className="min-h-[38px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
          />
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={isCurrent}
              onChange={(e) => setIsCurrent(e.target.checked)}
            />
            <span>Hozirgi ish (badge)</span>
          </label>
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="min-h-[38px] px-4 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              data-testid="exp-submit-btn"
              className={`inline-flex items-center gap-1 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Saqlash</span>
            </button>
          </div>
        </form>
      )}

      {/* Timeline Cards Grid (Desktop 2-col with left year marker, Mobile 1-col with top chip) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {visibleList.map((item) => (
          <article
            key={item.id}
            data-testid={`exp-card-${item.id}`}
            className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col sm:flex-row gap-3.5"
          >
            {/* Desktop left timeline year rail */}
            <div className="sm:w-20 shrink-0 flex sm:flex-col items-center sm:items-start justify-between sm:justify-start gap-1 border-b sm:border-b-0 sm:border-r border-slate-900/10 dark:border-white/12 pb-2 sm:pb-0 sm:pr-3">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums ${palette.softBgClass} ${palette.textAccentClass}`}>
                {item.year}
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {item.period}
              </span>
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.isCurrent && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-700 dark:text-emerald-200">
                        Hozirgi ish
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                      {item.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`Tahrirlash: ${item.role}`}
                      className="p-1.5 rounded-full hover:bg-slate-900/10 dark:hover:bg-white/12 text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteExperience(item.id)}
                      aria-label={`O‘chirish: ${item.role}`}
                      className="p-1.5 rounded-full hover:bg-rose-500/15 text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  {item.role}
                </h2>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 flex-wrap">
                  <span>{item.organization}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    <span>{item.location}</span>
                  </span>
                </p>

                <ul className="mt-2 space-y-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {item.bullets.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${palette.solidBgClass}`} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                {item.quote && (
                  <p className="mt-2 text-[11px] italic text-slate-600 dark:text-slate-300 border-l-2 border-sky-400/50 pl-2">
                    {item.quote}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900/8 dark:border-white/10">
                <div className="flex flex-wrap gap-1">
                  {item.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                {(item.demoUrl || item.proofUrl) && (
                  <a
                    href={item.demoUrl || item.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-300 hover:underline"
                  >
                    <span>Isbot / Demo</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length > 4 && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            data-testid="exp-toggle-more"
            className="min-h-[38px] px-5 rounded-full text-xs font-semibold bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-900 dark:text-white cursor-pointer"
          >
            {showAll ? 'Kamroq ko‘rsatish' : `Yana ko‘rsatish (${filtered.length - 4} ta)`}
          </button>
        </div>
      )}
    </div>
  );
}
