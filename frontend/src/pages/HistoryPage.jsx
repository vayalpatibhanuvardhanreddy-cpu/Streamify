import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Play, Trash2 } from 'lucide-react';
import { historyService } from '../services/streamifyService';
import { getApiErrorMessage } from '../services/api';
import MediaImage from '../components/MediaImage';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../components/StateFeedback';
import { formatDate, formatPlaybackTime, formatRemainingTime } from '../utils/formatters';

const HistoryPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await historyService.getAll();
      setItems(res.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load viewing history.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleRemoveItem = async (id) => {
    try {
      await historyService.removeItem(id);
      setItems((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleClearAll = async () => {
    try {
      await historyService.clearAll();
      setItems([]);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading viewing history..." />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white flex items-center gap-2.5">
            <Clock className="w-7 h-7 text-stream-accent" />
            Viewing History
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Resume recently watched movies and series right where you left off.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-700 dark:text-red-300 text-xs font-semibold transition self-start"
          >
            <Trash2 className="w-4 h-4" />
            Clear All History
          </button>
        )}
      </div>

      {error && <ErrorBanner message={error} onRetry={loadHistory} />}

      {items.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No viewing history yet"
          description="Click Watch Full Movie on any playable title to start tracking your watch progress."
          action={
            <Link
              to="/movies"
              className="px-5 py-2.5 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white text-sm font-semibold transition"
            >
              Browse Catalog
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {items.map((entry) => {
            const media = entry.mediaType === 'series' ? entry.series : entry.movie;
            if (!media) return null;

            return (
              <div
                key={entry._id}
                className="rounded-2xl bg-stream-card border border-stream-border p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm dark:shadow-none"
              >
                <div className="flex items-center gap-4">
                  <Link
                    to={`/details/${entry.mediaType}/${media._id}`}
                    className="w-24 sm:w-28 aspect-video rounded-xl overflow-hidden bg-zinc-200 dark:bg-zinc-900 shrink-0 border border-stream-border"
                  >
                    <MediaImage
                      src={media.backdropUrl || media.posterUrl}
                      alt={media.title}
                      fallbackTitle={media.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-zinc-200 dark:bg-white/10 text-[10px] font-semibold uppercase text-zinc-700 dark:text-zinc-300">
                        {entry.mediaType}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        Watched {formatDate(entry.watchedAt)}
                      </span>
                    </div>

                    <Link
                      to={`/details/${entry.mediaType}/${media._id}`}
                      className="font-bold text-zinc-900 dark:text-white hover:text-stream-accent transition block"
                    >
                      {media.title}
                    </Link>

                    {entry.lastEpisode && (
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">{entry.lastEpisode}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="w-48 sm:w-64 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-stream-accent"
                          style={{ width: `${entry.progressPercent}%` }}
                        />
                      </div>
                      <span className="text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
                        {entry.progressPercent}%
                        {entry.durationSeconds > 0
                          ? ` • ${formatPlaybackTime(entry.currentTimeSeconds)} / ${formatPlaybackTime(
                              entry.durationSeconds
                            )} (${formatRemainingTime(
                              entry.currentTimeSeconds,
                              entry.durationSeconds
                            )})`
                          : ''}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <Link
                    to={`/details/${entry.mediaType}/${media._id}?autoplay=watch`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white text-xs font-semibold transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    {entry.progressPercent >= 98 ? 'Watch Again' : 'Resume'}
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(entry._id)}
                    className="p-2 rounded-xl bg-stream-surface border border-stream-border text-zinc-500 dark:text-zinc-400 hover:text-red-500 dark:hover:text-red-400 transition"
                    title="Remove from history"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
