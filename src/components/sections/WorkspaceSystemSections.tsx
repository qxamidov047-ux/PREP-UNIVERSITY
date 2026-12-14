import { BellPlus, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { SECTION_LABELS, t, type Locale } from '../../utils/i18n';
import { DEFAULT_IOS27_SETTINGS, type Ios27SettingsState } from '../../utils/iosSettingsEngine';
import type {
  IntegrationConfig,
  IntegrationId,
  PracticeSessionResult,
  StudyHubMeta,
} from '../../utils/learningHubEngine';
import type { PasscodeModalMode } from '../../utils/passcode';
import type { AboutProfile, SmartGoalItem, TimelineMilestone } from '../../utils/portfolioEngine';
import type { ActivityItem } from '../../utils/showcaseEngine';
import type { TripItem } from '../../utils/tripsGalleryEngine';
import {
  SECTIONS,
  getAccentPalette,
  type AccentColorId,
  type GlassClarity,
  type GlassTheme,
  type SectionId,
  type WallpaperId,
} from '../../utils/sections';
import { type WindStrength } from '../../utils/snowPhysics';
import { type UpgradeTierId } from '../../utils/upgradeEngine';
import type { XpWorkspaceInput, XpWorkspaceSummary } from '../../utils/xpEngine';
import { AdminModerationWorkspace } from '../admin/AdminModerationWorkspace';
import { AdminPayoutPanel } from '../admin/AdminPayoutPanel';
import { XpProgressDashboard } from '../progress/XpProgressDashboard';
import { IntegrationsSectionView } from '../system/IntegrationsSectionView';
import { Ios27SettingsPanel } from '../system/Ios27SettingsPanel';
import { UpgradeSectionView } from '../upgrade/UpgradeSectionView';

interface WorkspaceSystemProps {
  sectionId: 'upgrade' | 'integrations' | 'progress' | 'settings' | 'admin-panel';
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  theme: GlassTheme;
  onToggleTheme: () => void;
  glassClarity: GlassClarity;
  onToggleGlassClarity: () => void;
  wallpaperId: WallpaperId;
  onChangeWallpaper: (id: WallpaperId) => void;
  accentColor: AccentColorId;
  onChangeAccentColor: (id: AccentColorId) => void;
  isHapticSoundOn: boolean;
  onToggleHapticSound: () => void;
  snowEnabled?: boolean;
  onToggleSnow?: () => void;
  windStrength?: WindStrength;
  onChangeWindStrength?: (strength: WindStrength) => void;
  hasPasscode: boolean;
  onOpenPasscodeModal: (mode: PasscodeModalMode) => void;
  onNavigateSection: (id: SectionId) => void;
  // Live Progress & XP Data
  goalsCompletedCount: number;
  goalsTotalCount: number;
  studyTasksDoneCount: number;
  studyTasksTotalCount: number;
  savedUniversitiesCount: number;
  practiceCorrectCount: number;
  bookPagesRead: number;
  focusSessionsCount: number;
  xpSummary: XpWorkspaceSummary;
  onLogQuickFocusXp: () => void;
  goals: readonly SmartGoalItem[];
  practiceHistory: readonly PracticeSessionResult[];
  studyMeta: StudyHubMeta;
  aboutProfile: AboutProfile;
  totalProjectsCount: number;
  integrations: readonly IntegrationConfig[];
  onSaveIntegration: (id: IntegrationId, value: string, secondaryValue?: string) => void;
  onDisconnectIntegration: (id: IntegrationId) => void;
  // Admin Panel Controls
  hiddenSectionIds: readonly SectionId[];
  onToggleSectionVisibility: (id: SectionId) => void;
  onPushAnnouncement: (title: string) => void;
  activeUpgradeTier?: UpgradeTierId;
  onActivateUpgradeTier: (tier: UpgradeTierId) => void;
  milestones?: readonly TimelineMilestone[];
  activities?: readonly ActivityItem[];
  trips?: readonly TripItem[];
  onEarnXp?: (amount: number, reason: string) => void;
  onNotifyBanner?: (message: string) => void;
  ios27Settings?: Ios27SettingsState;
  onUpdateIos27Settings?: (
    next: Ios27SettingsState | ((prev: Ios27SettingsState) => Ios27SettingsState),
  ) => void;
  onAdjustBonusXp?: (delta: number, reason?: string) => void;
}

export function WorkspaceSystemSections({
  sectionId,
  locale,
  onChangeLocale,
  theme,
  onToggleTheme,
  glassClarity,
  onToggleGlassClarity,
  wallpaperId,
  onChangeWallpaper,
  accentColor,
  onChangeAccentColor,
  isHapticSoundOn,
  onToggleHapticSound,
  snowEnabled = true,
  onToggleSnow,
  windStrength = 'breeze',
  onChangeWindStrength,
  hasPasscode,
  onOpenPasscodeModal,
  onNavigateSection,
  goalsCompletedCount,
  goalsTotalCount,
  studyTasksDoneCount,
  studyTasksTotalCount,
  savedUniversitiesCount,
  practiceCorrectCount,
  bookPagesRead,
  focusSessionsCount,
  xpSummary,
  onLogQuickFocusXp,
  goals,
  practiceHistory,
  studyMeta,
  aboutProfile,
  totalProjectsCount,
  integrations,
  onSaveIntegration,
  onDisconnectIntegration,
  hiddenSectionIds,
  onToggleSectionVisibility,
  onPushAnnouncement,
  activeUpgradeTier = 'free',
  onActivateUpgradeTier,
  milestones,
  activities,
  trips,
  onEarnXp,
  onNotifyBanner,
  ios27Settings = DEFAULT_IOS27_SETTINGS,
  onUpdateIos27Settings,
  onAdjustBonusXp,
}: WorkspaceSystemProps) {
  const palette = getAccentPalette(accentColor);

  // Admin announcement input
  const [adminMsg, setAdminMsg] = useState('');
  const [adminFilter, setAdminFilter] = useState('');

  if (sectionId === 'upgrade') {
    return (
      <UpgradeSectionView
        locale={locale}
        accentColor={accentColor}
        activeTier={activeUpgradeTier}
        onActivateTier={onActivateUpgradeTier}
        onOpenAdminPanel={() => onNavigateSection('admin-panel')}
      />
    );
  }

  if (sectionId === 'integrations') {
    return (
      <IntegrationsSectionView
        accentColor={accentColor}
        integrations={integrations}
        onSaveIntegration={onSaveIntegration}
        onDisconnectIntegration={onDisconnectIntegration}
        milestones={milestones}
        activities={activities}
        trips={trips}
        onEarnXp={onEarnXp}
      />
    );
  }

  if (sectionId === 'progress') {
    const workspaceCounts: XpWorkspaceInput & {
      goalsTotalCount: number;
      studyTasksTotalCount: number;
    } = {
      goalsDoneCount: goalsCompletedCount,
      goalsTotalCount,
      studyTasksDoneCount,
      studyTasksTotalCount,
      practiceCorrectCount,
      bookPagesRead,
      savedUniversitiesCount,
      focusSessionsCount,
    };

    return (
      <XpProgressDashboard
        locale={locale}
        accentColor={accentColor}
        activeUpgradeTier={activeUpgradeTier}
        xpSummary={xpSummary}
        workspaceCounts={workspaceCounts}
        goals={goals}
        practiceHistory={practiceHistory}
        studyMeta={studyMeta}
        aboutProfile={aboutProfile}
        totalProjectsCount={totalProjectsCount}
        onLogQuickFocusXp={onLogQuickFocusXp}
        onNavigateSection={onNavigateSection}
      />
    );
  }

  if (sectionId === 'settings') {
    return (
      <Ios27SettingsPanel
        locale={locale}
        onChangeLocale={onChangeLocale}
        theme={theme}
        onToggleTheme={onToggleTheme}
        glassClarity={glassClarity}
        onToggleGlassClarity={onToggleGlassClarity}
        wallpaperId={wallpaperId}
        onChangeWallpaper={onChangeWallpaper}
        accentColor={accentColor}
        onChangeAccentColor={onChangeAccentColor}
        isHapticSoundOn={isHapticSoundOn}
        onToggleHapticSound={onToggleHapticSound}
        snowEnabled={snowEnabled}
        onToggleSnow={onToggleSnow}
        windStrength={windStrength}
        onChangeWindStrength={onChangeWindStrength}
        hasPasscode={hasPasscode}
        onOpenPasscodeModal={onOpenPasscodeModal}
        ios27Settings={ios27Settings}
        onUpdateIos27Settings={onUpdateIos27Settings ?? (() => {})}
        xpSummary={xpSummary}
        integrations={integrations}
        aboutProfile={aboutProfile}
        onNotifyBanner={onNotifyBanner}
      />
    );
  }

  // Admin Panel
  const handlePush = (e: FormEvent) => {
    e.preventDefault();
    if (!adminMsg.trim()) return;
    onPushAnnouncement(adminMsg.trim());
    setAdminMsg('');
  };

  const filteredSections = SECTIONS.filter((s) => {
    const q = adminFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      t(SECTION_LABELS[s.id], locale).toLowerCase().includes(q) || s.id.includes(q)
    );
  });

  const scrollToAdminBlock = (blockId: string) => {
    const el = document.getElementById(blockId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div data-testid="section-admin-panel-content" className="animate-glass-in flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
            Admin Panel
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollToAdminBlock('admin-card-payouts')}
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white hover:bg-slate-900/14 dark:hover:bg-white/18 cursor-pointer"
          >
            Karta &amp; To‘lovlar
          </button>
          <button
            type="button"
            onClick={() => scrollToAdminBlock('admin-ops-moderation')}
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white hover:bg-slate-900/14 dark:hover:bg-white/18 cursor-pointer"
          >
            Kontent &amp; Moderatsiya
          </button>
          <button
            type="button"
            onClick={() => scrollToAdminBlock('admin-live-notice')}
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white hover:bg-slate-900/14 dark:hover:bg-white/18 cursor-pointer"
          >
            Prepare to University 2027-2035
          </button>
          <button
            type="button"
            onClick={() => scrollToAdminBlock('admin-section-visibility')}
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white hover:bg-slate-900/14 dark:hover:bg-white/18 cursor-pointer"
          >
            Bo‘limlar ({SECTIONS.length - hiddenSectionIds.length}/{SECTIONS.length})
          </button>
        </div>
      </div>

      {/* Site Admin Panel: Card Payouts, Upgrade Orders, Inbox, Members & SEO */}
      <div id="admin-card-payouts" className="scroll-mt-4">
        <AdminPayoutPanel locale={locale} accentColor={accentColor} />
      </div>

      {/* Operations CRUD & Moderation Workspace */}
      <div id="admin-ops-moderation" className="scroll-mt-4">
        <AdminModerationWorkspace
          accentColor={accentColor}
          xpSummary={xpSummary}
          onEarnXp={onEarnXp}
          onAdjustBonusXp={onAdjustBonusXp}
          onNotifyBanner={onNotifyBanner}
        />
      </div>

      {/* Push Live Notification to Dynamic Island */}
      <form id="admin-live-notice" onSubmit={handlePush} className="scroll-mt-4 flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={adminMsg}
          onChange={(e) => setAdminMsg(e.target.value)}
          placeholder="Push live notice to Prepare to University 2027-2035..."
          data-testid="admin-notice-input"
          className="flex-1 min-h-[42px] rounded-full bg-white/70 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 px-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
        />
        <button
          type="submit"
          data-testid="admin-notice-submit"
          className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
        >
          <BellPlus className="w-4 h-4" aria-hidden="true" />
          <span>Publish</span>
        </button>
      </form>

      {/* Section Visibility Manager */}
      <input
        id="admin-section-visibility"
        type="search"
        value={adminFilter}
        onChange={(e) => setAdminFilter(e.target.value)}
        placeholder="Filter sections in manager..."
        className="scroll-mt-4 w-full min-h-[38px] rounded-full bg-white/60 dark:bg-slate-950/35 border border-slate-900/10 dark:border-white/14 px-4 text-xs text-slate-900 dark:text-white focus:outline-none"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[240px] overflow-y-auto pr-1">
        {filteredSections.map((sec) => {
          const isHidden = hiddenSectionIds.includes(sec.id);
          const lockedRequired = sec.id === 'asosiy' || sec.id === 'admin-panel';

          return (
            <button
              key={sec.id}
              type="button"
              disabled={lockedRequired}
              onClick={() => onToggleSectionVisibility(sec.id)}
              data-testid={`admin-vis-${sec.id}`}
              className="flex items-center justify-between gap-2 min-h-[40px] px-3 rounded-xl bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 text-xs font-medium text-slate-900 dark:text-white cursor-pointer disabled:opacity-55"
            >
              <span className="truncate">{t(SECTION_LABELS[sec.id], locale)}</span>
              {isHidden ? (
                <EyeOff className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              ) : (
                <Eye className={`w-3.5 h-3.5 shrink-0 ${palette.textAccentClass}`} aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
