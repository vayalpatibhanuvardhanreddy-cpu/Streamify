import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Play, Star, Tv, Film } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMediaAvailability } from '../utils/mediaUrls';
import MediaImage from './MediaImage';

const MediaCard = ({
  item,
  mediaType = 'movie',
  progressPercent = null,
  remainingLabel = '',
  to = null,
}) => {
  const navigate = useNavigate();
  const { user, isInWatchlist, toggleWatchlist } = useAuth();
  const [busy, setBusy] = useState(false);

  if (!item) return null;

  const saved = isInWatchlist(item._id);
  const detailPath = to || `/details/${mediaType}/${item._id}`;
  const { status: availabilityStatus } = getMediaAvailability(item, mediaType);

  const availabilityBadge =
    availabilityStatus === 'full'
      ? {
          label: mediaType === 'series' ? 'Full Episodes' : 'Full Movie',
          classes: 'bg-emerald-600/90 text-white border-emerald-400/40',
        }
      : availabilityStatus === 'trailer'
        ? {
            label: 'Official Trailer',
            classes: 'bg-amber-500/90 text-zinc-950 border-amber-300/50',
          }
        : {
            label: 'Not Available',
            classes: 'bg-zinc-900/80 text-zinc-300 border-white/15',
          };

  const handleWatchlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    setBusy(true);
    try {
      await toggleWatchlist(mediaType, item._id);
    } catch {
      // Handled gracefully
    } finally {
      setBusy(false);
    }
  };

  return (
    <Link
      to={detailPath}
      className="group relative flex flex-col rounded-xl overflow-hidden bg-stream-card/95 backdrop-blur-sm border border-stream-border hover:border-zinc-400 dark:hover:border-zinc-500/80 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_-15px_rgba(229,9,20,0.28)] shadow-sm dark:shadow-none"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-zinc-200 dark:bg-zinc-900">
        <MediaImage
          src={item.posterUrl}
          alt={item.title}
          fallbackTitle={item.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm text-[11px] font-medium text-zinc-200 border border-white/10">
            {mediaType === 'series' ? <Tv className="w-3 h-3 text-stream-accent" /> : <Film className="w-3 h-3 text-stream-accent" />}
            {mediaType === 'series' ? 'Series' : 'Movie'}
          </span>

          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm text-[11px] font-semibold text-amber-400 border border-white/10">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {Number(item.rating || 0).toFixed(1)}
          </span>
        </div>

        {/* Hover center play button & quick watchlist */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="w-12 h-12 rounded-full bg-stream-accent/95 text-white flex items-center justify-center shadow-lg shadow-red-900/50 transform scale-90 group-hover:scale-100 transition-transform">
            <Play className="w-5 h-5 fill-white ml-0.5" />
          </span>
        </div>

        <button
          type="button"
          onClick={handleWatchlist}
          disabled={busy}
          title={saved ? 'Remove from Watchlist' : 'Add to Watchlist'}
          className={`absolute bottom-2.5 right-2.5 p-2 rounded-full backdrop-blur-md border transition-all ${
            saved
              ? 'bg-stream-accent text-white border-stream-accent'
              : 'bg-black/70 text-zinc-200 border-white/15 hover:bg-zinc-800'
          }`}
        >
          {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
        </button>

        <span
          className={`absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md backdrop-blur-sm text-[10px] font-semibold border ${availabilityBadge.classes}`}
        >
          {availabilityBadge.label}
        </span>

        {typeof progressPercent === 'number' && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-zinc-800/90">
            <div
              className="h-full bg-stream-accent transition-all"
              style={{ width: `${Math.min(100, Math.max(1, progressPercent))}%` }}
            />
          </div>
        )}
      </div>

      <div className="p-3.5 flex flex-col gap-1 flex-1 justify-between">
        <div>
          <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 line-clamp-1 group-hover:text-stream-accent dark:group-hover:text-white transition-colors">
            {item.title}
          </h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5 line-clamp-1">
            {typeof progressPercent === 'number' && remainingLabel
              ? `${progressPercent}% • ${remainingLabel}`
              : `${item.releaseYear} • ${(item.genres || []).slice(0, 2).join(', ')}`}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default MediaCard;
