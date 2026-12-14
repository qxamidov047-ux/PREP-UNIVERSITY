import {
  Camera,
  Check,
  CheckSquare,
  Compass,
  ImagePlus,
  MapPin,
  Pencil,
  Plane,
  Plus,
  Search,
  Square,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Locale } from '../../utils/i18n';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';
import {
  TRIP_CATEGORIES,
  filterTrips,
  getTripCoverPhoto,
  resolveTripDirection,
  validateTripPhotoSize,
  type TripCategory,
  type TripItem,
  type TripPhotoItem,
} from '../../utils/tripsGalleryEngine';
import { isSafeHttpsUrl } from '../../utils/upgradeEngine';

interface TripsSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  trips: readonly TripItem[];
  onAddTrip: (trip: TripItem) => void;
  onUpdateTrip: (trip: TripItem) => void;
  onDeleteTrip: (id: string) => void;
  onToggleJoinTrip: (id: string) => void;
  onTogglePackingItem: (tripId: string, itemId: string) => void;
  onAddPhotosToTrip: (tripId: string, photos: readonly TripPhotoItem[]) => void;
  onRemovePhotoFromTrip: (tripId: string, photoId: string) => void;
  onNavigateSection: (id: SectionId) => void;
}

const BUNDLED_TRIP_PHOTO_PRESETS = [
  {
    label: 'Aurora Glass Campus',
    url: '/src/assets/images/wallpaper_aurora_glass_1796479350358.jpg',
  },
  {
    label: 'Titanium Design Lab',
    url: '/src/assets/images/gallery_titanium_studio_1796479352263.jpg',
  },
  {
    label: 'Spatial Orb Hub',
    url: '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
  },
  {
    label: 'Amethyst Hall',
    url: '/src/assets/images/wallpaper_amethyst_prism_1796479351680.jpg',
  },
] as const;

