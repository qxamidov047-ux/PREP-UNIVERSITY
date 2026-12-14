import {
  Disc3,
  Headphones,
  Pause,
  Play,
  Plus,
  Radio,
  SkipBack,
  SkipForward,
  Tv,
  Volume2,
  VolumeX,
  Youtube,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { UI_COPY, t, type Locale } from '../../utils/i18n';
import {
  formatDurationMMSS,
  parseYouTubeVideoId,
  type AudioOutputDevice,
  type AudioTrack,
} from '../../utils/island';

interface AudioWidgetProps {
  locale: Locale;
  tracks: readonly AudioTrack[];
  track: AudioTrack;
  isPlaying: boolean;
  elapsedSec: number;
  audioOutput: AudioOutputDevice;
  onChangeAudioOutput: (device: AudioOutputDevice) => void;
  onSeek: (sec: number) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSelectTrack: (index: number) => void;
  onAddYouTubeTrack: (videoId: string) => void;
  isYouTubeVideoOpen: boolean;
  onToggleYouTubeVideo: () => void;
  isMuted?: boolean;
  onToggleMute?: () => void;
  volume?: number;
  onChangeVolume?: (val: number) => void;
}

const OUTPUTS: ReadonlyArray<{ id: AudioOutputDevice; icon: typeof Volume2 }> = [
  { id: 'speaker', icon: Volume2 },
  { id: 'airpods', icon: Headphones },
  { id: 'studio', icon: Radio },
];

export function AudioWidget({
  locale,
  tracks,
  track,
  isPlaying,
  elapsedSec,
  audioOutput,
  onChangeAudioOutput,
  onSeek,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSelectTrack,
  onAddYouTubeTrack,
  isYouTubeVideoOpen,
  onToggleYouTubeVideo,
  isMuted = false,
  onToggleMute,
  volume = 72,
  onChangeVolume,
}: AudioWidgetProps) {
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [failedCoverId, setFailedCoverId] = useState<string | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<'1x' | '1.25x' | '1.5x'>('1x');
  const [isLooping, setIsLooping] = useState(false);

  const cycleSpeed = () => {
    setPlaybackSpeed((s) => (s === '1x' ? '1.25x' : s === '1.25x' ? '1.5x' : '1x'));
  };

  const progressPct = Math.min(100, (elapsedSec / track.durationSec) * 100);
  const showCoverImg = Boolean(track.coverUrl && failedCoverId !== track.id);
  const showEqPulse = isPlaying && !isMuted && volume > 0;
  const currentTrackPos = Math.max(
    1,
    tracks.findIndex((item) => item.id === track.id) + 1,
  );
  const effectiveVolume = isMuted ? 0 : volume;

  const handleAddYouTube = (event: FormEvent) => {
    event.preventDefault();
    const videoId = parseYouTubeVideoId(urlInput);
    if (!videoId) {
      setUrlError(t(UI_COPY.audio.invalidLink, locale));
      return;
    }
    setUrlError(null);
    setUrlInput('');
    onAddYouTubeTrack(videoId);
  };

  return (
    <div className="flex flex-col gap-3" data-testid="island-widget-audio">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden="true"
            className={`relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500/35 via-indigo-500/30 to-slate-800 border border-white/20 overflow-hidden shrink-0 transition-shadow ${
              isPlaying ? 'shadow-[0_0_20px_rgba(56,189,248,0.35)]' : ''
            }`}
          >
            {showCoverImg ? (
              <img
                src={track.coverUrl}
                alt=""
                onError={() => setFailedCoverId(track.id)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Disc3
                className={`w-5 h-5 text-sky-200 ${isPlaying ? 'animate-spin' : ''}`}
                style={isPlaying ? { animationDuration: '5s' } : undefined}
              />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-[11px] font-medium text-white/65 leading-tight">
                {isPlaying ? t(UI_COPY.audio.nowPlaying, locale) : t(UI_COPY.audio.paused, locale)}
              </p>
              <span aria-hidden="true" className="inline-flex items-end gap-[2px] h-2.5 px-1">
                <span className={`w-[2px] h-2 rounded-full bg-sky-300 ${showEqPulse ? 'eq-bar-1' : 'opacity-35 scale-y-50'}`} />
                <span className={`w-[2px] h-2.5 rounded-full bg-cyan-200 ${showEqPulse ? 'eq-bar-2' : 'opacity-35 scale-y-75'}`} />
                <span className={`w-[2px] h-1.5 rounded-full bg-sky-300 ${showEqPulse ? 'eq-bar-3' : 'opacity-35 scale-y-40'}`} />
                <span className={`w-[2px] h-2 rounded-full bg-indigo-300 ${showEqPulse ? 'eq-bar-4' : 'opacity-35 scale-y-60'}`} />
              </span>
              {track.youtubeId && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-500/25 border border-rose-300/30 px-1.5 py-0.2 text-[9.5px] font-semibold text-rose-200">
                  <Youtube className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>YT</span>
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-white truncate">
              {track.title}
            </p>
            <p className="text-xs text-white/65 truncate">{track.artist}</p>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={cycleSpeed}
            data-testid="audio-speed-btn"
            aria-label="Playback speed"
            className="hidden sm:inline-flex items-center justify-center min-h-[32px] px-2 rounded-full bg-white/8 hover:bg-white/16 text-[10.5px] font-semibold text-sky-200 tabular-nums cursor-pointer"
          >
            {playbackSpeed}
          </button>

          <button
            type="button"
            onClick={() => setIsLooping((l) => !l)}
            data-testid="audio-loop-btn"
            aria-pressed={isLooping}
            aria-label="Repeat track"
            className={`hidden sm:inline-flex items-center justify-center min-h-[32px] px-2 rounded-full text-[10.5px] font-medium cursor-pointer ${
              isLooping
                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-300/35'
                : 'bg-white/8 text-white/65 hover:bg-white/16'
            }`}
          >
            Loop
          </button>

          <button
            type="button"
            onClick={onPrevTrack}
            data-testid="audio-prev-btn"
            aria-label={t(UI_COPY.audio.prev, locale)}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full hover:bg-white/15 text-white/85 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <SkipBack className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            data-testid="audio-play-btn"
            aria-label={isPlaying ? t(UI_COPY.audio.pause, locale) : t(UI_COPY.audio.play, locale)}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-white text-slate-950 hover:bg-white/90 transition-transform active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onNextTrack}
            data-testid="audio-next-btn"
            aria-label={t(UI_COPY.audio.next, locale)}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full hover:bg-white/15 text-white/85 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <SkipForward className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Seekable Track Progress Bar */}
      <div className="flex items-center gap-2.5 text-[11px] text-white/65 tabular-nums">
        <span>{formatDurationMMSS(elapsedSec)}</span>
        <div className="relative flex-1 h-4 flex items-center">
          <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-white/90 transition-[width] duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={track.durationSec}
            value={elapsedSec}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label={track.title}
            data-testid="audio-seek-slider"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
        <span>{formatDurationMMSS(track.durationSec)}</span>
      </div>

      {/* Output Device Selector + Interactive Volume Slider + YouTube Video Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {OUTPUTS.map(({ id, icon: Icon }) => {
            const active = id === audioOutput;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeAudioOutput(id)}
                data-testid={`audio-output-${id}`}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-500/25 border border-sky-300/40 text-sky-200'
                    : 'bg-white/6 hover:bg-white/12 border border-white/10 text-white/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t(UI_COPY.audioOutput[id], locale)}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleMute && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/8 border border-white/12 pl-1 pr-2.5 h-[32px]">
              <button
                type="button"
                onClick={onToggleMute}
                data-testid="audio-mute-btn"
                aria-pressed={isMuted}
                aria-label={t(UI_COPY.settings.sound, locale)}
                className={`inline-flex items-center justify-center w-6 h-6 rounded-full transition-colors cursor-pointer ${
                  isMuted
                    ? 'bg-rose-500/30 text-rose-200'
                    : 'hover:bg-white/15 text-sky-300'
                }`}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
              </button>

              {onChangeVolume && (
                <>
                  <div className="relative w-14 h-4 flex items-center">
                    <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-300 transition-[width] duration-100"
                        style={{ width: `${effectiveVolume}%` }}
                      />
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={effectiveVolume}
                      onChange={(e) => onChangeVolume(Number(e.target.value))}
                      aria-label={t(UI_COPY.controlCenter.volume, locale)}
                      data-testid="audio-volume-slider"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                  <span className="text-[10.5px] font-semibold tabular-nums text-white/80 min-w-[26px] text-right">
                    {effectiveVolume}%
                  </span>
                </>
              )}
            </div>
          )}

          {track.youtubeId && (
            <button
              type="button"
              onClick={onToggleYouTubeVideo}
              data-testid="audio-video-toggle"
              aria-pressed={isYouTubeVideoOpen}
              className={`inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                isYouTubeVideoOpen
                  ? 'bg-rose-500/30 border border-rose-300/45 text-rose-100'
                  : 'bg-white/10 hover:bg-white/18 border border-white/15 text-white/85'
              }`}
            >
              <Tv className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t(UI_COPY.audio.videoToggle, locale)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Playlist Quick Switcher (Ed Sheeran, Selena Gomez, Ambient + Custom YT) */}
      <div className="flex flex-col gap-1.5 pt-1 border-t border-white/10">
        <div className="flex items-center justify-between text-[10.5px] font-medium text-white/55">
          <span>{t(UI_COPY.audio.playlist, locale)}</span>
          <span className="tabular-nums">
            {currentTrackPos} / {tracks.length}
          </span>
        </div>

        <div
          data-testid="audio-playlist"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
        >
          {tracks.map((item, idx) => {
            const active = item.id === track.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTrack(idx)}
                data-testid={`audio-track-${item.id}`}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 min-h-[32px] max-w-[190px] px-2.5 rounded-full text-[11px] font-medium shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-slate-950'
                    : 'bg-white/8 hover:bg-white/16 text-white/80 border border-white/10'
                }`}
              >
                {item.youtubeId ? (
                  <Youtube
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? 'text-rose-600' : 'text-rose-400'
                    }`}
                    aria-hidden="true"
                  />
                ) : (
                  <Disc3 className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
                )}
                <span className="truncate">{item.title}</span>
              </button>
            );
          })}
        </div>

        {/* Add Custom YouTube URL */}
        <form onSubmit={handleAddYouTube} className="flex items-center gap-1.5 pt-0.5">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => {
              if (urlError) setUrlError(null);
              setUrlInput(e.target.value);
            }}
            placeholder={t(UI_COPY.audio.youtubePlaceholder, locale)}
            aria-label={t(UI_COPY.audio.youtubePlaceholder, locale)}
            data-testid="audio-youtube-input"
            className="flex-1 min-w-0 min-h-[34px] rounded-full bg-white/8 border border-white/14 px-3 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            data-testid="audio-youtube-submit"
            className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full bg-white/14 hover:bg-white/24 text-xs font-medium text-white shrink-0 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(UI_COPY.audio.addYoutube, locale)}</span>
          </button>
        </form>
        {urlError && (
          <p role="alert" data-testid="audio-youtube-error" className="text-[11px] text-rose-300 px-1">
            {urlError}
          </p>
        )}
      </div>
    </div>
  );
}
