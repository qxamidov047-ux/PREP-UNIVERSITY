import { Check, Copy, Plus, Snowflake, Sparkles, Trash2, Volume2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { UI_COPY, t, type Locale } from '../utils/i18n';
import {
  HOLIDAY_GARLAND_THEMES,
  WISH_PRESETS_2027,
  computeCountdownTo2027,
  type HolidayGarlandTheme,
  type HolidayGoalItem,
} from '../utils/topBarTelemetry';

interface HolidayPopoverProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
  garlandTheme: HolidayGarlandTheme;
  onChangeGarlandTheme: (theme: HolidayGarlandTheme) => void;
  goals2027: readonly HolidayGoalItem[];
  onToggleGoal2027: (id: string) => void;
  onAddGoal2027: (text: string) => void;
  onDeleteGoal2027: (id: string) => void;
  onTriggerSnowburst: () => void;
  onPlayChime: () => void;
}

export function HolidayPopover({
  locale,
  isOpen,
  onClose,
  garlandTheme,
  onChangeGarlandTheme,
  goals2027,
  onToggleGoal2027,
  onAddGoal2027,
  onDeleteGoal2027,
  onTriggerSnowburst,
  onPlayChime,
}: HolidayPopoverProps) {
  const [now, setNow] = useState(() => new Date());
  const [wishIdx, setWishIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [goalInput, setGoalInput] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [isOpen]);

  if (!isOpen) return null;

  const countdown = computeCountdownTo2027(now);
  const activeWish = WISH_PRESETS_2027[wishIdx % WISH_PRESETS_2027.length];

  const handleCopyWish = () => {
    const text = `Happy New Year 2027! ${activeWish[locale]}`;
    try {
      void navigator.clipboard?.writeText(text);
    } catch {
      // ignore clipboard restrictions
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmitGoal = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = goalInput.trim();
    if (!trimmed) return;
    onAddGoal2027(trimmed);
    setGoalInput('');
  };

  return (
    <div
      role="dialog"
      aria-label="Happy New Year 2027"
      data-testid="holiday-popover-panel"
      className="liquid-glass-shell animate-glass-in absolute right-1.5 sm:right-3 top-[40px] z-50 w-[min(358px,calc(100vw-1.5rem))] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-[28px] bg-gradient-to-b from-slate-900/95 via-slate-950/96 to-[#070a10] text-white border border-amber-200/24 p-4 shadow-[0_28px_72px_rgba(0,0,0,0.72)] flex flex-col gap-3"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center justify-center w-9 h-9 rounded-2xl bg-amber-400/15 border border-amber-200/25 text-amber-200 shrink-0">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight text-white">Happy New Year 2027</p>
            <p className="text-[11px] text-amber-200/80 tabular-nums">
              {countdown.isNewYearReached
                ? t({ uz: '2027-yil muborak bo‘lsin!', en: 'Welcome to 2027!', ru: 'С Новым 2027 годом!' }, locale)
                : t(
                    {
                      uz: `2027-yil arafasi · ${countdown.progressPct}% bosqich`,
                      en: `2027 Horizon · ${countdown.progressPct}% ready`,
                      ru: `К 2027 году · ${countdown.progressPct}% путь`,
                    },
                    locale,
                  )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          data-testid="holiday-popover-close"
          aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
          className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* 1. Live Countdown to 2027 */}
      <div className="rounded-2xl bg-white/6 border border-white/10 p-3 flex flex-col gap-2">
        <div className="grid grid-cols-4 gap-1.5 text-center tabular-nums">
          {[
            { val: countdown.days, label: t({ uz: 'Kun', en: 'Days', ru: 'Дн' }, locale) },
            { val: countdown.hours, label: t({ uz: 'Soat', en: 'Hrs', ru: 'Ч' }, locale) },
            { val: countdown.minutes, label: t({ uz: 'Daq', en: 'Min', ru: 'Мин' }, locale) },
            { val: countdown.seconds, label: t({ uz: 'Son', en: 'Sec', ru: 'Сек' }, locale) },
          ].map((slot) => (
            <div key={slot.label} className="rounded-xl bg-white/6 py-1.5 px-1">
              <p className="text-base font-bold text-amber-100 leading-tight">
                {String(slot.val).padStart(2, '0')}
              </p>
              <p className="text-[10px] text-white/60 mt-0.5">{slot.label}</p>
            </div>
          ))}
        </div>
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300 transition-[width] duration-500"
            style={{ width: `${countdown.progressPct}%` }}
          />
        </div>
      </div>

      {/* 2. Garland Palette Selector (syncs Top Pine Branches & Pill) */}
      <div className="flex flex-col gap-1.5">
        <p className="text-[11px] font-medium text-white/65">
          {t({ uz: 'Archa va bezak uslubi', en: 'Garland & Pine Style', ru: 'Стиль гирлянды и ёлки' }, locale)}
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {HOLIDAY_GARLAND_THEMES.map((item) => {
            const active = item.id === garlandTheme;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeGarlandTheme(item.id)}
                data-testid={`holiday-theme-${item.id}`}
                aria-pressed={active}
                style={active ? { borderColor: item.swatches[0] } : undefined}
                className={`flex items-center justify-between gap-2 min-h-[34px] px-2.5 rounded-xl border text-[11px] font-medium cursor-pointer transition-colors ${
                  active
                    ? 'bg-white/20 text-white shadow-sm'
                    : 'bg-white/6 border-white/10 text-white/75 hover:bg-white/12'
                }`}
              >
                <span className="truncate">{t(item.label, locale)}</span>
                <span className="inline-flex items-center gap-0.5 shrink-0" aria-hidden="true">
                  {item.swatches.map((hex, i) => (
                    <span
                      key={i}
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Interactive Snowburst & Crystalline Chime */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onTriggerSnowburst}
          data-testid="holiday-snowburst-btn"
          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-300/30 text-xs font-medium text-sky-100 cursor-pointer transition-colors"
        >
          <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t({ uz: 'Qor bo‘roni 2027', en: 'Snowburst', ru: 'Снегопад' }, locale)}</span>
        </button>

        <button
          type="button"
          onClick={onPlayChime}
          data-testid="holiday-chime-btn"
          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-amber-400/18 hover:bg-amber-400/28 border border-amber-300/30 text-xs font-medium text-amber-100 cursor-pointer transition-colors"
        >
          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t({ uz: 'Bayram qo‘ng‘irog‘i', en: 'Winter Chime', ru: 'Звон курантов' }, locale)}</span>
        </button>
      </div>

      {/* 4. 2027 Resolutions Quick Tracker */}
      <div className="flex flex-col gap-1.5 rounded-2xl bg-white/6 border border-white/10 p-2.5">
        <p className="text-[11px] font-medium text-white/70 px-0.5">
          {t({ uz: '2027-yil maqsadlarim', en: '2027 Resolutions', ru: 'Цели на 2027 год' }, locale)}
        </p>
        <ul className="flex flex-col gap-1 max-h-[112px] overflow-y-auto">
          {goals2027.map((g) => (
            <li key={g.id} className="flex items-center justify-between gap-2 px-1.5 py-1 rounded-lg hover:bg-white/6">
              <button
                type="button"
                onClick={() => onToggleGoal2027(g.id)}
                className="flex items-center gap-2 text-left text-xs min-w-0 flex-1 cursor-pointer"
              >
                <span
                  className={`inline-flex items-center justify-center w-4 h-4 rounded-md border shrink-0 ${
                    g.done
                      ? 'bg-emerald-400 border-emerald-300 text-slate-950'
                      : 'border-white/30 text-transparent'
                  }`}
                >
                  <Check className="w-2.5 h-2.5" aria-hidden="true" />
                </span>
                <span className={`truncate ${g.done ? 'line-through text-white/50' : 'text-white/90'}`}>
                  {g.text}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteGoal2027(g.id)}
                aria-label={`Delete ${g.text}`}
                className="text-white/40 hover:text-rose-300 p-1 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={handleSubmitGoal} className="flex items-center gap-1.5 pt-1">
          <input
            type="text"
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            placeholder={t({ uz: '2027 maqsad qo‘shish...', en: 'Add 2027 resolution...', ru: 'Добавить цель 2027...' }, locale)}
            data-testid="holiday-goal-input"
            className="flex-1 min-w-0 min-h-[32px] px-2.5 rounded-xl bg-white/8 border border-white/12 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-amber-300/60"
          />
          <button
            type="submit"
            data-testid="holiday-goal-add"
            aria-label="Add 2027 goal"
            className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-amber-300 text-slate-950 hover:bg-amber-200 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </form>
      </div>

      {/* 5. 2027 Greeting Card & Copy */}
      <div className="rounded-2xl bg-white/6 border border-white/10 p-2.5 flex flex-col gap-2">
        <p className="text-xs text-white/85 leading-relaxed">{activeWish[locale]}</p>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setWishIdx((i) => i + 1)}
            data-testid="holiday-next-wish-btn"
            className="text-[11px] font-medium text-amber-200 hover:text-amber-100 cursor-pointer"
          >
            {t({ uz: 'Boshqa tilak →', en: 'Next wish →', ru: 'Другое пожелание →' }, locale)}
          </button>
          <button
            type="button"
            onClick={handleCopyWish}
            data-testid="holiday-copy-wish-btn"
            className="inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-full bg-white/10 hover:bg-white/18 text-[11px] font-medium text-white cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? t({ uz: 'Nusxalandi', en: 'Copied', ru: 'Скопировано' }, locale) : t({ uz: 'Nusxalash', en: 'Copy card', ru: 'Копировать' }, locale)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