export function TripsSectionView({
  accentColor,
  trips,
  onAddTrip,
  onUpdateTrip,
  onDeleteTrip,
  onToggleJoinTrip,
  onTogglePackingItem,
  onAddPhotosToTrip,
  onRemovePhotoFromTrip,
  onNavigateSection,
}: TripsSectionViewProps) {
  const palette = getAccentPalette(accentColor);

  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'joined'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | TripCategory>('ALL');
  const [languageFilter, setLanguageFilter] = useState<'ALL' | StudyLanguageCode>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [quickAddPhotoTripId, setQuickAddPhotoTripId] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<TripPhotoItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);

  // Trip form fields
  const [titleInput, setTitleInput] = useState('');
  const [destInput, setDestInput] = useState('');
  const [countryInput, setCountryInput] = useState('');
  const [dateRangeInput, setDateRangeInput] = useState('2027-07-10 — 2027-07-14');
  const [categoryInput, setCategoryInput] = useState<TripCategory>('University Tour');
  const [langInput, setLangInput] = useState<StudyLanguageCode>('EN');
  const [capacityInput, setCapacityInput] = useState('20');
  const [xpInput, setXpInput] = useState('80');
  const [notesInput, setNotesInput] = useState('');
  const [draftPhotos, setDraftPhotos] = useState<TripPhotoItem[]>([]);

  // Quick photo upload fields (used both in quick modal & trip detail)
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [photoCaptionInput, setPhotoCaptionInput] = useState('');
  const [uploadError, setUploadError] = useState('');

  const filteredTrips = useMemo(
    () =>
      filterTrips(trips, {
        status: statusFilter,
        category: categoryFilter,
        language: languageFilter,
        query: searchQuery,
      }),
    [trips, statusFilter, categoryFilter, languageFilter, searchQuery],
  );

  const activeTrip = useMemo(
    () => (activeTripId ? trips.find((t) => t.id === activeTripId) ?? null : null),
    [trips, activeTripId],
  );

  const quickPhotoTrip = useMemo(
    () => (quickAddPhotoTripId ? trips.find((t) => t.id === quickAddPhotoTripId) ?? null : null),
    [trips, quickAddPhotoTripId],
  );

  const totalSyncedPhotosCount = useMemo(
    () => trips.reduce((sum, t) => sum + t.photos.length, 0),
    [trips],
  );

  const resetForm = () => {
    setEditingTripId(null);
    setTitleInput('');
    setDestInput('');
    setCountryInput('');
    setDateRangeInput('2027-07-10 — 2027-07-14');
    setCategoryInput('University Tour');
    setLangInput('EN');
    setCapacityInput('20');
    setXpInput('80');
    setNotesInput('');
    setDraftPhotos([]);
    setPhotoUrlInput('');
    setPhotoCaptionInput('');
    setUploadError('');
  };

  const openEditTrip = (trip: TripItem) => {
    setEditingTripId(trip.id);
    setTitleInput(trip.title);
    setDestInput(trip.destination);
    setCountryInput(trip.country);
    setDateRangeInput(trip.dateRange);
    setCategoryInput(trip.category);
    setLangInput(trip.languageCode);
    setCapacityInput(String(trip.capacity));
    setXpInput(String(trip.xpReward));
    setNotesInput(trip.notes);
    setDraftPhotos([...trip.photos]);
    setUploadError('');
    setIsFormOpen(true);
  };

  const readFilesAsTripPhotos = async (
    files: FileList | null,
    captionPrefix: string,
  ): Promise<TripPhotoItem[]> => {
    if (!files || files.length === 0) return [];
    setUploadError('');
    const results: TripPhotoItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!validateTripPhotoSize(file.size)) {
        setUploadError(`${file.name} hajmi 750 KB dan oshmasligi kerak.`);
        continue;
      }
      const dataUrl = await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
      if (dataUrl) {
        results.push({
          id: `ph-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`,
          url: dataUrl,
          caption: captionPrefix.trim() || file.name.replace(/\.[^.]+$/, ''),
          isCover: i === 0,
          addedAt: new Date().toISOString().slice(0, 10),
        });
      }
    }
    return results;
  };

  const handleDraftFilesChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const added = await readFilesAsTripPhotos(e.target.files, photoCaptionInput);
    if (added.length > 0) {
      setDraftPhotos((prev) => [...prev, ...added]);
      setPhotoCaptionInput('');
    }
    e.target.value = '';
  };

  const handleQuickAddFilesToTrip = async (
    tripId: string,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const added = await readFilesAsTripPhotos(e.target.files, photoCaptionInput);
    if (added.length > 0) {
      onAddPhotosToTrip(tripId, added);
      setPhotoCaptionInput('');
    }
    e.target.value = '';
  };

  const handleAddUrlPhoto = (targetTripId?: string) => {
    const clean = photoUrlInput.trim();
    if (!clean) return;
    if (!isSafeHttpsUrl(clean) && !clean.startsWith('/src/assets/')) {
      setUploadError('Rasm havolasi https:// bilan boshlanishi kerak.');
      return;
    }
    const newPhoto: TripPhotoItem = {
      id: `ph-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      url: clean,
      caption: photoCaptionInput.trim() || 'Sayohat fotolavhasi',
      isCover: false,
      addedAt: new Date().toISOString().slice(0, 10),
    };
    setUploadError('');
    setPhotoUrlInput('');
    setPhotoCaptionInput('');
    if (targetTripId) {
      onAddPhotosToTrip(targetTripId, [newPhoto]);
    } else {
      setDraftPhotos((prev) => [...prev, { ...newPhoto, isCover: prev.length === 0 }]);
    }
  };

  const handleSubmitTripForm = (e: FormEvent) => {
    e.preventDefault();
    if (titleInput.trim().length < 3 || destInput.trim().length < 2) {
      setUploadError('Sayohat nomi va manzilni kiriting.');
      return;
    }

    const existing = editingTripId ? trips.find((t) => t.id === editingTripId) : undefined;
    const capacity = Math.max(2, Math.min(200, Number.parseInt(capacityInput, 10) || 20));
    const xpReward = Math.max(15, Math.min(300, Number.parseInt(xpInput, 10) || 80));
    const finalPhotos =
      draftPhotos.length > 0
        ? draftPhotos
        : [
            {
              id: `ph-default-${Date.now()}`,
              url: BUNDLED_TRIP_PHOTO_PRESETS[0].url,
              caption: `${destInput.trim()} — ${titleInput.trim()}`,
              isCover: true,
              addedAt: new Date().toISOString().slice(0, 10),
            },
          ];

    const payload: TripItem = {
      id: existing?.id ?? `trip-${Date.now()}`,
      title: titleInput.trim(),
      destination: destInput.trim(),
      country: countryInput.trim() || 'International',
      dateRange: dateRangeInput.trim() || '2027-07-10 — 2027-07-14',
      category: categoryInput,
      languageCode: langInput,
      capacity,
      participantsCount: existing?.participantsCount ?? 1,
      joined: existing?.joined ?? true,
      xpReward,
      notes: notesInput.trim() || `${destInput.trim()} akademik va madaniy sayohat dasturi.`,
      photos: finalPhotos,
      itinerary: existing?.itinerary ?? [
        { day: 1, title: `${destInput.trim()} Arrival & Campus Tour`, details: 'Tanishuv va asosiy uchrashuv.' },
        { day: 2, title: 'Language & Research Workshop', details: 'Guruh mashg‘ulotlari va fotolavhalar.' },
      ],
      checklist: existing?.checklist ?? [
        { id: `chk-${Date.now()}-1`, label: 'Pasport va chipta', packed: false },
        { id: `chk-${Date.now()}-2`, label: 'Kamera / Telefon', packed: false },
      ],
    };

    if (existing) {
      onUpdateTrip(payload);
    } else {
      onAddTrip(payload);
    }

    resetForm();
    setIsFormOpen(false);
  };

  return (
    <div data-testid="section-trips-content" className="animate-glass-in flex flex-col gap-5">
      {/* Header + Gallery Sync Status */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div className="flex items-start gap-2.5">
          <Plane className={`w-6 h-6 mt-0.5 shrink-0 ${palette.textAccentClass}`} aria-hidden="true" />
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Trips & Academic Expeditions
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {trips.length} ta sayohat · {totalSyncedPhotosCount} ta foto{' '}
              <button
                type="button"
                onClick={() => onNavigateSection('galereya')}
                data-testid="trips-open-gallery-link"
                className={`underline font-semibold cursor-pointer ${palette.textAccentClass}`}
              >
                Galereya bilan avtomatik sinxronlangan
              </button>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-52">
            <Search
              className="w-3.5 h-3.5 text-slate-500 dark:text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Shahar yoki sayohat..."
              className="w-full min-h-[36px] pl-8 pr-3 rounded-full bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setIsFormOpen((v) => !v);
            }}
            data-testid="trips-create-toggle"
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sayohat Qo‘shish</span>
          </button>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Barchasi' },
                { id: 'upcoming', label: 'Joy bor' },
                { id: 'joined', label: `Joined (${trips.filter((t) => t.joined).length})` },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                data-testid={`trips-status-${st.id}`}
                className={`min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer ${
                  statusFilter === st.id
                    ? palette.solidBgClass
                    : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-white/80'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | TripCategory)}
            aria-label="Sayohat kategoriyasi"
            className="min-h-[34px] px-3 rounded-full bg-white/70 dark:bg-slate-900/70 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">Barcha yo‘nalishlar</option>
            {TRIP_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setLanguageFilter('ALL')}
            className={`min-h-[30px] px-3 rounded-full text-xs font-medium cursor-pointer shrink-0 ${
              languageFilter === 'ALL'
                ? palette.solidBgClass
                : 'bg-white/50 dark:bg-white/6 border border-white/55 dark:border-white/12 text-slate-700 dark:text-slate-200'
            }`}
          >
            All (7)
          </button>
          {STUDY_LANGUAGE_TRACKS.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguageFilter(l.code)}
              data-testid={`trips-lang-${l.code}`}
              className={`min-h-[30px] px-3 rounded-full text-xs font-medium cursor-pointer shrink-0 inline-flex items-center gap-1 ${
                languageFilter === l.code
                  ? palette.solidBgClass
                  : 'bg-white/50 dark:bg-white/6 border border-white/55 dark:border-white/12 text-slate-700 dark:text-slate-200'
              }`}
            >
              <span>{l.flag}</span>
              <span>{l.code}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Create / Edit Trip Form (with Multi-Photo Upload) */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmitTripForm}
          data-testid="trips-form"
          className="rounded-[24px] bg-white/68 dark:bg-slate-900/72 border border-white/65 dark:border-white/15 p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {editingTripId ? 'Sayohatni Tahrirlash' : 'Yangi Sayohat Yaratish (Fotolar Galereyaga sinxronlanadi)'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                resetForm();
              }}
              className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              placeholder="Sayohat sarlavhasi *"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              data-testid="trip-input-title"
              className="sm:col-span-2 min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Shahar / Manzil *"
              value={destInput}
              onChange={(e) => setDestInput(e.target.value)}
              data-testid="trip-input-destination"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Mamlakat"
              value={countryInput}
              onChange={(e) => setCountryInput(e.target.value)}
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Sana oralig‘i"
              value={dateRangeInput}
              onChange={(e) => setDateRangeInput(e.target.value)}
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <select
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value as TripCategory)}
              aria-label="Kategoriya"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              {TRIP_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={langInput}
              onChange={(e) => setLangInput(e.target.value as StudyLanguageCode)}
              aria-label="Til"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              {STUDY_LANGUAGE_TRACKS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.code}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={2}
                max={200}
                placeholder="Joy"
                value={capacityInput}
                onChange={(e) => setCapacityInput(e.target.value)}
                className="w-1/2 min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="number"
                min={15}
                max={300}
                placeholder="XP"
                value={xpInput}
                onChange={(e) => setXpInput(e.target.value)}
                className="w-1/2 min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <textarea
            rows={2}
            placeholder="Sayohat tavsifi va maqsadi..."
            value={notesInput}
            onChange={(e) => setNotesInput(e.target.value)}
            className="p-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
          />

          {/* Multi-Photo Upload Area */}
          <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 border border-slate-900/10 dark:border-white/12 p-3 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fotolar biriktirish ({draftPhotos.length} ta)</span>
              </span>
              <label className="inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-full bg-white/80 dark:bg-white/15 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Qurilmadan yuklash (≤750 KB)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => void handleDraftFilesChange(e)}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Rasm izohi (caption)"
                value={photoCaptionInput}
                onChange={(e) => setPhotoCaptionInput(e.target.value)}
                className="min-h-[34px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="url"
                placeholder="Yoki rasm URL (https://...)"
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                className="min-h-[34px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => handleAddUrlPhoto()}
                className="min-h-[34px] px-3 rounded-xl bg-slate-900/10 dark:bg-white/15 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
              >
                URL / Izoh Qo‘shish
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Tezkor shablon:</span>
              {BUNDLED_TRIP_PHOTO_PRESETS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() =>
                    setDraftPhotos((prev) => [
                      ...prev,
                      {
                        id: `ph-preset-${Date.now()}-${prev.length}`,
                        url: preset.url,
                        caption: photoCaptionInput.trim() || preset.label,
                        isCover: prev.length === 0,
                        addedAt: new Date().toISOString().slice(0, 10),
                      },
                    ])
                  }
                  className="px-2.5 py-1 rounded-full text-[11px] bg-white/70 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-white"
                >
                  + {preset.label}
                </button>
              ))}
            </div>

            {draftPhotos.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {draftPhotos.map((ph) => (
                  <div
                    key={ph.id}
                    className="relative w-24 h-16 rounded-xl overflow-hidden border border-white/40 group"
                  >
                    <img src={ph.url} alt={ph.caption} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setDraftPhotos((prev) => prev.filter((p) => p.id !== ph.id))}
                      aria-label="Remove draft photo"
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white inline-flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {uploadError && <p className="text-xs text-rose-500">{uploadError}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              data-testid="trip-submit-btn"
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              {editingTripId ? 'Sayohatni Yangilash' : 'Sayohatni Saqlash'}
            </button>
          </div>
        </form>
      )}

      {/* Trips Grid */}
      {filteredTrips.length === 0 ? (
        <div className="rounded-[20px] bg-white/50 dark:bg-white/6 border border-white/60 dark:border-white/12 p-6 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          Tanlangan filtrlar bo‘yicha sayohat topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTrips.map((trip) => {
            const cover = getTripCoverPhoto(trip);
            const dir = resolveTripDirection(trip);
            const langMeta = getStudyLanguageMeta(trip.languageCode);

            return (
              <article
                key={trip.id}
                dir={dir}
                data-testid={`trip-card-${trip.id}`}
                className="rounded-[24px] bg-white/58 dark:bg-white/7 border border-white/60 dark:border-white/12 overflow-hidden flex flex-col justify-between"
              >
                {cover && (
                  <button
                    type="button"
                    onClick={() => setActiveTripId(trip.id)}
                    className="relative h-40 w-full bg-slate-900 overflow-hidden text-left cursor-pointer group"
                  >
                    <img
                      src={cover.url}
                      alt={trip.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent p-3.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2" dir="ltr">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/55 text-white backdrop-blur-md">
                          {langMeta.flag} {trip.languageCode} · {trip.category}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-black/55 text-sky-200 backdrop-blur-md">
                          <Camera className="w-3 h-3" aria-hidden="true" />
                          <span>{trip.photos.length} foto · Gallery</span>
                        </span>
                      </div>
                      <p className="text-[11px] text-white/85 truncate" dir="ltr">
                        {cover.caption}
                      </p>
                    </div>
                  </button>
                )}

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300" dir="ltr">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {trip.destination}, {trip.country}
                        </span>
                      </span>
                      <span className="tabular-nums font-semibold text-emerald-600 dark:text-emerald-300">
                        +{trip.xpReward} XP
                      </span>
                    </div>

                    <h2 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-white leading-snug">
                      {trip.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {trip.notes}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums" dir="ltr">
                      {trip.dateRange} ·{' '}
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3 inline" aria-hidden="true" />
                        {trip.participantsCount}/{trip.capacity}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900/10 dark:border-white/10" dir="ltr">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveTripId(trip.id)}
                        data-testid={`trip-open-${trip.id}`}
                        className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
                      >
                        <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tafsilotlar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setUploadError('');
                          setQuickAddPhotoTripId(trip.id);
                        }}
                        data-testid={`trip-quick-photo-${trip.id}`}
                        aria-label={`Add photos to ${trip.title}`}
                        className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full bg-slate-900/6 dark:bg-white/10 text-xs font-medium text-slate-800 dark:text-white cursor-pointer"
                      >
                        <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>+ Foto</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditTrip(trip)}
                        aria-label="Edit trip"
                        className="p-1.5 rounded-full bg-slate-900/6 dark:bg-white/10 text-slate-600 dark:text-slate-300 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTrip(trip.id)}
                        aria-label="Delete trip"
                        className="p-1.5 rounded-full text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleJoinTrip(trip.id)}
                        data-testid={`trip-join-${trip.id}`}
                        className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold cursor-pointer inline-flex items-center gap-1 ${
                          trip.joined
                            ? palette.solidBgClass
                            : 'bg-slate-900/8 dark:bg-white/12 text-slate-900 dark:text-white'
                        }`}
                      >
                        {trip.joined && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        <span>{trip.joined ? 'Joined' : 'Join Trip'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quick Add Photos Modal (Directly syncs to Gallery!) */}
      {quickPhotoTrip &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Add photos to ${quickPhotoTrip.title}`}
            data-testid="trip-quick-photo-modal"
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
          >
            <div className="liquid-glass-shell w-full max-w-md rounded-[26px] bg-slate-950/94 border border-white/20 p-5 text-white shadow-2xl flex flex-col gap-3.5">
              <div className="flex items-center justify-between border-b border-white/12 pb-2.5">
                <h2 className="text-sm font-semibold truncate">
                  Foto Qo‘shish · {quickPhotoTrip.destination}
                </h2>
                <button
                  type="button"
                  onClick={() => setQuickAddPhotoTripId(null)}
                  className="w-8 h-8 rounded-full bg-white/12 inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <input
                type="text"
                placeholder="Foto izohi (masalan: Kampus hovlisi)"
                value={photoCaptionInput}
                onChange={(e) => setPhotoCaptionInput(e.target.value)}
                data-testid="quick-photo-caption"
                className="min-h-[38px] px-3 rounded-xl bg-white/10 border border-white/18 text-xs text-white"
              />

              <label className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-xl bg-sky-500/20 border border-sky-400/35 text-xs font-semibold text-sky-200 cursor-pointer">
                <ImagePlus className="w-4 h-4" aria-hidden="true" />
                <span>Qurilmadan foto yuklash (≤750 KB)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => void handleQuickAddFilesToTrip(quickPhotoTrip.id, e)}
                  className="sr-only"
                />
              </label>

              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="Yoki foto URL (https://...)"
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  className="flex-1 min-h-[38px] px-3 rounded-xl bg-white/10 border border-white/18 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => handleAddUrlPhoto(quickPhotoTrip.id)}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                >
                  Qo‘shish
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {BUNDLED_TRIP_PHOTO_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    data-testid={`quick-photo-preset-${preset.label.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => {
                      onAddPhotosToTrip(quickPhotoTrip.id, [
                        {
                          id: `ph-q-${Date.now()}`,
                          url: preset.url,
                          caption: photoCaptionInput.trim() || `${quickPhotoTrip.destination}: ${preset.label}`,
                          isCover: false,
                          addedAt: new Date().toISOString().slice(0, 10),
                        },
                      ]);
                      setQuickAddPhotoTripId(null);
                    }}
                    className="px-2.5 py-1 rounded-full text-[11px] bg-white/12 hover:bg-white/22 text-white cursor-pointer"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
              {uploadError && <p className="text-xs text-rose-300">{uploadError}</p>}
            </div>
          </div>,
          document.body,
        )}

      {/* Portal-Mounted Trip Detail Modal (Photos + Itinerary + Packing Checklist) */}
      {activeTrip &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeTrip.title}
            data-testid="trip-detail-modal"
            className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-md"
          >
            <div className="liquid-glass-shell w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-slate-950/94 border border-white/20 p-5 sm:p-6 text-white shadow-2xl flex flex-col gap-5">
              <div className="flex items-start justify-between gap-3 border-b border-white/12 pb-3">
                <div dir={resolveTripDirection(activeTrip)}>
                  <div className="flex flex-wrap items-center gap-2 mb-1" dir="ltr">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/20 text-sky-300">
                      {getStudyLanguageMeta(activeTrip.languageCode).flag} {activeTrip.languageCode}
                    </span>
                    <span className="text-[11px] text-white/75">{activeTrip.category}</span>
                    <span className="text-[11px] text-emerald-300 font-semibold">
                      +{activeTrip.xpReward} XP
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-semibold text-white">{activeTrip.title}</h2>
                  <p className="text-xs text-white/70 mt-0.5" dir="ltr">
                    {activeTrip.destination}, {activeTrip.country} · {activeTrip.dateRange}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTripId(null)}
                  data-testid="trip-detail-close"
                  aria-label="Yopish"
                  className="w-9 h-9 rounded-full bg-white/12 hover:bg-white/22 inline-flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <p dir={resolveTripDirection(activeTrip)} className="text-sm text-white/85 leading-relaxed">
                {activeTrip.notes}
              </p>

              {/* Photos Strip (Synced with Gallery) */}
              <section className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                    Fotolavhalar ({activeTrip.photos.length}) · Galereya bilan sinxron
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTripId(null);
                        onNavigateSection('galereya');
                      }}
                      className="text-xs text-sky-300 hover:underline cursor-pointer"
                    >
                      Galereyada ochish →
                    </button>
                    <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/20 text-xs font-medium cursor-pointer">
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Foto yuklash</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => void handleQuickAddFilesToTrip(activeTrip.id, e)}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {activeTrip.photos.map((ph) => (
                    <div
                      key={ph.id}
                      className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 group bg-black"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxPhoto(ph)}
                        className="w-full h-full cursor-pointer text-left"
                      >
                        <img src={ph.url} alt={ph.caption} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-2 flex items-end">
                          <span className="text-[11px] text-white truncate">{ph.caption}</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemovePhotoFromTrip(activeTrip.id, ph.id)}
                        aria-label="Remove photo"
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 hover:bg-rose-600 text-white inline-flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {/* Day-by-Day Itinerary */}
              <section className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Kunlik Reja (Itinerary)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeTrip.itinerary.map((d) => (
                    <div
                      key={d.day}
                      dir={resolveTripDirection(activeTrip)}
                      className="rounded-2xl bg-white/6 border border-white/12 p-3"
                    >
                      <p className="text-xs font-semibold text-sky-300" dir="ltr">
                        Day {d.day}
                      </p>
                      <p className="text-sm font-semibold text-white mt-0.5">{d.title}</p>
                      <p className="text-xs text-white/75 mt-1">{d.details}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Packing Checklist */}
              <section className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Tayyorgarlik Ro‘yxati (Packing Checklist)
                </h3>
                <div className="flex flex-col gap-1.5">
                  {activeTrip.checklist.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onTogglePackingItem(activeTrip.id, item.id)}
                      className="flex items-center gap-2.5 rounded-xl bg-white/6 hover:bg-white/10 border border-white/10 px-3 py-2 text-left text-xs cursor-pointer"
                    >
                      {item.packed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      ) : (
                        <Square className="w-4 h-4 text-white/50 shrink-0" aria-hidden="true" />
                      )}
                      <span className={item.packed ? 'line-through text-white/50' : 'text-white'}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </div>,
          document.body,
        )}

      {/* Photo Lightbox inside Trips */}
      {lightboxPhoto &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxPhoto.caption}
            className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl"
          >
            <div className="relative w-full max-w-2xl rounded-[26px] overflow-hidden bg-slate-900 border border-white/20 text-white">
              <img src={lightboxPhoto.url} alt={lightboxPhoto.caption} className="w-full max-h-[70vh] object-contain bg-black" />
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Yopish"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/65 text-white inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
              <div className="p-4 text-xs text-white/85">{lightboxPhoto.caption}</div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
