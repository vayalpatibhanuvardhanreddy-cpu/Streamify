import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import { getApiErrorMessage } from '../services/api';
import MediaCard from './MediaCard';
import { CardGridSkeleton, EmptyState, ErrorBanner } from './StateFeedback';

const CatalogBrowser = ({
  title,
  subtitle,
  mediaType,
  fetchFn,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [genre, setGenre] = useState(searchParams.get('genre') || 'all');
  const [year, setYear] = useState(searchParams.get('year') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  const debouncedSearch = useDebounce(search, 300);

  const [items, setItems] = useState([]);
  const [genres, setGenres] = useState([]);
  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramSearch = searchParams.get('search') || '';
    const paramGenre = searchParams.get('genre') || 'all';
    const paramSort = searchParams.get('sort') || 'newest';
    setSearch(paramSearch);
    setGenre(paramGenre);
    setSort(paramSort);
  }, [searchParams]);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchFn({
        search: debouncedSearch,
        genre,
        year,
        sort,
      });
      setItems(res.data || []);
      setGenres(res.filters?.genres || []);
      setYears(res.filters?.years || []);
    } catch (err) {
      setError(getApiErrorMessage(err, `Failed to load ${mediaType} catalog.`));
    } finally {
      setLoading(false);
    }
  }, [fetchFn, debouncedSearch, genre, year, sort, mediaType]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const resetFilters = () => {
    setSearch('');
    setGenre('all');
    setYear('all');
    setSort('newest');
    setSearchParams({});
  };

  const hasActiveFilters = search || genre !== 'all' || year !== 'all' || sort !== 'newest';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-7 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">{title}</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{subtitle}</p>
        </div>
        <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 bg-stream-card border border-stream-border px-3 py-1.5 rounded-full self-start">
          {items.length} {items.length === 1 ? 'title' : 'titles'} found
        </span>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="rounded-2xl bg-stream-surface border border-stream-border p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${mediaType === 'series' ? 'TV series' : 'movies'} by title or keyword...`}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stream-card border border-stream-border text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-stream-accent"
          />
        </div>

        <div className="relative">
          <Filter className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stream-card border border-stream-border text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-stream-accent"
          >
            <option value="all">All Genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-stream-card border border-stream-border text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-stream-accent"
          >
            <option value="all">All Release Years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <SlidersHorizontal className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stream-card border border-stream-border text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-stream-accent"
            >
              <option value="newest">Newest First</option>
              <option value="rating">Top Rated</option>
              <option value="title">Title (A–Z)</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              title="Reset Filters"
              className="px-3 rounded-xl bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 transition flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Quick Pills */}
      {genres.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setGenre('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition ${
              genre === 'all'
                ? 'bg-stream-accent text-white border-stream-accent'
                : 'bg-stream-card text-zinc-700 dark:text-zinc-300 border-stream-border hover:border-zinc-400 dark:hover:border-zinc-500'
            }`}
          >
            All
          </button>
          {genres.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenre(g)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition ${
                genre === g
                  ? 'bg-stream-accent text-white border-stream-accent'
                  : 'bg-stream-card text-zinc-700 dark:text-zinc-300 border-stream-border hover:border-zinc-400 dark:hover:border-zinc-500'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      )}

      {/* Results */}
      {error && <ErrorBanner message={error} onRetry={loadCatalog} />}

      {loading ? (
        <CardGridSkeleton count={10} />
      ) : items.length === 0 ? (
        <EmptyState
          title={`No ${mediaType === 'series' ? 'series' : 'movies'} match your filters`}
          description="Try clearing your search term or switching genre and release year filters."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-lg bg-stream-accent hover:bg-stream-accentHover text-white text-sm font-semibold transition"
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {items.map((item) => (
            <MediaCard key={item._id} item={item} mediaType={mediaType} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CatalogBrowser;
