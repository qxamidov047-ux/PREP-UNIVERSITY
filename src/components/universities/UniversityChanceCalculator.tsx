import { Award, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { t, UI_COPY, type Locale } from '../../utils/i18n';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import {
  ACHIEVEMENT_OPTIONS,
  type AchievementId,
  type StudentProfile,
} from '../../utils/universityEngine';

interface UniversityChanceCalculatorProps {
  locale: Locale;
  accentColor: AccentColorId;
  profile: StudentProfile;
  onChange: (next: StudentProfile) => void;
}

export function UniversityChanceCalculator({
  locale,
  accentColor,
  profile,
  onChange,
}: UniversityChanceCalculatorProps) {
  const [expanded, setExpanded] = useState(false);
  const palette = getAccentPalette(accentColor);
  const copy = UI_COPY.universities;

  const toggleAchievement = (id: AchievementId) => {
    const exists = profile.achievements.includes(id);
    const next = exists
      ? profile.achievements.filter((a) => a !== id)
      : [...profile.achievements, id];
    onChange({ ...profile, achievements: next });
  };

  return (
    <section
      aria-label={t(copy.calcTitle, locale)}
      className="rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-3.5 sm:p-4 backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${palette.softBgClass}`}>
            <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {t(copy.calcTitle, locale)}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums truncate">
              GPA {profile.gpa.toFixed(1)} · IELTS {profile.ielts.toFixed(1)} ·{' '}
              {profile.hasSat ? `SAT ${profile.sat}` : t(copy.satMissingLabel, locale)} ·{' '}
              {profile.apCount} AP · {profile.achievements.length}{' '}
              {locale === 'uz' ? 'yutuq' : locale === 'ru' ? 'достиж.' : 'awards'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          data-testid="toggle-chance-calculator"
          className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/14 text-slate-800 dark:text-white hover:bg-slate-900/14 dark:hover:bg-white/22 cursor-pointer"
        >
          <span>{expanded ? t(copy.calcToggleHide, locale) : t(copy.calcToggleEdit, locale)}</span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <div
          data-testid="chance-calculator-panel"
          className="mt-3.5 pt-3.5 border-t border-slate-900/10 dark:border-white/12 flex flex-col gap-3.5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span className="flex justify-between tabular-nums">
                <span>{t(copy.gpaLabel, locale)}</span>
                <strong className="text-slate-900 dark:text-white">{profile.gpa.toFixed(2)}</strong>
              </span>
              <input
                type="range"
                min={2.0}
                max={4.0}
                step={0.05}
                value={profile.gpa}
                onChange={(e) => onChange({ ...profile, gpa: Number(e.target.value) })}
                data-testid="calc-gpa-range"
                className="accent-sky-500 cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span className="flex justify-between tabular-nums">
                <span>{t(copy.ieltsLabel, locale)}</span>
                <strong className="text-slate-900 dark:text-white">{profile.ielts.toFixed(1)}</strong>
              </span>
              <input
                type="range"
                min={5.0}
                max={9.0}
                step={0.5}
                value={profile.ielts}
                onChange={(e) => onChange({ ...profile, ielts: Number(e.target.value) })}
                data-testid="calc-ielts-range"
                className="accent-sky-500 cursor-pointer"
              />
            </label>

            <div className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <label className="flex flex-col gap-1">
                <span className="flex justify-between tabular-nums">
                  <span>{t(copy.satLabel, locale)}</span>
                  <strong className="text-slate-900 dark:text-white">
                    {profile.hasSat ? profile.sat : '—'}
                  </strong>
                </span>
                <input
                  type="range"
                  min={800}
                  max={1600}
                  step={10}
                  disabled={!profile.hasSat}
                  value={profile.sat}
                  onChange={(e) => onChange({ ...profile, sat: Number(e.target.value) })}
                  data-testid="calc-sat-range"
                  className="accent-sky-500 cursor-pointer disabled:opacity-40"
                />
              </label>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!profile.hasSat}
                  onChange={(e) => onChange({ ...profile, hasSat: !e.target.checked })}
                  className="rounded accent-sky-500"
                />
                <span>{t(copy.satMissingLabel, locale)}</span>
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span className="flex justify-between tabular-nums">
                <span>{t(copy.apLabel, locale)}</span>
                <strong className="text-slate-900 dark:text-white">{profile.apCount}</strong>
              </span>
              <input
                type="range"
                min={0}
                max={12}
                step={1}
                value={profile.apCount}
                onChange={(e) => onChange({ ...profile, apCount: Number(e.target.value) })}
                data-testid="calc-ap-range"
                className="accent-sky-500 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(copy.achievementsLabel, locale)}</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ACHIEVEMENT_OPTIONS.map((ach) => {
                const active = profile.achievements.includes(ach.id);
                return (
                  <button
                    key={ach.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAchievement(ach.id)}
                    data-testid={`calc-ach-${ach.id}`}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? palette.solidBgClass
                        : 'bg-slate-900/7 dark:bg-white/10 text-slate-700 dark:text-white/80 hover:bg-slate-900/12 dark:hover:bg-white/18'
                    }`}
                  >
                    {t(ach.label, locale)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
