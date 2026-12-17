import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { watchlistService } from '../services/streamifyService';
import { getApiErrorMessage } from '../services/api';
import MediaCard from '../components/MediaCard';
import { EmptyState, ErrorBanner } from '../components/StateFeedback';

const WatchlistPage = () => {
  const { watchlist, refreshWatchlist } = useAuth();
  const [filterType, setFilterType] = useState('all');
  const [error, setError] = useState('');

  const filtered = watchlist.filter((entry) =>
    filterType === 'all' ? true : entry.mediaType === filterType
  );

  const handleRemove = async (id) => {
    setError('');
    try {
      await watchlistService.remove(id);
      await refreshWatchlist();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white flex items-center gap-2.5">
            <Bookmark className="w-7 h-7 text-stream-accent" />
            My Watchlist
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Movies and series you have saved to watch later.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['all', 'movie', 'series'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize border transition ${
                filterType === t
                  ? 'bg-stream-accent text-white border-stream-accent'
                  : 'bg-stream-card text-zinc-700 dark:text-zinc-300 border-stream-border hover:border-zinc-400 dark:hover:border-zinc-500'
              }`}
            >
              {t === 'all' ? 'All Saved' : t === 'movie' ? 'Movies' : 'Series'}
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Your watchlist is empty"
          description="Browse movies and series and tap the bookmark icon to build your personal queue."
          action={
            <Link
              to="/movies"
              className="px-5 py-2.5 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white text-sm font-semibold transition"
            >
              Explore Movies
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {filtered.map((entry) => {
            const media = entry.mediaType === 'series' ? entry.series : entry.movie;
            if (!media) return null;
            return (
              <div key={entry._id} className="space-y-2">
                <MediaCard item={media} mediaType={entry.mediaType} />
                <button
                  type="button"
                  onClick={() => handleRemove(entry._id)}
                  className="w-full py-1.5 rounded-lg bg-stream-card border border-stream-border hover:border-red-500/50 text-xs text-zinc-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-300 inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WatchlistPage;
