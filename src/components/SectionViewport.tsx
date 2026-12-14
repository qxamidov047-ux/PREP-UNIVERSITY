import type { TelegramNotifyConfig } from '../utils/communityExperienceEngine';
import type { Locale } from '../utils/i18n';
import type { PasscodeModalMode } from '../utils/passcode';
import type {
  AccentColorId,
  GlassClarity,
  GlassTheme,
  SectionDefinition,
  SectionId,
  WallpaperId,
} from '../utils/sections';
import type { MemberAccountProvider } from '../utils/memberWelcomeEngine';
import type { AiProjectBrief } from '../utils/aiProjectEngine';
import type {
  AboutProfile,
  ExperienceItem,
  SmartGoalItem,
  TimelineMilestone,
} from '../utils/portfolioEngine';
import type {
  ActivityItem,
  CertificateItem,
  GalleryMediaItem,
  TestimonialItem,
} from '../utils/showcaseEngine';
import type { TripItem, TripPhotoItem } from '../utils/tripsGalleryEngine';
import type {
  ActiveRecallItem,
  IntegrationConfig,
  IntegrationId,
  MistakeEntry,
  PracticeSessionResult,
  ResourceItem,
  StudyHubMeta,
  StudySubject,
} from '../utils/learningHubEngine';
import type { UpgradeTierId } from '../utils/upgradeEngine';
import type { WindStrength } from '../utils/snowPhysics';
import type { XpWorkspaceSummary } from '../utils/xpEngine';
import type { Ios27SettingsState } from '../utils/iosSettingsEngine';
import { ContactSection } from './sections/ContactSection';
import { GallerySection } from './sections/GallerySection';
import { GlobalSections } from './sections/GlobalSections';
import { HomeSection } from './sections/HomeSection';
import { MediaLifeSections, type BookShelfItem } from './sections/MediaLifeSections';
import { ProfilePortfolioSections } from './sections/ProfilePortfolioSections';
import { ProjectsSection } from './sections/ProjectsSection';
import { StudyExamsSections, type StudyTask } from './sections/StudyExamsSections';
import { WorkspaceSystemSections } from './sections/WorkspaceSystemSections';

