import type { TelegramNotifyConfig } from '../../utils/communityExperienceEngine';
import { type Locale } from '../../utils/i18n';
import type {
  AboutProfile,
  ExperienceItem,
  SmartGoalItem,
  TimelineMilestone,
} from '../../utils/portfolioEngine';
import type { CertificateItem } from '../../utils/showcaseEngine';
import { type AccentColorId, type SectionId } from '../../utils/sections';
import { AboutSectionView } from '../portfolio/AboutSectionView';
import { CertificatesSectionView } from '../portfolio/CertificatesSectionView';
import { ExperiencesSectionView } from '../portfolio/ExperiencesSectionView';
import { GoalsSectionView } from '../portfolio/GoalsSectionView';
import { TimelineSectionView } from '../portfolio/TimelineSectionView';

export type GoalItem = SmartGoalItem;

interface ProfilePortfolioProps {
  sectionId: 'about' | 'experiences' | 'goals' | 'timeline' | 'certificates';
  locale: Locale;
  accentColor: AccentColorId;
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
  onAddCertificate: (c: CertificateItem) => void;
  onUpdateCertificate?: (c: CertificateItem) => void;
  onDeleteCertificate: (id: string) => void;
  totalProjectsCount: number;
  onNavigateSection: (id: SectionId) => void;
  telegramConfig?: TelegramNotifyConfig;
  onEarnXp?: (amount: number, reason: string) => void;
  onNotifyBanner?: (message: string) => void;
}

export function ProfilePortfolioSections({
  sectionId,
  locale,
  accentColor,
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
  totalProjectsCount,
  onNavigateSection,
  telegramConfig,
  onEarnXp,
  onNotifyBanner,
}: ProfilePortfolioProps) {

  if (sectionId === 'about') {
    return (
      <AboutSectionView
        locale={locale}
        accentColor={accentColor}
        profile={aboutProfile}
        onUpdateProfile={onUpdateAboutProfile}
        experiences={experiences}
        goals={goals}
        totalProjectsCount={totalProjectsCount}
        onNavigateSection={onNavigateSection}
      />
    );
  }

  if (sectionId === 'experiences') {
    return (
      <ExperiencesSectionView
        locale={locale}
        accentColor={accentColor}
        experiences={experiences}
        onAddExperience={onAddExperience}
        onUpdateExperience={onUpdateExperience}
        onDeleteExperience={onDeleteExperience}
        totalProjectsCount={totalProjectsCount}
        onNavigateSection={onNavigateSection}
        telegramConfig={telegramConfig}
        onEarnXp={onEarnXp}
        onNotifyBanner={onNotifyBanner}
      />
    );
  }

  if (sectionId === 'goals') {
    return (
      <GoalsSectionView
        locale={locale}
        accentColor={accentColor}
        goals={goals}
        onToggleGoal={onToggleGoal}
        onAddGoal={onAddGoal}
        onUpdateGoal={onUpdateGoal}
        onDeleteGoal={onDeleteGoal}
        onNavigateSection={onNavigateSection}
      />
    );
  }

  if (sectionId === 'timeline') {
    return (
      <TimelineSectionView
        locale={locale}
        accentColor={accentColor}
        milestones={milestones}
        onAddMilestone={onAddMilestone}
        onUpdateMilestone={onUpdateMilestone}
        onDeleteMilestone={onDeleteMilestone}
        onNavigateSection={onNavigateSection}
      />
    );
  }

  return (
    <CertificatesSectionView
      locale={locale}
      accentColor={accentColor}
      aboutProfile={aboutProfile}
      certificates={certificates}
      onAddCertificate={onAddCertificate}
      onUpdateCertificate={onUpdateCertificate}
      onDeleteCertificate={onDeleteCertificate}
      onNavigateSection={onNavigateSection}
      onEarnXp={onEarnXp}
      onNotifyBanner={onNotifyBanner}
    />
  );
}
