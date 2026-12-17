import { useEffect } from 'react';
import { Film, ShieldCheck, Video, X } from 'lucide-react';
import Html5VideoPlayer from './Html5VideoPlayer';
import { isDirectVideoUrl, normalizeYouTubeEmbedUrl } from '../utils/mediaUrls';

const VideoModal = ({
  isOpen,
  onClose,
  onSwitchMode,
  title,
  posterUrl = '',
  videoUrl = '',
  trailerUrl = '',
  mode = 'trailer',
  isPublicDomain = false,
  sourceAttribution = '',
  episodeLabel = '',
  initialTimeSeconds = 0,
  autoPlay = true,
  onPlaybackStart,
  onProgressSave,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isWatchMode = mode === 'watch';
  const hasFullStream = isDirectVideoUrl(videoUrl);
  const directTrailer = isDirectVideoUrl(trailerUrl);
  const youtubeTrailerEmbed = normalizeYouTubeEmbedUrl(trailerUrl, { autoPlay });
  const hasTrailer = Boolean(directTrailer || youtubeTrailerEmbed);
  const hasAnyMedia = hasFullStream || hasTrailer;

  const badgeLabel = isWatchMode
    ? hasFullStream
      ? episodeLabel
        ? `Full Episode (${episodeLabel})`
        : 'Full Movie'
      : hasTrailer
        ? 'Stream Not Available'
        : 'Not Available'
    : hasTrailer
      ? 'Official Trailer'
      : hasFullStream
        ? 'Trailer Not Available'
        : 'Not Available';

  const badgeClass =
    isWatchMode && hasFullStream
      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
      : !isWatchMode && hasTrailer
        ? 'bg-amber-500/15 border-amber-500/35 text-amber-700 dark:text-amber-300'
        : 'bg-zinc-500/15 border-zinc-500/35 text-zinc-700 dark:text-zinc-300';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — ${badgeLabel}`}
    >
      <div className="relative w-full max-w-5xl rounded-2xl bg-stream-card border border-stream-border overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-stream-border">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            {isWatchMode && hasFullStream ? (
              <Film className="w-5 h-5 text-stream-accent shrink-0" />
            ) : (
              <Video className="w-5 h-5 text-stream-accent shrink-0" />
            )}

            <h3 className="font-semibold text-zinc-900 dark:text-white text-sm sm:text-base truncate">
              {title}
            </h3>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeClass}`}
            >
              {badgeLabel}
            </span>

            {isWatchMode && hasFullStream && isPublicDomain && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-[11px] font-medium text-sky-700 dark:text-sky-300">
                <ShieldCheck className="w-3 h-3" />
                Verified Free Legal Stream
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isWatchMode && hasTrailer && onSwitchMode && (
              <button
                type="button"
                onClick={() => onSwitchMode('trailer')}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-200 hover:bg-zinc-300 dark:bg-white/10 dark:hover:bg-white/15 text-zinc-800 dark:text-zinc-200 transition"
              >
                Official Trailer
              </button>
            )}
            {!isWatchMode && hasFullStream && onSwitchMode && (
              <button
                type="button"
                onClick={() => onSwitchMode('watch')}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-stream-accent hover:bg-stream-accentHover text-white transition"
              >
                Watch Full Movie
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close player"
              className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Viewport */}
        <div className="aspect-video bg-black flex items-center justify-center">
          {isWatchMode ? (
            hasFullStream ? (
              <Html5VideoPlayer
                key={videoUrl}
                src={videoUrl}
                poster={posterUrl}
                title={title}
                initialTimeSeconds={initialTimeSeconds}
                autoPlay={autoPlay}
                onPlaybackStart={onPlaybackStart}
                onProgressSave={onProgressSave}
              />
            ) : (
              <div className="text-center p-8 max-w-lg space-y-3">
                <Film className="w-12 h-12 text-stream-accent mx-auto" />
                <h4 className="text-zinc-100 font-semibold text-base">
                  {hasAnyMedia
                    ? 'Full Movie Stream Not Available'
                    : 'Not Available'}
                </h4>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  {hasAnyMedia
                    ? 'Streamify only streams full movies with verified public-domain or open-license rights. Only the official trailer is available for this title.'
                    : 'Neither a full-length stream nor an official trailer is currently available for this title.'}
                </p>
                {hasTrailer && onSwitchMode && (
                  <button
                    type="button"
                    onClick={() => onSwitchMode('trailer')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white text-xs sm:text-sm font-semibold transition"
                  >
                    <Video className="w-4 h-4" />
                    Watch Official Trailer Instead
                  </button>
                )}
              </div>
            )
          ) : directTrailer ? (
            <Html5VideoPlayer
              key={`trailer-${trailerUrl}`}
              src={trailerUrl}
              poster={posterUrl}
              title={`${title} Official Trailer`}
              autoPlay={autoPlay}
            />
          ) : youtubeTrailerEmbed ? (
            <iframe
              src={youtubeTrailerEmbed}
              title={`${title} — Official Trailer`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="text-center p-8 max-w-lg space-y-3">
              <Video className="w-11 h-11 text-zinc-500 mx-auto" />
              <h4 className="text-zinc-100 font-semibold text-base">
                {hasFullStream ? 'Official Trailer Not Available' : 'Not Available'}
              </h4>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                {hasFullStream
                  ? 'No official trailer is available, but a verified full-length stream is ready to watch.'
                  : 'Neither a full-length stream nor an official trailer is currently available for this title.'}
              </p>
              {hasFullStream && onSwitchMode && (
                <button
                  type="button"
                  onClick={() => onSwitchMode('watch')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white text-xs sm:text-sm font-semibold transition"
                >
                  <Film className="w-4 h-4" />
                  Watch Full Movie Instead
                </button>
              )}
            </div>
          )}
        </div>

        {/* Attribution / Legal Footer */}
        {((isWatchMode && hasFullStream && sourceAttribution) || (!isWatchMode && hasTrailer)) && (
          <div className="px-4 sm:px-5 py-2.5 border-t border-stream-border bg-stream-surface flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span>
              {isWatchMode && sourceAttribution
                ? `Source: ${sourceAttribution}`
                : 'Previewing Official Trailer via verified embed'}
            </span>
            {isWatchMode && hasFullStream && (
              <span>Progress auto-saves every 10s while signed in</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoModal;
