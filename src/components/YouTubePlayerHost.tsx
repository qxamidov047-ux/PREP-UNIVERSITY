import { Tv, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { UI_COPY, t, type Locale } from '../utils/i18n';
import { buildYouTubeEmbedUrl, type AudioTrack } from '../utils/island';

interface YouTubePlayerHostProps {
  locale: Locale;
  track: AudioTrack;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  isVideoOpen: boolean;
  onCloseVideo: () => void;
  seekRequest: { seq: number; sec: number } | null;
}

export function YouTubePlayerHost({
  locale,
  track,
  isPlaying,
  isMuted,
  volume,
  isVideoOpen,
  onCloseVideo,
  seekRequest,
}: YouTubePlayerHostProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const isFrameLoadedRef = useRef(false);
  const activatedTrackIdRef = useRef<string | null>(null);

  const youtubeId = track.youtubeId;
  const shouldMount = Boolean(youtubeId && (isPlaying || isVideoOpen || activatedTrackIdRef.current === track.id));

  if (youtubeId && (isPlaying || isVideoOpen)) {
    activatedTrackIdRef.current = track.id;
  } else if (!youtubeId) {
    activatedTrackIdRef.current = null;
  }

  useEffect(() => {
    isFrameLoadedRef.current = false;
  }, [youtubeId]);

  const sendCommand = (func: string, args: unknown[] = []) => {
    if (!isFrameLoadedRef.current) return;
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({
        event: 'command',
        func,
        args,
      }),
      'https://www.youtube.com',
    );
  };

  useEffect(() => {
    if (!shouldMount || !youtubeId) return;
    sendCommand(isPlaying ? 'playVideo' : 'pauseVideo');
  }, [isPlaying, shouldMount, youtubeId]);

  useEffect(() => {
    if (!shouldMount || !youtubeId) return;
    sendCommand(isMuted ? 'mute' : 'unMute');
    sendCommand('setVolume', [volume]);
  }, [isMuted, volume, shouldMount, youtubeId]);

  useEffect(() => {
    if (!shouldMount || !youtubeId || !seekRequest) return;
    sendCommand('seekTo', [seekRequest.sec, true]);
  }, [seekRequest, shouldMount, youtubeId]);

  if (!shouldMount || !youtubeId) {
    return null;
  }

  return (
    <div
      data-testid="youtube-player-host"
      aria-hidden={!isVideoOpen}
      className={
        isVideoOpen
          ? 'liquid-glass-shell animate-glass-in fixed bottom-4 right-4 z-40 w-[min(340px,calc(100vw-2rem))] rounded-[24px] bg-slate-950/90 text-white border border-white/22 p-2.5 shadow-[0_24px_64px_rgba(0,0,0,0.62)] flex flex-col gap-2'
          : 'fixed bottom-0 right-0 w-[1px] h-[1px] opacity-0 pointer-events-none overflow-hidden'
      }
    >
      {isVideoOpen && (
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white truncate">
            <Tv className="w-3.5 h-3.5 text-rose-400 shrink-0" aria-hidden="true" />
            <span className="truncate">{track.title}</span>
          </span>
          <button
            type="button"
            onClick={onCloseVideo}
            data-testid="youtube-video-close"
            aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/12 hover:bg-white/22 text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className={isVideoOpen ? 'relative w-full aspect-video rounded-[16px] overflow-hidden bg-black' : 'w-[1px] h-[1px]'}>
        <iframe
          ref={iframeRef}
          key={youtubeId}
          src={buildYouTubeEmbedUrl(youtubeId, isPlaying)}
          title={track.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          tabIndex={isVideoOpen ? 0 : -1}
          onLoad={() => {
            isFrameLoadedRef.current = true;
            sendCommand(isMuted ? 'mute' : 'unMute');
            sendCommand('setVolume', [volume]);
            if (isPlaying) {
              sendCommand('playVideo');
            }
          }}
          className="w-full h-full border-0"
        />
      </div>
    </div>
  );
}