interface SectionViewportProps {
  activeSection: SectionDefinition;
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  theme: GlassTheme;
  onToggleTheme: () => void;
  glassClarity: GlassClarity;
  onToggleGlassClarity: () => void;
  accentColor: AccentColorId;
  wallpaperId: WallpaperId;
  onChangeWallpaper: (id: WallpaperId) => void;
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
  onOpenLockScreen: () => void;
  onOpenTools: () => void;
  onOpenDynamicIsland: () => void;
  memberProfile?: {
    fullName: string;
    email: string;
    provider: MemberAccountProvider;
  } | null;
  onOpenJoinModal: () => void;
  // Shared Workspace State
  aboutProfile: AboutProfile;
  onUpdateAboutProfile: (next: AboutProfile) => void;
  experiences: readonly ExperienceItem[];
  onAddExperience: (item: ExperienceItem) => void;
  onUpdateExperience: (item: ExperienceItem) => void;
  onDeleteExperience: (id: string) => void;
  goals: readonly SmartGoalItem[];
  onToggleGoal: (id: string) => void;
  onAddGoal: (goal: SmartGoalItem) => void;
  onUpdateGoal: (goal: SmartGoalItem) => void;
  onDeleteGoal: (id: string) => void;
  milestones: readonly TimelineMilestone[];
  onAddMilestone: (m: TimelineMilestone) => void;
  onUpdateMilestone: (m: TimelineMilestone) => void;
  onDeleteMilestone: (id: string) => void;
  certificates: readonly CertificateItem[];
  onAddCertificate: (cert: CertificateItem) => void;
  onUpdateCertificate?: (cert: CertificateItem) => void;
  onDeleteCertificate: (id: string) => void;
  telegramConfig?: TelegramNotifyConfig;
  onEarnXp?: (amount: number, reason: string) => void;
  onNotifyBanner?: (message: string) => void;
  activities: readonly ActivityItem[];
  onToggleActivityActive: (id: string) => void;
  onAddActivity: (item: ActivityItem) => void;
  onDeleteActivity: (id: string) => void;
  testimonials: readonly TestimonialItem[];
  onAddTestimonial: (item: TestimonialItem) => void;
  onUpdateTestimonial?: (item: TestimonialItem) => void;
  onDeleteTestimonial?: (id: string) => void;
  onToggleFeaturedTestimonial?: (id: string) => void;
  trips: readonly TripItem[];
  onAddTrip: (trip: TripItem) => void;
  onUpdateTrip: (trip: TripItem) => void;
  onDeleteTrip: (id: string) => void;
  onToggleJoinTrip: (id: string) => void;
  onTogglePackingItem: (tripId: string, itemId: string) => void;
  onAddPhotosToTrip: (tripId: string, photos: readonly TripPhotoItem[]) => void;
  onRemovePhotoFromTrip: (tripId: string, photoId: string) => void;
  syncedTripMedia?: readonly GalleryMediaItem[];
  projects: readonly AiProjectBrief[];
  onSaveProject: (brief: AiProjectBrief, isEdit?: boolean) => void;
  onToggleProjectFavorite: (id: string) => void;
  onCycleProjectStatus: (id: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  books: readonly BookShelfItem[];
  onAdvanceBook: (id: string) => void;
  studyTasks: readonly StudyTask[];
  onToggleStudyTask: (id: string) => void;
  onAddStudyTask: (title: string, subject?: StudySubject, sourceResourceId?: string) => void;
  onDeleteStudyTask: (id: string) => void;
  studyMeta: StudyHubMeta;
  onUpdateStudyMeta: (next: StudyHubMeta) => void;
  recallItems: readonly ActiveRecallItem[];
  onToggleRecallItem: (id: string) => void;
  onCompletePomodoroFocus: () => void;
  practiceCorrect: number;
  onRecordPracticeAnswer: (isCorrect: boolean) => void;
  practiceHistory: readonly PracticeSessionResult[];
  onSavePracticeSession: (result: PracticeSessionResult) => void;
  mistakes: readonly MistakeEntry[];
  onAddMistake: (entry: MistakeEntry) => void;
  onToggleMistakeReviewed: (id: string) => void;
  resources: readonly ResourceItem[];
  savedResourceIds: readonly string[];
  onToggleSaveResource: (id: string) => void;
  onAddResource: (item: ResourceItem) => void;
  onUpdateResource?: (item: ResourceItem) => void;
  onDeleteResource?: (id: string) => void;
  integrations: readonly IntegrationConfig[];
  onSaveIntegration: (id: IntegrationId, value: string, secondaryValue?: string) => void;
  onDisconnectIntegration: (id: IntegrationId) => void;
  savedUniversityIds: readonly string[];
  onToggleSaveUniversity: (id: string) => void;
  hiddenSectionIds: readonly SectionId[];
  onToggleSectionVisibility: (id: SectionId) => void;
  onPushAnnouncement: (title: string) => void;
  activeUpgradeTier?: UpgradeTierId;
  onActivateUpgradeTier: (tier: UpgradeTierId) => void;
  focusSessionsCount: number;
  xpSummary: XpWorkspaceSummary;
  onLogQuickFocusXp: () => void;
  ios27Settings?: Ios27SettingsState;
  onUpdateIos27Settings?: (
    next: Ios27SettingsState | ((prev: Ios27SettingsState) => Ios27SettingsState),
  ) => void;
  onAdjustBonusXp?: (delta: number, reason?: string) => void;
}

export function SectionViewport({
  activeSection,
  locale,
  onChangeLocale,
  theme,
  onToggleTheme,
  glassClarity,
  onToggleGlassClarity,
  accentColor,
  wallpaperId,
  onChangeWallpaper,
  onChangeAccentColor,
  isHapticSoundOn,
  onToggleHapticSound,
  snowEnabled,
  onToggleSnow,
  windStrength,
  onChangeWindStrength,
  hasPasscode,
  onOpenPasscodeModal,
  onNavigateSection,
  onOpenLockScreen,
  onOpenTools,
  onOpenDynamicIsland,
  memberProfile,
  onOpenJoinModal,
  aboutProfile,
  onUpdateAboutProfile,
  experiences,
  onAddExperience,
  onUpdateExperience,
  onDeleteExperience,
  goals,
  onToggleGoal,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  milestones,
  onAddMilestone,
  onUpdateMilestone,
  onDeleteMilestone,
  certificates,
  onAddCertificate,
  onUpdateCertificate,
  onDeleteCertificate,
  telegramConfig,
  onEarnXp,
  onNotifyBanner,
  activities,
  onToggleActivityActive,
  onAddActivity,
  onDeleteActivity,
  testimonials,
  onAddTestimonial,
  onUpdateTestimonial,
  onDeleteTestimonial,
  onToggleFeaturedTestimonial,
  trips,
  onAddTrip,
  onUpdateTrip,
  onDeleteTrip,
  onToggleJoinTrip,
  onTogglePackingItem,
  onAddPhotosToTrip,
  onRemovePhotoFromTrip,
  syncedTripMedia = [],
  projects,
  onSaveProject,
  onToggleProjectFavorite,
  onCycleProjectStatus,
  onDuplicateProject,
  onDeleteProject,
  books,
  onAdvanceBook,
  studyTasks,
  onToggleStudyTask,
  onAddStudyTask,
  onDeleteStudyTask,
  studyMeta,
  onUpdateStudyMeta,
  recallItems,
  onToggleRecallItem,
  onCompletePomodoroFocus,
  practiceCorrect,
  onRecordPracticeAnswer,
  practiceHistory,
  onSavePracticeSession,
  mistakes,
  onAddMistake,
  onToggleMistakeReviewed,
  resources,
  savedResourceIds,
  onToggleSaveResource,
  onAddResource,
  onUpdateResource,
  onDeleteResource,
  integrations,
  onSaveIntegration,
  onDisconnectIntegration,
  savedUniversityIds,
  onToggleSaveUniversity,
  hiddenSectionIds,
  onToggleSectionVisibility,
  onPushAnnouncement,
  activeUpgradeTier = 'free',
  onActivateUpgradeTier,
  focusSessionsCount,
  xpSummary,
  onLogQuickFocusXp,
  ios27Settings,
  onUpdateIos27Settings,
  onAdjustBonusXp,
}: SectionViewportProps) {
  const panelSurfaceClass =
    glassClarity === 'clear'
      ? 'bg-white/48 dark:bg-slate-950/34 border-white/60 dark:border-white/15'
      : 'bg-white/76 dark:bg-slate-950/64 border-white/75 dark:border-white/22';

  const id = activeSection.id;

  const isProfilePortfolio =
    id === 'about' ||
    id === 'experiences' ||
    id === 'goals' ||
    id === 'timeline' ||
    id === 'certificates';

  const isMediaLife =
    id === 'articles' ||
    id === 'books' ||
    id === 'news' ||
    id === 'activities' ||
    id === 'testimonials' ||
    id === 'trips';

  const isStudyExams =
    id === 'study-hub' ||
    id === 'practice-lab' ||
    id === 'resources-hub' ||
    id === 'ielts' ||
    id === 'sat' ||
    id === 'cefr' ||
    id === 'languages' ||
    id === 'ap' ||
    id === 'math' ||
    id === 'science';

  const isGlobal = id === 'universities' || id === 'flags-countries';

  const isWorkspaceSystem =
    id === 'upgrade' ||
    id === 'integrations' ||
    id === 'progress' ||
    id === 'settings' ||
    id === 'admin-panel';

  return (
    <main className="flex-1 flex flex-col min-h-[380px] sm:min-h-[460px] w-full">
      <section
        id={`panel-${id}`}
        role="tabpanel"
        aria-labelledby={`tab-${id}`}
        data-testid="section-viewport"
        data-active-section={id}
        className={`liquid-glass-panel relative flex-1 flex flex-col justify-start w-full rounded-[28px] sm:rounded-[34px] border p-5 sm:p-7 overflow-hidden transition-colors duration-300 ${panelSurfaceClass}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white/30 to-transparent dark:from-white/8 dark:to-transparent"
        />

        <div key={`${id}-${locale}`} className="animate-section-enter relative z-10 w-full">
          {id === 'asosiy' && (
            <HomeSection
              locale={locale}
              accentColor={accentColor}
              wallpaperId={wallpaperId}
              memberProfile={memberProfile}
              onOpenJoinModal={onOpenJoinModal}
              onChangeWallpaper={onChangeWallpaper}
              onChangeAccentColor={onChangeAccentColor}
              onNavigateSection={onNavigateSection}
              onOpenLockScreen={onOpenLockScreen}
              onOpenTools={onOpenTools}
              onOpenDynamicIsland={onOpenDynamicIsland}
            />
          )}

          {id === 'loyihalar' && (
            <ProjectsSection
              locale={locale}
              accentColor={accentColor}
              projects={projects}
              onSaveProject={onSaveProject}
              onToggleFavorite={onToggleProjectFavorite}
              onCycleStatus={onCycleProjectStatus}
              onDuplicateProject={onDuplicateProject}
              onDeleteProject={onDeleteProject}
            />
          )}

          {id === 'galereya' && (
            <GallerySection
              locale={locale}
              accentColor={accentColor}
              syncedTripMedia={syncedTripMedia}
            />
          )}

          {id === 'aloqa' && (
            <ContactSection locale={locale} accentColor={accentColor} onEarnXp={onEarnXp} />
          )}

          {isProfilePortfolio && (
            <ProfilePortfolioSections
              sectionId={id}
              locale={locale}
              accentColor={accentColor}
              aboutProfile={aboutProfile}
              onUpdateAboutProfile={onUpdateAboutProfile}
              experiences={experiences}
              onAddExperience={onAddExperience}
              onUpdateExperience={onUpdateExperience}
              onDeleteExperience={onDeleteExperience}
              goals={goals}
              onToggleGoal={onToggleGoal}
              onAddGoal={onAddGoal}
              onUpdateGoal={onUpdateGoal}
              onDeleteGoal={onDeleteGoal}
              milestones={milestones}
              onAddMilestone={onAddMilestone}
              onUpdateMilestone={onUpdateMilestone}
              onDeleteMilestone={onDeleteMilestone}
              certificates={certificates}
              onAddCertificate={onAddCertificate}
              onUpdateCertificate={onUpdateCertificate}
              onDeleteCertificate={onDeleteCertificate}
              totalProjectsCount={projects.length}
              onNavigateSection={onNavigateSection}
              telegramConfig={telegramConfig}
              onEarnXp={onEarnXp}
              onNotifyBanner={onNotifyBanner}
            />
          )}

          {isMediaLife && (
            <MediaLifeSections
              sectionId={id}
              locale={locale}
              accentColor={accentColor}
              books={books}
              onAdvanceBook={onAdvanceBook}
              activities={activities}
              experiences={experiences}
              onToggleActivityActive={onToggleActivityActive}
              onAddActivity={onAddActivity}
              onDeleteActivity={onDeleteActivity}
              testimonials={testimonials}
              onAddTestimonial={onAddTestimonial}
              onUpdateTestimonial={onUpdateTestimonial}
              onDeleteTestimonial={onDeleteTestimonial}
              onToggleFeaturedTestimonial={onToggleFeaturedTestimonial}
              trips={trips}
              onAddTrip={onAddTrip}
              onUpdateTrip={onUpdateTrip}
              onDeleteTrip={onDeleteTrip}
              onToggleJoinTrip={onToggleJoinTrip}
              onTogglePackingItem={onTogglePackingItem}
              onAddPhotosToTrip={onAddPhotosToTrip}
              onRemovePhotoFromTrip={onRemovePhotoFromTrip}
              onNavigateSection={onNavigateSection}
              onEarnXp={onEarnXp}
              onNotifyBanner={onNotifyBanner}
            />
          )}

          {isStudyExams && (
            <StudyExamsSections
              sectionId={id}
              locale={locale}
              accentColor={accentColor}
              studyTasks={studyTasks}
              onToggleStudyTask={onToggleStudyTask}
              onAddStudyTask={onAddStudyTask}
              onDeleteStudyTask={onDeleteStudyTask}
              goals={goals}
              milestones={milestones}
              certificates={certificates}
              activities={activities}
              books={books}
              studyMeta={studyMeta}
              onUpdateStudyMeta={onUpdateStudyMeta}
              recallItems={recallItems}
              onToggleRecallItem={onToggleRecallItem}
              onCompletePomodoroFocus={onCompletePomodoroFocus}
              practiceCorrect={practiceCorrect}
              onRecordPracticeAnswer={onRecordPracticeAnswer}
              practiceHistory={practiceHistory}
              onSavePracticeSession={onSavePracticeSession}
              mistakes={mistakes}
              onAddMistake={onAddMistake}
              onToggleMistakeReviewed={onToggleMistakeReviewed}
              resources={resources}
              savedResourceIds={savedResourceIds}
              onToggleSaveResource={onToggleSaveResource}
              onAddResource={onAddResource}
              onUpdateResource={onUpdateResource}
              onDeleteResource={onDeleteResource}
              onEarnXp={onEarnXp}
              totalXp={xpSummary.totalXp}
              xpMultiplier={xpSummary.multiplier}
              onNavigateSection={onNavigateSection}
            />
          )}

          {isGlobal && (
            <GlobalSections
              sectionId={id}
              locale={locale}
              accentColor={accentColor}
              savedUniversityIds={savedUniversityIds}
              onToggleSaveUniversity={onToggleSaveUniversity}
            />
          )}

          {isWorkspaceSystem && (
            <WorkspaceSystemSections
              sectionId={id}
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
              onNavigateSection={onNavigateSection}
              goalsCompletedCount={goals.filter((g) => g.done).length}
              goalsTotalCount={goals.length}
              studyTasksDoneCount={studyTasks.filter((t) => t.done).length}
              studyTasksTotalCount={studyTasks.length}
              savedUniversitiesCount={savedUniversityIds.length}
              practiceCorrectCount={practiceCorrect}
              bookPagesRead={books.reduce((sum, b) => sum + b.readPages, 0)}
              focusSessionsCount={focusSessionsCount}
              xpSummary={xpSummary}
              onLogQuickFocusXp={onLogQuickFocusXp}
              goals={goals}
              practiceHistory={practiceHistory}
              studyMeta={studyMeta}
              aboutProfile={aboutProfile}
              totalProjectsCount={aboutProfile.baseProjectsCount + projects.length}
              integrations={integrations}
              onSaveIntegration={onSaveIntegration}
              onDisconnectIntegration={onDisconnectIntegration}
              hiddenSectionIds={hiddenSectionIds}
              onToggleSectionVisibility={onToggleSectionVisibility}
              onPushAnnouncement={onPushAnnouncement}
              activeUpgradeTier={activeUpgradeTier}
              onActivateUpgradeTier={onActivateUpgradeTier}
              milestones={milestones}
              activities={activities}
              trips={trips}
              onEarnXp={onEarnXp}
              onNotifyBanner={onNotifyBanner}
              ios27Settings={ios27Settings}
              onUpdateIos27Settings={onUpdateIos27Settings}
              onAdjustBonusXp={onAdjustBonusXp}
            />
          )}
        </div>
      </section>
    </main>
  );
}
