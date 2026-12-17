import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Clock,
  Film,
  MessageSquare,
  Play,
  Send,
  ShieldCheck,
  Star,
  Trash2,
  Tv,
  Video,
} from 'lucide-react';
import {
  movieService,
  seriesService,
  reviewService,
  historyService,
} from '../services/streamifyService';
import { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MediaImage from '../components/MediaImage';
import MediaCard from '../components/MediaCard';
import VideoModal from '../components/VideoModal';
import Html5VideoPlayer from '../components/Html5VideoPlayer';
import { LoadingSpinner, ErrorBanner } from '../components/StateFeedback';
import {
  formatDate,
  formatDuration,
  formatPlaybackTime,
  formatRemainingTime,
} from '../utils/formatters';
import { isDirectVideoUrl, normalizeYouTubeEmbedUrl, hasValidTrailerUrl } from '../utils/mediaUrls';

const DetailsPage = ({ forcedType }) => {
  const { type: routeType, id } = useParams();
  const mediaType = forcedType || (routeType === 'series' ? 'series' : 'movie');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { user, activeProfile, isInWatchlist, toggleWatchlist } = useAuth();

  const [item, setItem] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [savedHistory, setSavedHistory] = useState(null);
  const [selectedEpisodeIdx, setSelectedEpisodeIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('trailer');
  const [watchNotice, setWatchNotice] = useState('');

  const autoOpenedKeyRef = useRef('');
  const viewIncrementedRef = useRef(false);
  const lastSavedKeyRef = useRef('');

  const [rating, setRating] = useState(9);
  const [reviewTitle, setReviewTitle] = useState('');
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const fetcher = mediaType === 'series' ? seriesService.getById : movieService.getById;
      const [detailRes, reviewRes, historyRes] = await Promise.all([
        fetcher(id),
        reviewService.getByMedia(id, mediaType),
        user
          ? historyService.getItem(mediaType, id).catch(() => ({ data: null }))
          : Promise.resolve({ data: null }),
      ]);
      setItem(detailRes.data);
      setRelated(detailRes.related || []);
      setReviews(reviewRes.data || []);
      setSavedHistory(historyRes?.data || null);
      setSelectedEpisodeIdx(0);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load details for this title.'));
    } finally {
      setLoading(false);
    }
  }, [id, mediaType, user]);

  useEffect(() => {
    loadDetails();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [loadDetails]);

  useEffect(() => {
    const autoplayParam = searchParams.get('autoplay');
    if (loading || !item || autoplayParam !== 'watch') return;

    const triggerKey = `${mediaType}-${item._id}-${autoplayParam}`;
    if (autoOpenedKeyRef.current === triggerKey) return;
    autoOpenedKeyRef.current = triggerKey;

    viewIncrementedRef.current = false;
    lastSavedKeyRef.current = '';
    setModalMode('watch');
    setModalOpen(true);

    // Clean URL param so manual close / refresh doesn't unexpectedly re-trigger if cleared
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('autoplay');
    setSearchParams(nextParams, { replace: true });
  }, [loading, item, mediaType, searchParams, setSearchParams]);

  const saved = item ? isInWatchlist(item._id) : false;

  const handleWatchlistClick = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await toggleWatchlist(mediaType, item._id);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const activeEpisode =
    mediaType === 'series' && item?.episodes?.length > 0
      ? item.episodes[selectedEpisodeIdx] || item.episodes[0]
      : null;

  const activeEpisodeLabel = activeEpisode
    ? `S${activeEpisode.seasonNumber} • E${activeEpisode.episodeNumber}: ${activeEpisode.title}`
    : '';

  const activeVideoUrl =
    mediaType === 'series' ? activeEpisode?.videoUrl || '' : item?.videoUrl || '';

  const hasPlayableFullStream = isDirectVideoUrl(activeVideoUrl);
  const hasPlayableTrailer = hasValidTrailerUrl(item?.trailerUrl);
  const hasResumeTimestamp =
    Boolean(savedHistory?.currentTimeSeconds > 0) &&
    Number(savedHistory?.progressPercent || 0) < 98;

  const handleWatchNow = () => {
    viewIncrementedRef.current = false;
    lastSavedKeyRef.current = '';
    setModalMode('watch');
    setModalOpen(true);
  };

  const handleOpenTrailer = () => {
    setModalMode('trailer');
    setModalOpen(true);
  };

  const handlePlaybackStart = useCallback(
    async ({ currentTimeSeconds, durationSeconds }) => {
      if (!user || !item || viewIncrementedRef.current) return;
      viewIncrementedRef.current = true;
      try {
        const res = await historyService.record({
          mediaType,
          mediaId: item._id,
          profileId: activeProfile?._id || null,
          currentTimeSeconds,
          durationSeconds,
          lastEpisode: activeEpisodeLabel,
          incrementView: true,
        });
        if (res?.data) setSavedHistory(res.data);
        setWatchNotice('Playback synced to Viewing History');
        setTimeout(() => setWatchNotice(''), 3000);
      } catch {
        // non-blocking
      }
    },
    [user, item, mediaType, activeProfile, activeEpisodeLabel]
  );

  const handleProgressSave = useCallback(
    async ({ currentTimeSeconds, durationSeconds, reason }) => {
      if (!user || !item) return;
      const dedupeKey = `${currentTimeSeconds}:${durationSeconds}:${reason}`;
      if (lastSavedKeyRef.current === dedupeKey) return;
      lastSavedKeyRef.current = dedupeKey;

      try {
        const res = await historyService.record({
          mediaType,
          mediaId: item._id,
          profileId: activeProfile?._id || null,
          currentTimeSeconds,
          durationSeconds,
          lastEpisode: activeEpisodeLabel,
          incrementView: false,
        });
        if (res?.data) setSavedHistory(res.data);
      } catch {
        // non-blocking
      }
    },
    [user, item, mediaType, activeProfile, activeEpisodeLabel]
  );

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setReviewError('');
    setReviewLoading(true);
    try {
      const res = await reviewService.create({
        mediaId: item._id,
        mediaType,
        rating: Number(rating),
        title: reviewTitle,
        comment,
      });
      setReviews((prev) => [res.data, ...prev]);
      setReviewTitle('');
      setComment('');
    } catch (err) {
      setReviewError(getApiErrorMessage(err, 'Could not submit review.'));
    } finally {
      setReviewLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await reviewService.remove(reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
    } catch (err) {
      setReviewError(getApiErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading title details..." />;
  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <ErrorBanner message={error} onRetry={loadDetails} />
      </div>
    );
  }
  if (!item) return null;

  return (
    <div className="pb-16">
      {/* Backdrop Hero */}
      <div className="relative min-h-[460px] lg:min-h-[540px] border-b border-stream-border overflow-hidden">
        <MediaImage
          src={item.backdropUrl || item.posterUrl}
          alt={item.title}
          fallbackTitle={item.title}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stream-bg via-stream-bg/90 to-stream-bg/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-stream-bg via-transparent to-black/20 dark:to-black/50" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
          <Link
            to={mediaType === 'series' ? '/series' : '/movies'}
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-800 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white mb-6 bg-white/80 dark:bg-black/50 px-3 py-1.5 rounded-full border border-zinc-300 dark:border-white/10"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to {mediaType === 'series' ? 'Series' : 'Movies'}
          </Link>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Poster */}
            <div className="w-44 sm:w-56 shrink-0 rounded-2xl overflow-hidden border border-stream-border shadow-2xl bg-zinc-200 dark:bg-zinc-900">
              <MediaImage
                src={item.posterUrl}
                alt={item.title}
                fallbackTitle={item.title}
                className="w-full aspect-[2/3] object-cover"
              />
            </div>

            {/* Metadata & Actions */}
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stream-accent/15 dark:bg-stream-accent/20 border border-stream-accent/40 text-xs font-semibold text-red-700 dark:text-red-300">
                  {mediaType === 'series' ? <Tv className="w-3.5 h-3.5" /> : <Film className="w-3.5 h-3.5" />}
                  {mediaType === 'series' ? 'TV Series' : 'Feature Film'}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-zinc-900/10 dark:bg-white/10 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  {item.maturityRating || 'PG-13'}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-zinc-900/10 dark:bg-white/10 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  {item.language || 'English'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                {item.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-700 dark:text-zinc-300">
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-500 dark:text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  {Number(item.rating).toFixed(1)} / 10
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                  {formatDate(item.releaseDate)} ({item.releaseYear})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                  {mediaType === 'series'
                    ? `${item.seasonsCount} Season${item.seasonsCount > 1 ? 's' : ''} • ${item.episodesCount} Episodes`
                    : formatDuration(item.durationMinutes)}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {(item.genres || []).map((g) => (
                  <span
                    key={g}
                    className="px-3 py-1 rounded-full bg-stream-card border border-stream-border text-xs font-medium text-zinc-700 dark:text-zinc-200"
                  >
                    {g}
                  </span>
                ))}
              </div>

              <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-3xl">
                {item.description}
              </p>

              <div className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                <p>
                  <span className="text-zinc-900 dark:text-zinc-200 font-medium">
                    {mediaType === 'series' ? 'Creator:' : 'Director:'}
                  </span>{' '}
                  {item.creator || item.director || 'Streamify Studios'}
                </p>
                {item.cast?.length > 0 && (
                  <p>
                    <span className="text-zinc-900 dark:text-zinc-200 font-medium">Starring:</span>{' '}
                    {item.cast.join(', ')}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {hasPlayableFullStream ? (
                  <button
                    type="button"
                    onClick={handleWatchNow}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white font-semibold text-sm transition shadow-lg shadow-red-900/30"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    {hasResumeTimestamp
                      ? `Resume (${formatPlaybackTime(savedHistory.currentTimeSeconds)})`
                      : mediaType === 'series'
                        ? 'Watch Episode'
                        : 'Watch Full Movie'}
                  </button>
                ) : hasPlayableTrailer ? (
                  <button
                    type="button"
                    onClick={handleOpenTrailer}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white font-semibold text-sm transition shadow-lg shadow-red-900/30"
                  >
                    <Video className="w-4 h-4" />
                    Watch Official Trailer
                  </button>
                ) : (
                  <span
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-200/80 dark:bg-zinc-800/80 border border-stream-border text-zinc-600 dark:text-zinc-400 font-semibold text-sm cursor-not-allowed"
                  >
                    <Video className="w-4 h-4" />
                    Playback Not Available
                  </span>
                )}

                {hasPlayableFullStream && hasPlayableTrailer && (
                  <button
                    type="button"
                    onClick={handleOpenTrailer}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-stream-card hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-stream-border text-zinc-900 dark:text-white font-medium text-sm transition"
                  >
                    <Video className="w-4 h-4 text-stream-accent" />
                    Official Trailer
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleWatchlistClick}
                  className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl border font-medium text-sm transition ${
                    saved
                      ? 'bg-stream-accent/15 border-stream-accent text-red-700 dark:text-red-200'
                      : 'bg-white/80 hover:bg-white dark:bg-white/10 dark:hover:bg-white/15 border-zinc-300 dark:border-white/15 text-zinc-900 dark:text-white'
                  }`}
                >
                  {saved ? (
                    <>
                      <BookmarkCheck className="w-4 h-4 text-stream-accent" />
                      In Watchlist
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      Add to Watchlist
                    </>
                  )}
                </button>

                {watchNotice && (
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 rounded-lg">
                    {watchNotice}
                  </span>
                )}
              </div>

              {/* Availability status, legal attribution & saved progress */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {hasPlayableFullStream ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <Film className="w-3.5 h-3.5" />
                      {mediaType === 'series' ? 'Full Episode Stream' : 'Full Movie'}
                    </span>
                    {item.isPublicDomain && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-500/30 text-xs font-medium text-sky-700 dark:text-sky-300">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {item.sourceAttribution || 'Verified Public Domain / Free Legal Stream'}
                      </span>
                    )}
                  </>
                ) : hasPlayableTrailer ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-xs font-semibold text-amber-700 dark:text-amber-300">
                    <Video className="w-3.5 h-3.5" />
                    Official Trailer
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-500/15 border border-zinc-500/30 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Not Available — No full stream or official trailer
                  </span>
                )}

                {savedHistory && savedHistory.progressPercent > 0 && (
                  <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-stream-card/90 dark:bg-black/50 border border-stream-border text-xs text-zinc-700 dark:text-zinc-200">
                    <div className="w-24 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700 overflow-hidden">
                      <div
                        className="h-full bg-stream-accent"
                        style={{ width: `${savedHistory.progressPercent}%` }}
                      />
                    </div>
                    <span>
                      {savedHistory.progressPercent}% watched
                      {savedHistory.durationSeconds > 0
                        ? ` • ${formatRemainingTime(
                            savedHistory.currentTimeSeconds,
                            savedHistory.durationSeconds
                          )}`
                        : ''}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Detail Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 space-y-12">
        {/* Trailer Section */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <Video className="w-5 h-5 text-stream-accent" />
            {hasPlayableTrailer ? 'Official Trailer Preview' : 'Trailer Not Available'}
          </h2>
          <div className="rounded-2xl overflow-hidden border border-stream-border bg-black aspect-video max-w-4xl">
            {isDirectVideoUrl(item.trailerUrl) ? (
              <Html5VideoPlayer
                src={item.trailerUrl}
                poster={item.backdropUrl || item.posterUrl}
                title={`${item.title} Official Trailer`}
                autoPlay={false}
              />
            ) : normalizeYouTubeEmbedUrl(item.trailerUrl) ? (
              <iframe
                src={normalizeYouTubeEmbedUrl(item.trailerUrl)}
                title={`${item.title} Official Trailer`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 p-6 text-center space-y-1.5">
                <Video className="w-10 h-10 mb-1 text-zinc-500" />
                <p className="text-sm font-semibold text-zinc-200">
                  {hasPlayableFullStream ? 'Official Trailer Not Available' : 'Not Available'}
                </p>
                <p className="text-xs text-zinc-400 max-w-md">
                  {hasPlayableFullStream
                    ? 'No separate trailer is available, but you can watch the full stream above.'
                    : 'No official trailer or full stream is currently available for this title.'}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Series Episodes List */}
        {mediaType === 'series' && item.episodes?.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Tv className="w-5 h-5 text-stream-accent" />
              Featured Episodes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {item.episodes.map((ep, idx) => {
                const epPlayable = isDirectVideoUrl(ep.videoUrl);
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl bg-stream-card border flex items-start justify-between gap-4 transition ${
                      selectedEpisodeIdx === idx
                        ? 'border-stream-accent/70'
                        : 'border-stream-border'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-stream-accent">
                        Season {ep.seasonNumber} • Episode {ep.episodeNumber}
                      </p>
                      <h3 className="font-semibold text-zinc-900 dark:text-white mt-0.5">{ep.title}</h3>
                      {ep.description && (
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">{ep.description}</p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">{ep.durationMinutes}m</span>
                      {epPlayable && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEpisodeIdx(idx);
                            viewIncrementedRef.current = false;
                            lastSavedKeyRef.current = '';
                            setModalMode('watch');
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stream-accent hover:bg-stream-accentHover text-white text-xs font-semibold transition"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          Play
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Reviews Section */}
        <section className="space-y-6">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-stream-accent" />
            Community Reviews ({reviews.length})
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Write a Review */}
            <form
              onSubmit={handleSubmitReview}
              className="rounded-2xl bg-stream-card border border-stream-border p-5 space-y-4 self-start"
            >
              <h3 className="font-semibold text-zinc-900 dark:text-white">Write a Review</h3>
              {!user && (
                <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2.5">
                  Please <Link to="/login" className="underline font-semibold">log in</Link> to post a review.
                </p>
              )}
              {reviewError && (
                <p className="text-xs text-red-700 dark:text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg p-2.5">
                  {reviewError}
                </p>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Your Rating (1–10)
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
                >
                  {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 10 ★
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Headline (optional)
                </label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Sum up your thoughts..."
                  className="w-full px-3 py-2 rounded-lg bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-stream-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share what you liked or disliked..."
                  className="w-full px-3 py-2 rounded-lg bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-stream-accent"
                />
              </div>

              <button
                type="submit"
                disabled={reviewLoading || !user}
                className="w-full py-2.5 rounded-xl bg-stream-accent hover:bg-stream-accentHover disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
              >
                <Send className="w-4 h-4" />
                {reviewLoading ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>

            {/* Reviews List */}
            <div className="lg:col-span-2 space-y-4">
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stream-border bg-stream-surface/50 p-8 text-center text-sm text-zinc-600 dark:text-zinc-400">
                  No reviews yet. Be the first viewer to rate {item.title}!
                </div>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="rounded-2xl bg-stream-card border border-stream-border p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-900 dark:text-white">
                          {(rev.user?.name || 'U')[0].toUpperCase()}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                            {rev.user?.name || 'Streamify Viewer'}
                          </p>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{formatDate(rev.createdAt)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          {rev.rating}/10
                        </span>
                        {(user?._id === rev.user?._id || user?.role === 'admin') && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev._id)}
                            className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 transition"
                            title="Delete Review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {rev.title && <h4 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">{rev.title}</h4>}
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Recommendations */}
        {related.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">More Like This</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {related.slice(0, 5).map((rel) => (
                <MediaCard key={rel._id} item={rel} mediaType={mediaType} />
              ))}
            </div>
          </section>
        )}
      </div>

      <VideoModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSwitchMode={(nextMode) => setModalMode(nextMode)}
        title={item.title}
        posterUrl={item.backdropUrl || item.posterUrl}
        videoUrl={activeVideoUrl}
        trailerUrl={item.trailerUrl}
        mode={modalMode}
        isPublicDomain={Boolean(item.isPublicDomain)}
        sourceAttribution={item.sourceAttribution || ''}
        episodeLabel={mediaType === 'series' ? activeEpisodeLabel : ''}
        initialTimeSeconds={savedHistory?.currentTimeSeconds || 0}
        onPlaybackStart={handlePlaybackStart}
        onProgressSave={handleProgressSave}
      />
    </div>
  );
};

export default DetailsPage;
