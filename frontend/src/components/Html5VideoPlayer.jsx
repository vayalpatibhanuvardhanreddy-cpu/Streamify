import { useEffect, useRef, useState, useCallback } from 'react';
import {
  AlertCircle,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatPlaybackTime } from '../utils/formatters';

/**
 * Reusable HTML5 MP4/WebM Video Player with custom controls, keyboard shortcuts,
 * loading/buffering/error states, timestamp resume, and progress tracking hooks.
 */
const Html5VideoPlayer = ({
  src,
  poster = '',
  title = '',
  initialTimeSeconds = 0,
  autoPlay = true,
  onPlaybackStart,
  onProgressSave,
}) => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const hideControlsTimerRef = useRef(null);
  const hasAppliedInitialSeekRef = useRef(false);
  const hasStartedSessionRef = useRef(false);
  const lastSavedWallTimeRef = useRef(0);
  const isSeekingRef = useRef(false);

  // Keep latest callbacks in refs so unmount / event listeners never read stale closures
  const onPlaybackStartRef = useRef(onPlaybackStart);
  const onProgressSaveRef = useRef(onProgressSave);
  onPlaybackStartRef.current = onPlaybackStart;
  onProgressSaveRef.current = onProgressSave;

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [resumeBanner, setResumeBanner] = useState('');

  const emitProgressSave = useCallback((reason, overrideTime) => {
    const video = videoRef.current;
    if (!video || !onProgressSaveRef.current) return;

    const rawDuration = Number.isFinite(video.duration) ? video.duration : 0;
    const rawTime =
      overrideTime !== undefined
        ? overrideTime
        : Number.isFinite(video.currentTime)
          ? video.currentTime
          : 0;

    if (rawDuration <= 0 && rawTime <= 0) return;

    lastSavedWallTimeRef.current = Date.now();
    onProgressSaveRef.current({
      currentTimeSeconds: Math.max(0, Math.round(rawTime)),
      durationSeconds: Math.max(0, Math.round(rawDuration)),
      reason,
    });
  }, []);

  const scheduleHideControls = useCallback(() => {
    if (hideControlsTimerRef.current) {
      clearTimeout(hideControlsTimerRef.current);
    }
    setShowControls(true);
    hideControlsTimerRef.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setShowControls(false);
      }
    }, 2800);
  }, []);

  useEffect(() => {
    hasAppliedInitialSeekRef.current = false;
    hasStartedSessionRef.current = false;
    lastSavedWallTimeRef.current = 0;
    setIsLoading(true);
    setIsBuffering(false);
    setErrorMsg('');
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setResumeBanner('');
  }, [src]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (hideControlsTimerRef.current) {
        clearTimeout(hideControlsTimerRef.current);
      }
      if (hasStartedSessionRef.current && videoRef.current) {
        emitProgressSave('close');
      }
    };
  }, [emitProgressSave]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || errorMsg) return;
    if (video.paused || video.ended) {
      video.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      video.pause();
    }
    scheduleHideControls();
  }, [errorMsg, scheduleHideControls]);

  const seekBy = useCallback(
    (deltaSeconds) => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration)) return;
      const target = Math.min(
        video.duration,
        Math.max(0, (video.currentTime || 0) + deltaSeconds)
      );
      video.currentTime = target;
      setCurrentTime(target);
      scheduleHideControls();
    },
    [scheduleHideControls]
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    scheduleHideControls();
  }, [scheduleHideControls]);

  const changeVolume = useCallback(
    (nextVol) => {
      const video = videoRef.current;
      if (!video) return;
      const clamped = Math.min(1, Math.max(0, nextVol));
      video.volume = clamped;
      video.muted = clamped === 0;
      setVolume(clamped);
      setIsMuted(clamped === 0);
      scheduleHideControls();
    },
    [scheduleHideControls]
  );

  const toggleFullscreen = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
    scheduleHideControls();
  }, [scheduleHideControls]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' && e.target.type !== 'range') return;
      if (tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;

      switch (e.key) {
        case ' ':
        case 'k':
        case 'K':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
        case 'j':
        case 'J':
          e.preventDefault();
          seekBy(-10);
          break;
        case 'ArrowRight':
        case 'l':
        case 'L':
          e.preventDefault();
          seekBy(10);
          break;
        case 'ArrowUp':
          e.preventDefault();
          changeVolume((isMuted ? 0 : volume) + 0.1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          changeVolume((isMuted ? 0 : volume) - 0.1);
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          toggleMute();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, seekBy, changeVolume, toggleMute, toggleFullscreen, volume, isMuted]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    const dur = Number.isFinite(video.duration) ? video.duration : 0;
    setDuration(dur);
    setIsLoading(false);

    if (!hasAppliedInitialSeekRef.current && initialTimeSeconds > 0 && dur > 0) {
      hasAppliedInitialSeekRef.current = true;
      const safeStart = Math.min(Math.max(0, initialTimeSeconds), Math.max(0, dur - 2));
      if (safeStart > 0) {
        video.currentTime = safeStart;
        setCurrentTime(safeStart);
        setResumeBanner(`Resumed from ${formatPlaybackTime(safeStart)}`);
        setTimeout(() => setResumeBanner(''), 3500);
      }
    }

    if (autoPlay) {
      video.play().catch(() => {
        setIsPlaying(false);
      });
    }
  };

  const handlePlay = () => {
    setIsPlaying(true);
    setIsBuffering(false);
    setIsLoading(false);
    scheduleHideControls();

    if (!hasStartedSessionRef.current) {
      hasStartedSessionRef.current = true;
      lastSavedWallTimeRef.current = Date.now();
      const video = videoRef.current;
      onPlaybackStartRef.current?.({
        currentTimeSeconds: Math.round(video?.currentTime || 0),
        durationSeconds: Math.round(video?.duration || 0),
      });
    }
  };

  const handlePause = () => {
    setIsPlaying(false);
    setShowControls(true);
    const video = videoRef.current;
    if (video && !video.ended && hasStartedSessionRef.current) {
      emitProgressSave('pause');
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || isSeekingRef.current) return;
    setCurrentTime(video.currentTime || 0);

    if (
      hasStartedSessionRef.current &&
      !video.paused &&
      Date.now() - lastSavedWallTimeRef.current >= 10000
    ) {
      emitProgressSave('interval');
    }
  };

  const handleSeeked = () => {
    isSeekingRef.current = false;
    setIsBuffering(false);
    if (hasStartedSessionRef.current) {
      emitProgressSave('seek');
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setShowControls(true);
    const video = videoRef.current;
    const finalDur = Number.isFinite(video?.duration) ? video.duration : duration;
    setCurrentTime(finalDur);
    emitProgressSave('ended', finalDur);
  };

  const handleVideoError = () => {
    setIsLoading(false);
    setIsBuffering(false);
    setIsPlaying(false);
    setErrorMsg(
      'Unable to stream this video source right now. Please check your connection or retry.'
    );
  };

  const handleRetry = () => {
    const video = videoRef.current;
    if (!video) return;
    setErrorMsg('');
    setIsLoading(true);
    setIsBuffering(false);
    video.load();
  };

  const handleRangeChange = (e) => {
    const val = Number(e.target.value);
    isSeekingRef.current = true;
    setCurrentTime(val);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onMouseMove={scheduleHideControls}
      onMouseLeave={() => {
        if (isPlaying) setShowControls(false);
      }}
      className="relative w-full h-full bg-black select-none group focus:outline-none"
      aria-label={title ? `${title} video player` : 'Video player'}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster || undefined}
        preload="metadata"
        playsInline
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onLoadedMetadata={handleLoadedMetadata}
        onCanPlay={() => {
          setIsLoading(false);
          setIsBuffering(false);
        }}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => {
          setIsBuffering(false);
          setIsLoading(false);
        }}
        onPlay={handlePlay}
        onPause={handlePause}
        onTimeUpdate={handleTimeUpdate}
        onSeeked={handleSeeked}
        onEnded={handleEnded}
        onError={handleVideoError}
        className="w-full h-full object-contain cursor-pointer"
      />

      {/* Resume toast */}
      {resumeBanner && (
        <div className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded-lg bg-black/80 border border-white/15 text-xs font-medium text-emerald-300 backdrop-blur-sm">
          {resumeBanner}
        </div>
      )}

      {/* Loading / Buffering Overlay */}
      {(isLoading || isBuffering) && !errorMsg && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/50 pointer-events-none">
          <Loader2 className="w-10 h-10 text-stream-accent animate-spin" />
          <span className="mt-2 text-xs font-medium text-zinc-200">
            {isLoading ? 'Loading video...' : 'Buffering...'}
          </span>
        </div>
      )}

      {/* Error Overlay */}
      {errorMsg && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/85 p-6 text-center">
          <AlertCircle className="w-11 h-11 text-red-400 mb-3" />
          <p className="text-sm font-medium text-zinc-100 max-w-md">{errorMsg}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white text-xs font-semibold transition"
          >
            <RotateCcw className="w-4 h-4" />
            Retry Playback
          </button>
        </div>
      )}

      {/* Center Play Button when paused and ready */}
      {!isPlaying && !isLoading && !errorMsg && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Play video"
          className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-stream-accent/90 hover:bg-stream-accent text-white flex items-center justify-center shadow-xl transition transform hover:scale-105 z-10"
        >
          <Play className="w-7 h-7 fill-white ml-0.5" />
        </button>
      )}

      {/* Bottom Controls Bar */}
      {!errorMsg && (
        <div
          className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-4 pt-8 pb-3 transition-opacity duration-200 ${
            showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {/* Seek Bar */}
          <div className="relative flex items-center mb-2.5">
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={1}
              value={currentTime}
              onChange={handleRangeChange}
              aria-label="Seek video position"
              style={{
                background: `linear-gradient(to right, #e50914 ${progressPct}%, rgba(255,255,255,0.22) ${progressPct}%)`,
              }}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-stream-accent"
            />
          </div>

          <div className="flex items-center justify-between gap-3 text-white">
            {/* Left controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={togglePlay}
                title={isPlaying ? 'Pause (Space / K)' : 'Play (Space / K)'}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="p-1.5 rounded-lg hover:bg-white/15 transition"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
              </button>

              <button
                type="button"
                onClick={() => seekBy(-10)}
                title="Rewind 10s (J / Left Arrow)"
                aria-label="Rewind 10 seconds"
                className="p-1.5 rounded-lg hover:bg-white/15 transition hidden sm:inline-flex items-center gap-0.5 text-xs"
              >
                <RotateCcw className="w-4 h-4" />
                <span>10</span>
              </button>

              <button
                type="button"
                onClick={() => seekBy(10)}
                title="Forward 10s (L / Right Arrow)"
                aria-label="Forward 10 seconds"
                className="p-1.5 rounded-lg hover:bg-white/15 transition hidden sm:inline-flex items-center gap-0.5 text-xs"
              >
                <RotateCw className="w-4 h-4" />
                <span>10</span>
              </button>

              {/* Volume */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                  className="p-1.5 rounded-lg hover:bg-white/15 transition"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-5 h-5 text-zinc-300" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => changeVolume(Number(e.target.value))}
                  aria-label="Volume"
                  className="w-16 sm:w-20 h-1 rounded-full appearance-none bg-white/25 cursor-pointer accent-stream-accent"
                />
              </div>

              <span className="text-xs font-mono text-zinc-200 tabular-nums ml-1">
                {formatPlaybackTime(currentTime)} / {formatPlaybackTime(duration)}
              </span>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-[11px] text-zinc-400">
                Space: Play/Pause · J/L: ±10s · M: Mute · F: Fullscreen
              </span>
              <button
                type="button"
                onClick={toggleFullscreen}
                title={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen (F)'}
                aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                className="p-1.5 rounded-lg hover:bg-white/15 transition"
              >
                {isFullscreen ? (
                  <Minimize className="w-5 h-5" />
                ) : (
                  <Maximize className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Html5VideoPlayer;
