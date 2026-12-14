import {
  BadgeCheck,
  Briefcase,
  Check,
  Code2,
  Download,
  Edit3,
  ExternalLink,
  Heart,
  Mail,
  Quote,
  Send,
  Sparkles,
  Target,
  User,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { t, type Locale } from '../../utils/i18n';
import {
  buildAboutCvMarkdown,
  type AboutProfile,
  type AboutStatusId,
  type ExperienceItem,
  type SmartGoalItem,
} from '../../utils/portfolioEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';

interface AboutSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  profile: AboutProfile;
  onUpdateProfile: (next: AboutProfile) => void;
  experiences: readonly ExperienceItem[];
  goals: readonly SmartGoalItem[];
  totalProjectsCount: number;
  onNavigateSection: (id: SectionId) => void;
}

const STATUS_OPTIONS: readonly { id: AboutStatusId; label: Record<Locale, string> }[] = [
  { id: 'open-to-work', label: { uz: 'Open to work', en: 'Open to work', ru: 'Open to work' } },
  { id: 'sat-prep', label: { uz: 'SAT tayyorlanmoqda', en: 'Preparing for SAT', ru: 'Готовлюсь к SAT' } },
  { id: 'freelance-open', label: { uz: 'Freelance ochiq', en: 'Open to freelance', ru: 'Открыт к фрилансу' } },
];

