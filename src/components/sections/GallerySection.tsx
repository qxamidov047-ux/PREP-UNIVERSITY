import {
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  Film,
  GalleryHorizontalEnd,
  LayoutGrid,
  Maximize2,
  Pause,
  Play,
  Share2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { UI_COPY, t, type Locale } from '../../utils/i18n';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import {
  INITIAL_GALLERY_MEDIA,
  filterGalleryMedia,
  getAdjacentGalleryMediaId,
  type GalleryFilterTab,
  type GalleryLayoutMode,
  type GalleryMediaItem,
} from '../../utils/showcaseEngine';
import { mergeGalleryWithSyncedTrips } from '../../utils/tripsGalleryEngine';

interface GallerySectionProps {
  locale: Locale;
  accentColor?: AccentColorId;
  syncedTripMedia?: readonly GalleryMediaItem[];
}

const FILTER_TABS: { id: GalleryFilterTab; label: string }[] = [
  { id: 'all', label: 'Barchasi' },
  { id: 'projects', label: 'Projects' },
  { id: 'events', label: 'Events' },
  { id: 'team', label: 'Team' },
  { id: 'before-after', label: 'Before-After' },
  { id: 'video', label: 'Video' },
];

export function GallerySection({
  locale,
  accentColor = 'sky',
  syncedTripMedia = [],
}: GallerySectionProps) {
  const palette = getAccentPalette(accentColor);
  const [filterTab, setFilterTab] = useState<GalleryFilterTab>('all');
  const [layoutMode, setLayoutMode] = useState<GalleryLayoutMode>('grid');
  const [sliderIndex, setSliderIndex] = useState(0);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [beforeAfterRatio, setBeforeAfterRatio] = useState(52);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoTickSec, setVideoTickSec] = useState(0);
  const [shareCopied, setShareCopied] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  const allMedia = useMemo(
    () => mergeGalleryWithSyncedTrips(INITIAL_GALLERY_MEDIA, syncedTripMedia),
    [syncedTripMedia],
  );

  const heroItem = useMemo(
    () => allMedia.find((m) => m.isHero) ?? allMedia[0],
    [allMedia],
  );

  const filteredItems = useMemo(
    () => filterGalleryMedia(allMedia, filterTab),
    [allMedia, filterTab],
  );

  const activeItem = useMemo(
    () => allMedia.find((item) => item.id === activeItemId) ?? null,
    [allMedia, activeItemId],
  );

  useEffect(() => {
    setSliderIndex(0);
  }, [filterTab]);

  useEffect(() => {
    if (!activeItemId) {
      setIsVideoPlaying(false);
      setVideoTickSec(0);
      setIsZoomed(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItemId(null);
      if (e.key === 'ArrowRight') {
        setActiveItemId((id) =>
          id ? getAdjacentGalleryMediaId(filteredItems, id, 'next') : null,
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveItemId((id) =>
          id ? getAdjacentGalleryMediaId(filteredItems, id, 'prev') : null,
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeItemId, filteredItems]);

  useEffect(() => {
    if (!isVideoPlaying || !activeItem?.videoDurationSec) return;
    const maxSec = activeItem.videoDurationSec;
    const timer = window.setInterval(() => {
      setVideoTickSec((prev) => (prev + 1 >= maxSec ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isVideoPlaying, activeItem]);

  const handleShare = async (item: GalleryMediaItem) => {
    const shareUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/galereya#${item.id}` : '';
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const renderTileCard = (item: GalleryMediaItem, isMasonry?: boolean) => (
    <article
      key={item.id}
      data-testid={`gallery-tile-${item.id}`}
      className={`group rounded-[22px] overflow-hidden bg-slate-900 border border-white/50 dark:border-white/14 flex flex-col justify-between ${
        isMasonry ? 'break-inside-avoid mb-4' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => setActiveItemId(item.id)}
        aria-label={`${item.title} — kattalashtirish`}
        className={`relative w-full text-left overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
          isMasonry && item.category === 'workflow' ? 'aspect-[4/5]' : 'aspect-[4/3]'
        }`}
      >
        <img
          src={item.imageUrl}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {item.category === 'before-after' && item.beforeImageUrl && (
          <div
            className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-white/90"
            style={{ width: `${beforeAfterRatio}%` }}
          >
            <img
              src={item.beforeImageUrl}
              alt={`${item.title} oldin`}
              className="w-full h-full object-cover opacity-85"
            />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-between p-4">
          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-white/85">
            <span className="font-medium capitalize">{item.category.replace('-', ' & ')}</span>
            {item.fromTripTitle && (
              <span
                data-testid={`gallery-from-trip-${item.id}`}
                className="px-2 py-0.5 rounded-full bg-sky-500/80 text-white text-[10px] font-semibold truncate max-w-[180px]"
              >
                From Trip: {item.fromTripTitle}
              </span>
            )}
            {item.category === 'video' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 text-white">
                <Film className="w-3 h-3" aria-hidden="true" />
                <span>0:{String(item.videoDurationSec ?? 24).padStart(2, '0')}</span>
              </span>
            )}
            {item.category === 'before-after' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 text-white">
                <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
                <span>Oldin / Keyin</span>
              </span>
            )}
          </div>
          <div>
            <p className="text-[11px] text-white/70 tabular-nums">
              {item.date} · {item.specs}
            </p>
            <h3 className="mt-0.5 text-sm sm:text-base font-semibold text-white">
              {item.title}
            </h3>
            <p className="mt-0.5 text-xs text-white/75 line-clamp-2">{item.caption}</p>
          </div>
        </div>
      </button>
    </article>
  );

  const safeSliderIdx = Math.min(sliderIndex, Math.max(0, filteredItems.length - 1));
  const currentSlide = filteredItems[safeSliderIdx] ?? heroItem;

  return (
    <div
      data-testid="section-gallery-content"
      className="animate-glass-in w-full flex flex-col gap-5"
    >
      {/* Header + Layout Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Portfolio & Jarayon Galereyasi
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
            {filteredItems.length} ta media · Loyihalar, Jamoa, Tadbirlar, Before-After va Video
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Galereya ko‘rinish rejimi"
            className="flex items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10"
          >
            {(
              [
                { id: 'grid', label: 'Grid', icon: LayoutGrid },
                { id: 'masonry', label: 'Masonry', icon: Columns3 },
                { id: 'slider', label: 'Slider', icon: GalleryHorizontalEnd },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setLayoutMode(id)}
                data-testid={`gallery-layout-${id}`}
                className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-medium cursor-pointer ${
                  layoutMode === id
                    ? palette.solidBgClass
                    : 'text-slate-700 dark:text-white/75'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Cover Feature */}
      <div
        data-testid="gallery-hero-cover"
        className="relative rounded-[26px] overflow-hidden border border-white/50 dark:border-white/15 h-56 sm:h-72 bg-slate-950"
      >
        <img
          src={heroItem.imageUrl}
          alt={heroItem.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-sky-300 tracking-wide">
              Hero Cover · Tanlangan Asar
            </span>
            <button
              type="button"
              onClick={() => setActiveItemId(heroItem.id)}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-white/18 hover:bg-white/28 text-white backdrop-blur-md cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kattalashtirish</span>
            </button>
          </div>
          <div className="max-w-2xl">
            <p className="text-xs text-white/75 tabular-nums">
              {heroItem.date} · {heroItem.specs}
            </p>
            <h2 className="mt-1 text-lg sm:text-2xl font-semibold text-white">
              {heroItem.title}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-white/85">{heroItem.caption}</p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Galereya filtrlari"
        className="flex flex-wrap items-center gap-1.5"
      >
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filterTab === tab.id}
            onClick={() => setFilterTab(tab.id)}
            data-testid={`gallery-filter-${tab.id}`}
            className={`min-h-[36px] px-3.5 rounded-full text-xs font-medium cursor-pointer border ${
              filterTab === tab.id
                ? `${palette.solidBgClass} border-transparent`
                : 'bg-white/50 dark:bg-white/6 border-white/60 dark:border-white/12 text-slate-700 dark:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Layout Views: Grid / Masonry / Slider */}
      {layoutMode === 'grid' && (
        <div
          data-testid="gallery-grid-view"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filteredItems.map((item) => renderTileCard(item, false))}
        </div>
      )}

      {layoutMode === 'masonry' && (
        <div
          data-testid="gallery-masonry-view"
          className="columns-1 sm:columns-2 lg:columns-3 gap-4"
        >
          {filteredItems.map((item) => renderTileCard(item, true))}
        </div>
      )}

      {layoutMode === 'slider' && currentSlide && (
        <div
          data-testid="gallery-slider-view"
          className="rounded-[24px] bg-slate-900 border border-white/40 dark:border-white/15 overflow-hidden"
        >
          <div className="relative aspect-[16/9] bg-black">
            <img
              src={currentSlide.imageUrl}
              alt={currentSlide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent p-5 flex flex-col justify-end">
              <p className="text-xs text-white/75 tabular-nums">
                {safeSliderIdx + 1} / {filteredItems.length} · {currentSlide.date}
              </p>
              <h3 className="mt-0.5 text-lg sm:text-xl font-semibold text-white">
                {currentSlide.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-white/80 max-w-2xl">
                {currentSlide.caption}
              </p>
            </div>
          </div>
          <div className="p-3.5 bg-slate-950/85 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                setSliderIndex(
                  (safeSliderIdx - 1 + filteredItems.length) % filteredItems.length,
                )
              }
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-medium bg-white/12 hover:bg-white/20 text-white cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Oldingi</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveItemId(currentSlide.id)}
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              Lightbox da ochish
            </button>
            <button
              type="button"
              onClick={() => setSliderIndex((safeSliderIdx + 1) % filteredItems.length)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-medium bg-white/12 hover:bg-white/20 text-white cursor-pointer"
            >
              <span>Keyingi</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox with Interactive Before/After + Video Reel + Share/Download */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          data-testid="gallery-lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xl"
        >
          <div className="animate-glass-in relative w-full max-w-3xl rounded-[28px] bg-slate-900/95 border border-white/20 overflow-hidden shadow-2xl">
            <div className="relative aspect-[16/10] bg-black overflow-hidden">
              <img
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className={`w-full h-full object-cover transition-transform duration-300 ${
                  isZoomed ? 'scale-125' : 'scale-100'
                }`}
              />

              {activeItem.category === 'before-after' && activeItem.beforeImageUrl && (
                <>
                  <div
                    className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-sky-400"
                    style={{ width: `${beforeAfterRatio}%` }}
                  >
                    <img
                      src={activeItem.beforeImageUrl}
                      alt="Oldingi ko‘rinish"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 flex items-center gap-3 bg-black/65 backdrop-blur-md rounded-full px-4 py-2">
                    <span className="text-[11px] text-white/85 shrink-0">
                      {activeItem.beforeLabel ?? 'Oldin'}
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={90}
                      value={beforeAfterRatio}
                      onChange={(e) => setBeforeAfterRatio(Number(e.target.value))}
                      aria-label="Before va After taqqoslash"
                      className="w-full accent-sky-400"
                    />
                    <span className="text-[11px] text-sky-300 shrink-0">
                      {activeItem.afterLabel ?? 'Keyin'}
                    </span>
                  </div>
                </>
              )}

              {activeItem.category === 'video' && activeItem.videoHighlights && (
                <div className="absolute bottom-3 left-4 right-4 rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 p-3 text-white flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setIsVideoPlaying((p) => !p)}
                      className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                    >
                      {isVideoPlaying ? (
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{isVideoPlaying ? 'Pauza' : 'Demo videoni ijro etish'}</span>
                    </button>
                    <span className="text-xs tabular-nums text-white/80">
                      0:{String(videoTickSec).padStart(2, '0')} / 0:
                      {String(activeItem.videoDurationSec ?? 24).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className={`h-full transition-[width] duration-300 ${palette.solidBgClass}`}
                      style={{
                        width: `${Math.round(
                          (videoTickSec / (activeItem.videoDurationSec || 24)) * 100,
                        )}%`,
                      }}
                    />
                  </div>
                  <p className="text-[11px] text-sky-200">
                    {
                      activeItem.videoHighlights[
                        Math.min(
                          activeItem.videoHighlights.length - 1,
                          Math.floor(videoTickSec / 8),
                        )
                      ]
                    }
                  </p>
                </div>
              )}

              <div className="absolute top-3 right-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  aria-label="Kattalashtirish"
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-black/60 hover:bg-black/80 text-white cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveItemId(null)}
                  data-testid="lightbox-close"
                  aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-black/60 hover:bg-black/80 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white">
              <div className="min-w-0">
                <p className="text-xs text-white/65 tabular-nums">
                  {activeItem.date} · {activeItem.specs}
                  {activeItem.fromTripTitle ? ` · From Trip: ${activeItem.fromTripTitle}` : ''}
                </p>
                <h2 className="mt-0.5 text-lg font-semibold truncate">{activeItem.title}</h2>
                <p className="mt-1 text-sm text-white/80">{activeItem.caption}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleShare(activeItem)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full bg-white/12 hover:bg-white/22 text-xs text-white cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{shareCopied ? 'Nusxalandi' : 'Ulashish'}</span>
                </button>
                <a
                  href={activeItem.imageUrl}
                  download={`${activeItem.id}.jpg`}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full bg-white/12 hover:bg-white/22 text-xs text-white"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Yuklash</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    setActiveItemId((id) =>
                      id ? getAdjacentGalleryMediaId(filteredItems, id, 'prev') : null,
                    )
                  }
                  data-testid="lightbox-prev"
                  aria-label={t(UI_COPY.sectionsContent.prevPhoto, locale)}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-white/12 hover:bg-white/22 text-white cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveItemId((id) =>
                      id ? getAdjacentGalleryMediaId(filteredItems, id, 'next') : null,
                    )
                  }
                  data-testid="lightbox-next"
                  aria-label={t(UI_COPY.sectionsContent.nextPhoto, locale)}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-white/12 hover:bg-white/22 text-white cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
