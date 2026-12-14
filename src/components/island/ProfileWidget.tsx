import { Flame, LogIn, LogOut, Mail, Target, TrendingUp, User, Zap } from 'lucide-react';
import { UI_COPY, t, type Locale } from '../../utils/i18n';
import { formatProviderLabel, type MemberAccountProvider } from '../../utils/memberWelcomeEngine';
import { formatXp, getXpLevelInfo } from '../../utils/xpEngine';

interface ProfileWidgetProps {
  locale: Locale;
  isSignedIn: boolean;
  memberProfile?: {
    fullName: string;
    email: string;
    provider: MemberAccountProvider;
  } | null;
  totalXp?: number;
  xpLevel?: number;
  streakDays?: number;
  goalsAvgProgress?: number;
  onToggleSignIn: () => void;
  onOpenContactSection: () => void;
  onOpenProgressSection?: () => void;
  onOpenAboutSection?: () => void;
}

export function ProfileWidget({
  locale,
  isSignedIn,
  memberProfile,
  totalXp = 0,
  xpLevel = 1,
  streakDays = 0,
  goalsAvgProgress = 0,
  onToggleSignIn,
  onOpenContactSection,
  onOpenProgressSection,
  onOpenAboutSection,
}: ProfileWidgetProps) {
  const levelInfo = getXpLevelInfo(totalXp);

  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      data-testid="island-widget-profile"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <span
          aria-hidden="true"
          className={`flex items-center justify-center w-11 h-11 rounded-full border shrink-0 ${
            isSignedIn
              ? 'bg-sky-500/25 border-sky-300/40 text-sky-100'
              : 'bg-white/10 border-white/20 text-white/75'
          }`}
        >
          <User className="w-5 h-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className="text-sm font-semibold text-white truncate">
              {isSignedIn
                ? memberProfile?.fullName || t(UI_COPY.profile.signedInName, locale)
                : t(UI_COPY.profile.guestName, locale)}
            </p>
            <span
              data-testid="island-profile-xp-badge"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/25 border border-sky-400/35 text-[11px] font-bold text-sky-200 tabular-nums whitespace-nowrap"
            >
              <Zap className="w-3 h-3" aria-hidden="true" />
              <span>Lv {xpLevel} · {formatXp(totalXp)}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/30 text-[11px] font-semibold text-amber-200 tabular-nums whitespace-nowrap">
              <Flame className="w-3 h-3" aria-hidden="true" />
              <span>{streakDays}d</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-[11px] font-semibold text-emerald-200 tabular-nums whitespace-nowrap">
              <Target className="w-3 h-3" aria-hidden="true" />
              <span>{goalsAvgProgress}%</span>
            </span>
          </div>
          <p className="text-xs text-white/65 truncate mt-0.5">
            {isSignedIn
              ? memberProfile
                ? `${memberProfile.email} · ${formatProviderLabel(memberProfile.provider)}`
                : t(UI_COPY.profile.signedInStatus, locale)
              : t(UI_COPY.profile.guestStatus, locale)}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <div className="flex-1 max-w-[200px] h-1.5 rounded-full bg-white/12 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-[width] duration-300"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <span className="text-[10px] font-medium text-white/60 tabular-nums whitespace-nowrap">
              Lv {xpLevel + 1}: -{levelInfo.xpToNextLevel} XP
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">
        {onOpenAboutSection && (
          <button
            type="button"
            onClick={onOpenAboutSection}
            data-testid="profile-about-btn"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-full bg-white/10 hover:bg-white/18 text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>About</span>
          </button>
        )}

        {onOpenProgressSection && (
          <button
            type="button"
            onClick={onOpenProgressSection}
            data-testid="profile-progress-btn"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/30 text-xs font-semibold text-sky-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{formatXp(totalXp)}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenContactSection}
          data-testid="profile-contact-btn"
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white/12 hover:bg-white/20 text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t(UI_COPY.profile.quickContact, locale)}</span>
        </button>

        <button
          type="button"
          onClick={onToggleSignIn}
          data-testid="profile-auth-btn"
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white text-slate-950 hover:bg-white/90 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {isSignedIn ? (
            <>
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t(UI_COPY.profile.signOut, locale)}</span>
            </>
          ) : (
            <>
              <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t(UI_COPY.profile.signIn, locale)}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
