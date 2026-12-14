import { resolveTextDirection, type StudyLanguageCode } from './communityExperienceEngine';
import type { GalleryMediaItem } from './showcaseEngine';

export type TripCategory =
  | 'University Tour'
  | 'Language & Culture'
  | 'Simulation / Event Trip'
  | 'Study Excursion';

export const TRIP_CATEGORIES: readonly TripCategory[] = [
  'University Tour',
  'Language & Culture',
  'Simulation / Event Trip',
  'Study Excursion',
] as const;

export interface TripPhotoItem {
  id: string;
  url: string;
  caption: string;
  isCover?: boolean;
  addedAt: string;
}

export interface TripItineraryDay {
  day: number;
  title: string;
  details: string;
}

export interface TripChecklistItem {
  id: string;
  label: string;
  packed: boolean;
}

export interface TripItem {
  id: string;
  title: string;
  destination: string;
  country: string;
  dateRange: string;
  category: TripCategory;
  languageCode: StudyLanguageCode;
  capacity: number;
  participantsCount: number;
  joined: boolean;
  xpReward: number;
  notes: string;
  photos: readonly TripPhotoItem[];
  itinerary: readonly TripItineraryDay[];
  checklist: readonly TripChecklistItem[];
}

export const TRIPS_STORAGE_KEY = 'ios27_trips_v1';
export const GALLERY_SYNCED_TRIPS_STORAGE_KEY = 'ios27_gallery_synced_trips_v1';
export const MAX_TRIP_PHOTO_BYTES = 750_000;

export const INITIAL_TRIPS: readonly TripItem[] = [
  {
    id: 'trip-samarkand',
    title: 'Samarkand Historical & Observatory Study Excursion',
    destination: 'Samarkand',
    country: 'Uzbekistan',
    dateRange: '2027-03-14 — 2027-03-16',
    category: 'Study Excursion',
    languageCode: 'UZ',
    capacity: 24,
    participantsCount: 19,
    joined: true,
    xpReward: 70,
    notes: 'Registon maydoni, Ulug‘bek rasadxonasi va tarixiy qo‘lyozmalar kutubxonasiga ilmiy sayohat.',
    photos: [
      {
        id: 'ph-sam-1',
        url: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
        caption: 'Registon va Ulug‘bek rasadxonasi kechki panorama',
        isCover: true,
        addedAt: '2026-12-01',
      },
      {
        id: 'ph-sam-2',
        url: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
        caption: 'Talabalar astronomiya seminari',
        isCover: false,
        addedAt: '2026-12-01',
      },
    ],
    itinerary: [
      { day: 1, title: 'Registon & Bibixonim', details: 'Ertalabki akademik ekskursiya va tarixiy esselar muhokamasi.' },
      { day: 2, title: 'Ulug‘bek Rasadxonasi', details: 'Ilmiy meros bo‘yicha seminar va guruh fotolavhalari.' },
      { day: 3, title: 'Samarqand Universiteti Kampusi', details: 'Talabalar bilan uchrashuv va natijalarni yakunlash.' },
    ],
    checklist: [
      { id: 'chk-1', label: 'Talaba guvohnomasi / Pasport', packed: true },
      { id: 'chk-2', label: 'Dala daftari va powerbank', packed: true },
      { id: 'chk-3', label: 'Kamera / Telefon shtativi', packed: false },
    ],
  },
  {
    id: 'trip-istanbul',
    title: 'Istanbul Bosphorus Design & TÖMER Culture Week',
    destination: 'Istanbul',
    country: 'Turkey',
    dateRange: '2027-04-08 — 2027-04-12',
    category: 'Language & Culture',
    languageCode: 'TR',
    capacity: 18,
    participantsCount: 14,
    joined: true,
    xpReward: 85,
    notes: 'Boğaziçi va ITU dizayn studiyalariga tashrif hamda TÖMER jonli nutq mashg‘ulotlari.',
    photos: [
      {
        id: 'ph-ist-1',
        url: '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
        caption: 'Istanbul UI/UX Design Week studiyasi',
        isCover: true,
        addedAt: '2026-12-02',
      },
    ],
    itinerary: [
      { day: 1, title: 'Galata & Karaköy Design Walk', details: 'Dizayn studiyalari bilan tanishuv.' },
      { day: 2, title: 'Boğaziçi Campus Tour', details: 'Xalqaro qabul va stipendiya sessiyasi.' },
    ],
    checklist: [
      { id: 'chk-ist-1', label: 'Istanbulkart va transport ilovasi', packed: true },
      { id: 'chk-ist-2', label: 'Portfolio taqdimot fayli', packed: false },
    ],
  },
  {
    id: 'trip-seoul',
    title: 'Seoul KAIST & Yonsei Campus Engineering Tour',
    destination: 'Seoul / Daejeon',
    country: 'South Korea',
    dateRange: '2027-05-18 — 2027-05-23',
    category: 'University Tour',
    languageCode: 'EN',
    capacity: 20,
    participantsCount: 15,
    joined: false,
    xpReward: 100,
    notes: 'STEM laboratoriyalari, AI tadqiqot markazlari va ingliz tilidagi grant uchrashuvlari.',
    photos: [
      {
        id: 'ph-seoul-1',
        url: '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg',
        caption: 'KAIST Robotics & Glass Pavilion',
        isCover: true,
        addedAt: '2026-12-04',
      },
    ],
    itinerary: [
      { day: 1, title: 'Yonsei University Underwood Hall', details: 'Global Admissions Briefing.' },
      { day: 2, title: 'KAIST AI Lab Exchange', details: 'Full-stack va LLM demo sessiyalari.' },
    ],
    checklist: [
      { id: 'chk-sl-1', label: 'IELTS / SAT score printout', packed: false },
      { id: 'chk-sl-2', label: 'Universal travel adapter', packed: false },
    ],
  },
  {
    id: 'trip-riyadh-sa',
    title: 'رحلة الثقافة العربية وزيارة جامعة الملك سعود',
    destination: 'Riyadh & Al-Ula',
    country: 'Saudi Arabia',
    dateRange: '2027-06-04 — 2027-06-08',
    category: 'Language & Culture',
    languageCode: 'SA',
    capacity: 16,
    participantsCount: 11,
    joined: false,
    xpReward: 90,
    notes: 'برنامج تفاعلي لإتقان اللغة العربية الفصحى وحضور ندوات المكتبة الرقمية في الرياض.',
    photos: [
      {
        id: 'ph-sa-1',
        url: '/src/assets/images/project_audio_concept_1796479353728.jpg',
        caption: 'جولة مكتبة الملك فهد الوطنية',
        isCover: true,
        addedAt: '2026-12-05',
      },
    ],
    itinerary: [
      { day: 1, title: 'جامعة الملك سعود', details: 'لقاء مع معهد اللغة العربية.' },
      { day: 2, title: 'الدرعية والعلا', details: 'توثيق المعالم الثقافية باللغة الفصحى.' },
    ],
    checklist: [
      { id: 'chk-sa-1', label: 'بطاقة المشارك والدليل الصوتي', packed: true },
    ],
  },
];

