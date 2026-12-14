import type { Locale } from '../../utils/i18n';
import type { BookShelfItem } from '../../utils/booksLibrary';
import type { ExperienceItem } from '../../utils/portfolioEngine';
import type { ActivityItem, TestimonialItem } from '../../utils/showcaseEngine';
import type { AccentColorId, SectionId } from '../../utils/sections';
import type { TripItem, TripPhotoItem } from '../../utils/tripsGalleryEngine';
import { ActivitiesSectionView } from '../portfolio/ActivitiesSectionView';
import { ArticlesSectionView } from '../portfolio/ArticlesSectionView';
import { BooksSectionView } from '../portfolio/BooksSectionView';
import { NewsSectionView } from '../portfolio/NewsSectionView';
import { TestimonialsSectionView } from '../portfolio/TestimonialsSectionView';
import { TripsSectionView } from '../portfolio/TripsSectionView';

export type { BookShelfItem };

interface MediaLifeProps {
  sectionId: 'articles' | 'books' | 'news' | 'activities' | 'testimonials' | 'trips';
  locale: Locale;
  accentColor: AccentColorId;
  books: readonly BookShelfItem[];
  onAdvanceBook: (id: string) => void;
  activities: readonly ActivityItem[];
  experiences: readonly ExperienceItem[];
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
  onNavigateSection: (id: SectionId) => void;
  onEarnXp?: (amount: number, reason: string) => void;
  onNotifyBanner?: (message: string) => void;
}

export function MediaLifeSections({
  sectionId,
  locale,
  accentColor,
  books,
  onAdvanceBook,
  activities,
  experiences,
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
  onNavigateSection,
  onEarnXp,
  onNotifyBanner,
}: MediaLifeProps) {
  if (sectionId === 'articles') {
    return (
      <ArticlesSectionView
        locale={locale}
        accentColor={accentColor}
        onEarnXp={onEarnXp}
        onNotifyBanner={onNotifyBanner}
      />
    );
  }

  if (sectionId === 'books') {
    return (
      <BooksSectionView
        locale={locale}
        accentColor={accentColor}
        books={books}
        onAdvanceBook={onAdvanceBook}
        onEarnXp={onEarnXp}
        onNotifyBanner={onNotifyBanner}
      />
    );
  }

  if (sectionId === 'news') {
    return (
      <NewsSectionView
        locale={locale}
        accentColor={accentColor}
        onEarnXp={onEarnXp}
        onNotifyBanner={onNotifyBanner}
      />
    );
  }

  if (sectionId === 'activities') {
    return (
      <ActivitiesSectionView
        locale={locale}
        accentColor={accentColor}
        activities={activities}
        experiences={experiences}
        onToggleActivityActive={onToggleActivityActive}
        onAddActivity={onAddActivity}
        onDeleteActivity={onDeleteActivity}
        onNavigateSection={onNavigateSection}
        onEarnXp={onEarnXp}
        onNotifyBanner={onNotifyBanner}
      />
    );
  }

  if (sectionId === 'testimonials') {
    return (
      <TestimonialsSectionView
        locale={locale}
        accentColor={accentColor}
        testimonials={testimonials}
        onAddTestimonial={onAddTestimonial}
        onUpdateTestimonial={onUpdateTestimonial}
        onDeleteTestimonial={onDeleteTestimonial}
        onToggleFeaturedTestimonial={onToggleFeaturedTestimonial}
        onEarnXp={onEarnXp}
        onNotifyBanner={onNotifyBanner}
      />
    );
  }

  return (
    <TripsSectionView
      locale={locale}
      accentColor={accentColor}
      trips={trips}
      onAddTrip={onAddTrip}
      onUpdateTrip={onUpdateTrip}
      onDeleteTrip={onDeleteTrip}
      onToggleJoinTrip={onToggleJoinTrip}
      onTogglePackingItem={onTogglePackingItem}
      onAddPhotosToTrip={onAddPhotosToTrip}
      onRemovePhotoFromTrip={onRemovePhotoFromTrip}
      onNavigateSection={onNavigateSection}
    />
  );
}
