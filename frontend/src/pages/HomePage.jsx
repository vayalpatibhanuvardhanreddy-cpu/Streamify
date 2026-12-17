import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Clock,
  Flame,
  Info,
  Play,
  Sparkles,
  Star,
  TrendingUp,
  Tv,
  Video,
} from 'lucide-react';
import { movieService, seriesService, historyService } from '../services/streamifyService';
import { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MediaCard from '../components/MediaCard';
import MediaImage from '../components/MediaImage';
import VideoModal from '../components/VideoModal';
import { CardGridSkeleton, ErrorBanner } from '../components/StateFeedback';
import { formatDuration, formatRemainingTime } from '../utils/formatters';
import { hasValidTrailerUrl } from '../utils/mediaUrls';

const QUICK_GENRES = ['Sci-Fi', 'Action', 'Drama', 'Thriller', 'Adventure', 'Animation', 'Comedy'];

const SectionRow = ({ title, icon: Icon, viewAllTo, children }) => (
  <section className="space-y-4">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <span className="w-1 h-5 rounded-full bg-stream-accent" />
        {Icon && <Icon className="w-5 h-5 text-stream-accent" />}
        <h2 className="text-lg sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">{title}</h2>
      </div>
      {viewAllTo && (
        <Link
          to={viewAllTo}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition group"
        >
          View All <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
    {children}
  </section>
);

const HomePage = () => {
  const { user, activeProfile, isInWatchlist, toggleWatchlist } = useAuth();

  const [movies, setMovies] = useState([]);
  const [series, setSeries] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailerOpen, setTrailerOpen] = useState(false);

  const fetchHomeData = async () => {
    setLoading(true);
    setError('');
    try {
      const [movieRes, seriesRes] = await Promise.all([
        movieService.getAll({ limit: 30 }),
        seriesService.getAll({ limit: 30 }),
      ]);
      setMovies(movieRes.data || []);
      setSeries(seriesRes.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load Streamify catalog.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHomeData();
  }, []);

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }
    historyService
      .getAll({ inProgress: true })
      .then((res) => setHistory(res.data || []))
      .catch(() => setHistory([]));
  }, [user]);

  const featuredMovie = useMemo(() => {
    return movies.find((m) => m.isFeatured) || movies[0] || null;
  }, [movies]);

  const trendingMovies = useMemo(
    () => movies.filter((m) => m.isTrending).slice(0, 5),
    [movies]
  );

  const popularMovies = useMemo(
    () => movies.filter((m) => m.isPopular).slice(0, 5),
    [movies]
  );

  const popularSeries = useMemo(
    () => series.filter((s) => s.isPopular || s.isTrending).slice(0, 5),
    [series]
  );

  const recommendedItems = useMemo(() => {
    const preferred = activeProfile?.preferredGenres || [];
    const combined = [
      ...movies.map((m) => ({ ...m, _mediaType: 'movie' })),
      ...series.map((s) => ({ ...s, _mediaType: 'series' })),
    ];

    const scored = combined.map((item) => {
      const genreMatches = (item.genres || []).filter((g) => preferred.includes(g)).length;
      return {
        ...item,
        _score: genreMatches * 3 + Number(item.rating || 0),
      };
    });

    return scored.sort((a, b) => b._score - a._score).slice(0, 5);
  }, [movies, series, activeProfile]);

  const heroSaved = featuredMovie ? isInWatchlist(featuredMovie._id) : false;

  const handleHeroWatchlist = async () => {
    if (!featuredMovie) return;
    try {
      await toggleWatchlist('movie', featuredMovie._id);
    } catch {
      // handled in UI if needed
    }
  };

  return (
    <div className="pb-12 animate-fade-in-up">
      {/* Hero Banner */}
      {loading && !featuredMovie ? (
        <section className="min-h-[460px] lg:min-h-[540px] bg-zinc-200 dark:bg-zinc-900/60 border-b border-stream-border animate-pulse" />
      ) : featuredMovie ? (
        <section className="relative min-h-[480px] sm:min-h-[540px] lg:min-h-[600px] flex items-end overflow-hidden border-b border-stream-border">
          <MediaImage
            src={featuredMovie.backdropUrl || featuredMovie.posterUrl}
            alt={featuredMovie.title}
            fallbackTitle={featuredMovie.title}
            className="absolute inset-0 w-full h-full object-cover scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-stream-bg via-stream-bg/90 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-stream-bg via-stream-bg/40 to-black/25 dark:to-black/50" />

          <div className="relative max-w-7xl mx-auto w-full px-4 sm:px-6 py-12 lg:py-16">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stream-accent/15 dark:bg-stream-accent/20 backdrop-blur-md border border-stream-accent/40 text-xs font-semibold text-red-700 dark:text-red-300">
                <Sparkles className="w-3.5 h-3.5 text-stream-accent" />
                Featured Premiere
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-zinc-900 dark:text-white tracking-tight leading-[1.1]">
                {featuredMovie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-500 dark:text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  {Number(featuredMovie.rating).toFixed(1)}
                </span>
                <span>•</span>
                <span>{featuredMovie.releaseYear}</span>
                <span>•</span>
                <span>{formatDuration(featuredMovie.durationMinutes)}</span>
                <span>•</span>
                <span className="px-2 py-0.5 rounded bg-zinc-900/10 dark:bg-white/10 text-xs font-medium border border-zinc-900/10 dark:border-white/10">
                  {featuredMovie.maturityRating || 'PG-13'}
                </span>
                <span className="hidden sm:inline text-zinc-600 dark:text-zinc-400">
                  {(featuredMovie.genres || []).join(' • ')}
                </span>
              </div>

              <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 line-clamp-3 leading-relaxed">
                {featuredMovie.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={`/details/movie/${featuredMovie._id}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white font-semibold text-sm transition-all shadow-lg shadow-red-900/30 hover:scale-[1.02]"
                >
                  <Play className="w-4 h-4 fill-white" />
                  Watch & Details
                </Link>

                {hasValidTrailerUrl(featuredMovie.trailerUrl) && (
                  <button
                    type="button"
                    onClick={() => setTrailerOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/85 hover:bg-white dark:bg-black/50 dark:hover:bg-black/70 backdrop-blur-md border border-zinc-300 dark:border-white/15 text-zinc-900 dark:text-white font-medium text-sm transition"
                  >
                    <Video className="w-4 h-4 text-stream-accent" />
                    Trailer
                  </button>
                )}

                {user ? (
                  <button
                    type="button"
                    onClick={handleHeroWatchlist}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/85 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-md border border-zinc-300 dark:border-white/15 text-zinc-900 dark:text-white font-medium text-sm transition"
                  >
                    {heroSaved ? (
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
                ) : (
                  <Link
                    to={`/details/movie/${featuredMovie._id}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/85 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-md border border-zinc-300 dark:border-white/15 text-zinc-900 dark:text-white font-medium text-sm transition"
                  >
                    <Info className="w-4 h-4" />
                    More Info
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Quick Genre Discovery Strip */}
      <div className="border-b border-stream-border bg-stream-surface/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 overflow-x-auto hide-scrollbar">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mr-1 shrink-0">
            Browse Genres:
          </span>
          {QUICK_GENRES.map((genre) => (
            <Link
              key={genre}
              to={`/movies?genre=${encodeURIComponent(genre)}`}
              className="px-3.5 py-1.5 rounded-full bg-stream-card border border-stream-border hover:border-stream-accent/70 hover:text-stream-accent dark:hover:text-white text-xs font-medium text-zinc-700 dark:text-zinc-300 whitespace-nowrap transition"
            >
              {genre}
            </Link>
          ))}
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 space-y-12">
        {error && <ErrorBanner message={error} onRetry={fetchHomeData} />}

        {/* Continue Watching (logged-in users with in-progress history) */}
        {user && history.length > 0 && (
          <SectionRow title="Continue Watching" icon={Clock} viewAllTo="/history">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {history.slice(0, 5).map((entry) => {
                const media = entry.mediaType === 'series' ? entry.series : entry.movie;
                if (!media) return null;
                const remaining = formatRemainingTime(
                  entry.currentTimeSeconds,
                  entry.durationSeconds
                );
                return (
                  <MediaCard
                    key={entry._id}
                    item={media}
                    mediaType={entry.mediaType}
                    progressPercent={entry.progressPercent}
                    remainingLabel={remaining}
                    to={`/details/${entry.mediaType}/${media._id}?autoplay=watch`}
                  />
                );
              })}
            </div>
          </SectionRow>
        )}

        {/* Trending Movies */}
        <SectionRow title="Trending Now" icon={Flame} viewAllTo="/movies">
          {loading ? (
            <CardGridSkeleton count={5} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {(trendingMovies.length > 0 ? trendingMovies : movies.slice(0, 5)).map((movie) => (
                <MediaCard key={movie._id} item={movie} mediaType="movie" />
              ))}
            </div>
          )}
        </SectionRow>

        {/* Popular Movies */}
        <SectionRow title="Popular Movies" icon={TrendingUp} viewAllTo="/movies?sort=rating">
          {loading ? (
            <CardGridSkeleton count={5} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {(popularMovies.length > 0 ? popularMovies : movies.slice(0, 5)).map((movie) => (
                <MediaCard key={movie._id} item={movie} mediaType="movie" />
              ))}
            </div>
          )}
        </SectionRow>

        {/* Popular Series */}
        <SectionRow title="Popular Series" icon={Tv} viewAllTo="/series">
          {loading ? (
            <CardGridSkeleton count={5} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {(popularSeries.length > 0 ? popularSeries : series.slice(0, 5)).map((item) => (
                <MediaCard key={item._id} item={item} mediaType="series" />
              ))}
            </div>
          )}
        </SectionRow>

        {/* Recommended Content */}
        <SectionRow
          title={
            activeProfile?.name
              ? `Recommended for ${activeProfile.name}`
              : 'Recommended For You'
          }
          icon={Sparkles}
        >
          {loading ? (
            <CardGridSkeleton count={5} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {recommendedItems.map((item) => (
                <MediaCard key={`${item._mediaType}-${item._id}`} item={item} mediaType={item._mediaType} />
              ))}
            </div>
          )}
        </SectionRow>
      </div>

      {featuredMovie && (
        <VideoModal
          isOpen={trailerOpen}
          onClose={() => setTrailerOpen(false)}
          title={featuredMovie.title}
          trailerUrl={featuredMovie.trailerUrl}
          mode="trailer"
        />
      )}
    </div>
  );
};

export default HomePage;