export function validateTripPhotoSize(bytes: number): boolean {
  return Number.isFinite(bytes) && bytes > 0 && bytes <= MAX_TRIP_PHOTO_BYTES;
}

export function getTripCoverPhoto(trip: TripItem): TripPhotoItem | null {
  if (!trip.photos.length) return null;
  return trip.photos.find((p) => p.isCover) ?? trip.photos[0];
}

export function buildSyncedTripGalleryId(tripId: string, photoId: string): string {
  return `trip-sync::${tripId}::${photoId}`;
}

/**
 * Deterministically converts every attached photo from all trips into
 * GalleryMediaItem objects under the `'events'` category with zero duplicates.
 */
export function syncTripsToGalleryMedia(trips: readonly TripItem[]): GalleryMediaItem[] {
  const synced: GalleryMediaItem[] = [];
  const seenIds = new Set<string>();

  for (const trip of trips) {
    for (const photo of trip.photos) {
      if (!photo.url) continue;
      const syncId = buildSyncedTripGalleryId(trip.id, photo.id);
      if (seenIds.has(syncId)) continue;
      seenIds.add(syncId);

      synced.push({
        id: syncId,
        title: photo.caption.trim() || `${trip.title} — ${trip.destination}`,
        caption: `${trip.category} · ${trip.destination}, ${trip.country} (${trip.dateRange})`,
        category: 'events',
        date: photo.addedAt || trip.dateRange.slice(0, 10),
        specs: `${trip.destination} · ${trip.languageCode} · Trips & Expeditions`,
        imageUrl: photo.url,
        syncedFromTripId: trip.id,
        fromTripTitle: trip.title,
        languageCode: trip.languageCode,
      });
    }
  }

  return synced;
}

export function mergeGalleryWithSyncedTrips(
  baseGallery: readonly GalleryMediaItem[],
  syncedTripMedia: readonly GalleryMediaItem[],
): GalleryMediaItem[] {
  const merged: GalleryMediaItem[] = [];
  const seenIds = new Set<string>();

  // Put newly synced / user trip photos first after Hero, or keep deterministic merge with zero duplicates
  for (const item of baseGallery) {
    if (seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    merged.push(item);
  }
  for (const item of syncedTripMedia) {
    if (seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    merged.push(item);
  }
  return merged;
}

export function filterTrips(
  trips: readonly TripItem[],
  options: {
    status: 'all' | 'upcoming' | 'joined';
    category: 'ALL' | TripCategory;
    language: 'ALL' | StudyLanguageCode;
    query: string;
  },
): TripItem[] {
  const q = options.query.trim().toLowerCase();
  return trips.filter((trip) => {
    if (options.status === 'joined' && !trip.joined) return false;
    if (options.status === 'upcoming' && trip.participantsCount >= trip.capacity) return false;
    if (options.category !== 'ALL' && trip.category !== options.category) return false;
    if (options.language !== 'ALL' && trip.languageCode !== options.language) return false;
    if (!q) return true;
    return (
      trip.title.toLowerCase().includes(q) ||
      trip.destination.toLowerCase().includes(q) ||
      trip.country.toLowerCase().includes(q) ||
      trip.notes.toLowerCase().includes(q)
    );
  });
}

export function resolveTripDirection(trip: Pick<TripItem, 'languageCode' | 'title'>): 'ltr' | 'rtl' {
  return resolveTextDirection(trip.languageCode, trip.title);
}