export function AboutSectionView({
  locale,
  accentColor,
  profile,
  onUpdateProfile,
  experiences,
  goals,
  totalProjectsCount,
  onNavigateSection,
}: AboutSectionViewProps) {
  const palette = getAccentPalette(accentColor);
  const [isEditing, setIsEditing] = useState(false);

  // Editable draft fields
  const [draftName, setDraftName] = useState(profile.fullName);
  const [draftHeadline, setDraftHeadline] = useState(profile.headline[locale]);
  const [draftBio, setDraftBio] = useState(profile.bio[locale]);
  const [draftIelts, setDraftIelts] = useState(profile.ieltsScore);
  const [draftSat, setDraftSat] = useState(profile.satScore);
  const [draftYears, setDraftYears] = useState(profile.experienceYears);
  const [draftTelegram, setDraftTelegram] = useState(profile.telegramUrl);
  const [draftGithub, setDraftGithub] = useState(profile.githubUrl);
  const [draftOg, setDraftOg] = useState(profile.ogDescription);

  const doneGoalsCount = goals.filter((g) => g.done).length;
  const goalsPct = Math.round((doneGoalsCount / Math.max(1, goals.length)) * 100);
  const ieltsPct = Math.min(100, Math.round((profile.ieltsScore / 9) * 100));
  const satPct = Math.min(100, Math.round((profile.satScore / 1600) * 100));
  const displayProjectsCount = Math.max(profile.baseProjectsCount, totalProjectsCount + 12);

  const scrollToAnchor = (anchorId: string) => {
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleStatus = (statusId: AboutStatusId) => {
    const exists = profile.statuses.includes(statusId);
    const nextStatuses = exists
      ? profile.statuses.filter((s) => s !== statusId)
      : [...profile.statuses, statusId];
    onUpdateProfile({
      ...profile,
      statuses: nextStatuses.length ? nextStatuses : [statusId],
      lastUpdated: new Date().toISOString().slice(0, 10),
    });
  };

  const handleSaveEdit = () => {
    onUpdateProfile({
      ...profile,
      fullName: draftName.trim() || profile.fullName,
      headline: { ...profile.headline, [locale]: draftHeadline.trim() || profile.headline[locale] },
      bio: { ...profile.bio, [locale]: draftBio.trim() || profile.bio[locale] },
      ieltsScore: Math.max(4, Math.min(9, Number(draftIelts) || profile.ieltsScore)),
      satScore: Math.max(400, Math.min(1600, Math.round(Number(draftSat) || profile.satScore))),
      experienceYears: Math.max(1, Math.min(30, Math.round(Number(draftYears) || profile.experienceYears))),
      telegramUrl: draftTelegram.trim() || profile.telegramUrl,
      githubUrl: draftGithub.trim() || profile.githubUrl,
      ogDescription: draftOg.trim() || profile.ogDescription,
      lastUpdated: new Date().toISOString().slice(0, 10),
    });
    setIsEditing(false);
  };

  const handleDownloadCv = () => {
    const md = buildAboutCvMarkdown(profile, experiences, goals, displayProjectsCount);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.fullName.toLowerCase().replace(/\s+/g, '-')}-cv.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const hardSkills = profile.skills.filter((s) => s.group === 'hard');
  const softSkills = profile.skills.filter((s) => s.group === 'soft');
  const toolSkills = profile.skills.filter((s) => s.group === 'tools');

  return (
    <div data-testid="section-about-content" className="animate-glass-in flex flex-col gap-5">
      {/* 7. Texnik UX: Sticky Short Bio & Anchor Strip */}
      <div
        data-testid="about-sticky-bar"
        className="sticky top-0 z-20 rounded-2xl bg-white/80 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-white/15 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shadow-sm"
      >
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={profile.avatarUrl}
            alt={profile.fullName}
            className="w-7 h-7 rounded-full object-cover shrink-0"
          />
          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
            {profile.fullName}
          </span>
          <span className="hidden sm:inline text-[11px] text-slate-500 dark:text-slate-400 truncate">
            · IELTS {profile.ieltsScore.toFixed(1)} · SAT {profile.satScore}
          </span>
        </div>

        <nav aria-label="About bo‘limi navigatsiyasi" className="flex flex-wrap items-center gap-1">
          {[
            { id: 'about-bio', label: 'Bio' },
            { id: 'about-skills', label: 'Skills' },
            { id: 'about-story', label: 'Story' },
            { id: 'about-proof', label: 'Isbot' },
          ].map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => scrollToAnchor(a.id)}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/6 hover:bg-slate-900/12 dark:bg-white/10 dark:hover:bg-white/18 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {a.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onNavigateSection('goals')}
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/6 hover:bg-slate-900/12 dark:bg-white/10 dark:hover:bg-white/18 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Goals
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('aloqa')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            Contact
          </button>
        </nav>
      </div>

      {/* 1. Birinchi taassurot (Hero Top) */}
      <section
        id="about-bio"
        className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-5 flex flex-col gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start gap-4 min-w-0">
            <div className="relative shrink-0">
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-2 border-white/70 dark:border-white/20 shadow-md"
              />
              {profile.verified && (
                <span
                  title="Tasdiqlangan profil"
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-sky-500 text-white flex items-center justify-center border-2 border-white dark:border-slate-900"
                >
                  <BadgeCheck className="w-4 h-4" aria-hidden="true" />
                </span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  {profile.fullName}
                </h1>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${palette.softBgClass} ${palette.textAccentClass}`}>
                  {profile.location}
                </span>
              </div>
              <p className="mt-0.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                {profile.headline[locale]}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200 max-w-2xl">
                {profile.bio[locale]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditing((v) => !v)}
            data-testid="about-edit-toggle"
            className="self-start inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-900 dark:text-white cursor-pointer shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isEditing ? 'Yopish' : 'Tahrirlash'}</span>
          </button>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Status:
          </span>
          {STATUS_OPTIONS.map((st) => {
            const active = profile.statuses.includes(st.id);
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => handleToggleStatus(st.id)}
                data-testid={`about-status-${st.id}`}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 min-h-[30px] px-3 rounded-full text-xs font-semibold cursor-pointer border transition-colors ${
                  active
                    ? 'bg-emerald-500/18 border-emerald-400/50 text-emerald-800 dark:text-emerald-200'
                    : 'bg-slate-900/5 dark:bg-white/8 border-transparent text-slate-500 dark:text-slate-400'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                <span>{st.label[locale]}</span>
              </button>
            );
          })}
        </div>

        {/* Primary CTAs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-900/10 dark:border-white/12">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadCv}
              data-testid="about-download-cv"
              className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>CV yuklash</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('aloqa')}
              data-testid="about-cta-contact"
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full text-xs font-semibold bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-900 dark:text-white cursor-pointer"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Contact</span>
            </button>

            <a
              href={profile.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="about-cta-telegram"
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full text-xs font-semibold bg-sky-500/15 hover:bg-sky-500/25 text-sky-700 dark:text-sky-200 border border-sky-400/30 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Telegram</span>
            </a>
          </div>

          <span data-testid="about-last-updated" className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Last updated: {profile.lastUpdated}
          </span>
        </div>

        {/* Inline Edit Drawer */}
        {isEditing && (
          <div
            data-testid="about-edit-panel"
            className="mt-2 rounded-2xl bg-slate-900/6 dark:bg-slate-950/55 border border-slate-900/10 dark:border-white/14 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Ism Familiya</span>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                data-testid="about-edit-name"
                className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 px-3 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Yo‘nalish (Headline)</span>
              <input
                type="text"
                value={draftHeadline}
                onChange={(e) => setDraftHeadline(e.target.value)}
                className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 px-3 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="sm:col-span-2 flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Qisqa Bio (2–3 jumla)</span>
              <textarea
                rows={3}
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                data-testid="about-edit-bio"
                className="rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 p-2.5 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>IELTS Bali</span>
              <input
                type="number"
                step={0.5}
                min={4}
                max={9}
                value={draftIelts}
                onChange={(e) => setDraftIelts(Number(e.target.value))}
                className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 px-3 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>SAT Bali</span>
              <input
                type="number"
                step={10}
                min={400}
                max={1600}
                value={draftSat}
                onChange={(e) => setDraftSat(Number(e.target.value))}
                className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 px-3 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Tajriba (yil)</span>
              <input
                type="number"
                min={1}
                max={30}
                value={draftYears}
                onChange={(e) => setDraftYears(Number(e.target.value))}
                className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 px-3 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Open Graph SEO tavsifi</span>
              <input
                type="text"
                value={draftOg}
                onChange={(e) => setDraftOg(e.target.value)}
                className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 px-3 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>Telegram URL</span>
              <input
                type="url"
                value={draftTelegram}
                onChange={(e) => setDraftTelegram(e.target.value)}
                className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 px-3 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>GitHub URL</span>
              <input
                type="url"
                value={draftGithub}
                onChange={(e) => setDraftGithub(e.target.value)}
                className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 px-3 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleSaveEdit}
                data-testid="about-edit-save"
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Saqlash</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 2. Aniq raqamlar (KPI + Donuts) */}
      <section aria-label="Aniq raqamlar" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            id: 'projects',
            label: 'Loyihalar soni',
            value: `${displayProjectsCount}+`,
            pct: Math.min(100, Math.round((displayProjectsCount / 20) * 100)),
            sub: `${experiences.length} ta tajriba · sinxron`,
            action: () => onNavigateSection('loyihalar'),
          },
          {
            id: 'ielts',
            label: 'IELTS Academic',
            value: profile.ieltsScore.toFixed(1),
            pct: ieltsPct,
            sub: 'C1/C2 · British Council',
            action: () => onNavigateSection('ielts'),
          },
          {
            id: 'sat',
            label: 'Digital SAT',
            value: `${profile.satScore}`,
            pct: satPct,
            sub: 'Maqsad: 1500+ (Goals)',
            action: () => onNavigateSection('sat'),
          },
          {
            id: 'goals',
            label: `Tajriba · ${profile.experienceYears}+ yil`,
            value: `${doneGoalsCount}/${goals.length}`,
            pct: goalsPct,
            sub: `Maqsadlar ${goalsPct}% bajarildi`,
            action: () => onNavigateSection('goals'),
          },
        ].map((kpi) => {
          const r = 18;
          const circ = 2 * Math.PI * r;
          const dashOffset = circ * (1 - kpi.pct / 100);
          return (
            <button
              key={kpi.id}
              type="button"
              onClick={kpi.action}
              data-testid={`about-kpi-${kpi.id}`}
              className="text-left rounded-[20px] bg-white/55 hover:bg-white/75 dark:bg-white/7 dark:hover:bg-white/11 border border-white/60 dark:border-white/12 p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs text-slate-600 dark:text-slate-300">{kpi.label}</p>
                <p className={`mt-1 text-2xl font-extrabold tabular-nums ${palette.textAccentClass}`}>
                  {kpi.value}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {kpi.sub}
                </p>
              </div>
              <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0 -rotate-90" aria-hidden="true">
                <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(148,163,184,0.25)" strokeWidth="4.5" />
                <circle
                  cx="24"
                  cy="24"
                  r={r}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={dashOffset}
                  className={palette.textAccentClass}
                />
              </svg>
            </button>
          );
        })}
      </section>

      {/* 3. Hikoya (Story) + Muammo->Yechim->Natija */}
      <section
        id="about-story"
        className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <span>Mening Hikoyam va Yo‘lim</span>
          </h2>
          <button
            type="button"
            onClick={() => onNavigateSection('timeline')}
            className="text-xs font-semibold text-sky-600 dark:text-sky-300 hover:underline cursor-pointer"
          >
            To‘liq Timeline →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {profile.storySteps.map((step) => (
            <div
              key={step.year}
              className="rounded-2xl bg-white/60 dark:bg-slate-950/35 border border-white/60 dark:border-white/10 p-3.5"
            >
              <span className={`text-xs font-bold tabular-nums ${palette.textAccentClass}`}>{step.year}</span>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                {step.title[locale]}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {step.detail[locale]}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl bg-slate-900/5 dark:bg-white/5 p-3.5">
          <div>
            <p className="text-[11px] font-bold uppercase text-rose-500">Muammo</p>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">{profile.caseStudy.problem[locale]}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-sky-500">Yechim</p>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">{profile.caseStudy.solution[locale]}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-emerald-500">Natija</p>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">{profile.caseStudy.result[locale]}</p>
          </div>
        </div>

        <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <strong className="text-slate-900 dark:text-white">Nima uchun IT va Ta’lim? </strong>
          {profile.whyItEducation[locale]}
        </p>
      </section>

      {/* 4. Ko‘nikmalar (Hard / Soft / Tools with % & level) */}
      <section id="about-skills" className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {[
          { title: 'Hard Skills', icon: Code2, items: hardSkills },
          { title: 'Soft Skills', icon: User, items: softSkills },
          { title: 'Tools & Stack', icon: Wrench, items: toolSkills },
        ].map((group) => {
          const Icon = group.icon;
          return (
            <div
              key={group.title}
              className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-3"
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{group.title}</h2>
              </div>
              <div className="flex flex-col gap-2.5">
                {group.items.map((sk) => (
                  <div key={sk.id} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-900 dark:text-white">{sk.name}</span>
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                        {sk.levelLabel} · {sk.percent}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${palette.solidBgClass}`}
                        style={{ width: `${sk.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* 5. Ijtimoiy isbot + Featured Project */}
      <section
        id="about-proof"
        className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Quote className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <span>Ijtimoiy Isbot va Featured Loyiha</span>
          </h2>
          <div className="flex items-center gap-2">
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white"
            >
              <span>GitHub</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => onNavigateSection('certificates')}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              <span>Sertifikatlar</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {profile.testimonials.map((q) => (
            <blockquote
              key={q.id}
              className="rounded-2xl bg-white/60 dark:bg-slate-950/35 border border-white/60 dark:border-white/10 p-3.5 flex flex-col justify-between gap-2"
            >
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">{q.quote[locale]}</p>
              <footer className="text-[11px] font-semibold text-slate-900 dark:text-white">
                {q.author} · <span className="text-slate-500 dark:text-slate-400">{q.role[locale]}</span>
              </footer>
            </blockquote>
          ))}
        </div>

        {/* Featured Project Banner */}
        <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 border border-white/50 dark:border-white/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className={`text-[11px] font-bold uppercase ${palette.textAccentClass}`}>
              Featured Project
            </span>
            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Prepare to University 2027-2035 & AI Project Architect
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Top 2000 universitetlar, 250 davlat ensiklopediyasi, XP tizimi va 400+ shablonli AI konstruktor.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateSection('loyihalar')}
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              Projects da ko‘rish
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('experiences')}
              className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-900 dark:text-white cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tajribalar</span>
            </button>
          </div>
        </div>
      </section>

      {/* 6. Shaxsiylik + Open Graph SEO preview */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4">
          <p className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Heart className={`w-3.5 h-3.5 ${palette.textAccentClass}`} aria-hidden="true" />
            <span>Qiziqishlar</span>
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {profile.interests.map((item) => (
              <span
                key={item.uz}
                className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-900/6 dark:bg-white/10 text-slate-800 dark:text-slate-200"
              >
                {item[locale]}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4">
          <p className="text-xs font-semibold text-slate-900 dark:text-white">Kundalik rejim</p>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
            {profile.dailyRoutine.map((line) => (
              <li key={line.uz}>• {line[locale]}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Target className={`w-3.5 h-3.5 ${palette.textAccentClass}`} aria-hidden="true" />
              <span>3 ta Qadriyat</span>
            </p>
            <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
              {profile.values.map((val, idx) => (
                <li key={val.uz}>{idx + 1}. {val[locale]}</li>
              ))}
            </ul>
          </div>
          <p className="pt-2 border-t border-slate-900/10 dark:border-white/10 text-[11px] text-slate-500 dark:text-slate-400">
            OG: {profile.ogDescription}
          </p>
        </div>
      </section>
    </div>
  );
}
