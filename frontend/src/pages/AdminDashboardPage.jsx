import { useEffect, useState, useCallback } from 'react';
import {
  BarChart3,
  Crown,
  Edit3,
  Film,
  MessageSquare,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Tv,
  Users,
} from 'lucide-react';
import {
  adminService,
  movieService,
  seriesService,
} from '../services/streamifyService';
import { getApiErrorMessage } from '../services/api';
import { formatCurrencyINR, formatDate } from '../utils/formatters';
import { ErrorBanner, LoadingSpinner } from '../components/StateFeedback';

import { isDirectVideoUrl, getYouTubeVideoId, getMediaAvailability } from '../utils/mediaUrls';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'media', label: 'Movies & Series', icon: Film },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'subscriptions', label: 'Subscriptions', icon: Crown },
  { id: 'coupons', label: 'Coupons', icon: Tag },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
];

const OPEN_LICENSE_REGEX =
  /(cc[\s-]*by|cc0|creative\s+commons|open\s+license|public\s+domain\s+dedication|blender\s+foundation|nasa|wikimedia\s+commons|archive\.org.*public\s+domain)/i;

const INDIAN_PD_CUTOFF_YEAR = new Date().getFullYear() - 61;

const emptyMediaForm = {
  type: 'movie',
  title: '',
  description: '',
  genres: 'Sci-Fi, Action',
  releaseYear: 2025,
  rating: 8.5,
  durationMinutes: 120,
  seasonsCount: 1,
  episodesCount: 8,
  posterUrl: '',
  backdropUrl: '',
  trailerUrl: '',
  videoUrl: '',
  isPublicDomain: false,
  sourceAttribution: '',
  episodes: [],
  isFeatured: false,
  isTrending: true,
  isPopular: true,
};

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [dashboard, setDashboard] = useState(null);
  const [movies, setMovies] = useState([]);
  const [seriesList, setSeriesList] = useState([]);
  const [users, setUsers] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [mediaForm, setMediaForm] = useState(emptyMediaForm);
  const [modalError, setModalError] = useState('');

  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discountPercent: 25,
    maxDiscountAmount: 500,
  });

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, mediaRes, usersRes, subsRes, coupRes, revRes] = await Promise.all([
        adminService.getDashboard(),
        adminService.getMedia(),
        adminService.getUsers(),
        adminService.getSubscriptions(),
        adminService.getCoupons(),
        adminService.getReviews(),
      ]);

      setDashboard(dashRes.data);
      setMovies(mediaRes.movies || []);
      setSeriesList(mediaRes.series || []);
      setUsers(usersRes.data || []);
      setSubscriptions(subsRes.data || []);
      setCoupons(coupRes.data || []);
      setReviews(revRes.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load admin dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const showTempNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  };

  const openCreateMedia = (type) => {
    setEditingId(null);
    setModalError('');
    setMediaForm({ ...emptyMediaForm, type });
    setMediaModalOpen(true);
  };

  const openEditMedia = (item, type) => {
    setEditingId(item._id);
    setModalError('');
    setMediaForm({
      type,
      title: item.title,
      description: item.description,
      genres: (item.genres || []).join(', '),
      releaseYear: item.releaseYear,
      rating: item.rating,
      durationMinutes: item.durationMinutes || 120,
      seasonsCount: item.seasonsCount || 1,
      episodesCount: item.episodesCount || 8,
      posterUrl: item.posterUrl,
      backdropUrl: item.backdropUrl,
      trailerUrl: item.trailerUrl || '',
      videoUrl: item.videoUrl || '',
      isPublicDomain: Boolean(item.isPublicDomain),
      sourceAttribution: item.sourceAttribution || '',
      episodes: Array.isArray(item.episodes)
        ? item.episodes.map((ep) => ({
            seasonNumber: ep.seasonNumber || 1,
            episodeNumber: ep.episodeNumber || 1,
            title: ep.title || '',
            durationMinutes: ep.durationMinutes || 45,
            description: ep.description || '',
            videoUrl: ep.videoUrl || '',
          }))
        : [],
      isFeatured: Boolean(item.isFeatured),
      isTrending: Boolean(item.isTrending),
      isPopular: Boolean(item.isPopular),
    });
    setMediaModalOpen(true);
  };

  const validateMediaFormSources = () => {
    const trailer = mediaForm.trailerUrl.trim();
    if (trailer && !getYouTubeVideoId(trailer) && !isDirectVideoUrl(trailer)) {
      return 'Trailer URL must be a valid YouTube link or direct MP4/WebM/Ogg URL.';
    }

    const movieVideo = mediaForm.type === 'movie' ? mediaForm.videoUrl.trim() : '';
    if (movieVideo && !isDirectVideoUrl(movieVideo)) {
      return 'Full Movie Video URL must be a direct HTTP/HTTPS MP4, WebM, or Ogg stream URL.';
    }

    const episodeVideos =
      mediaForm.type === 'series'
        ? (mediaForm.episodes || []).map((ep) => (ep.videoUrl || '').trim()).filter(Boolean)
        : [];

    for (const epUrl of episodeVideos) {
      if (!isDirectVideoUrl(epUrl)) {
        return 'Each episode Video URL must be a direct HTTP/HTTPS MP4, WebM, or Ogg stream URL.';
      }
    }

    const hasFullStream = Boolean(movieVideo) || episodeVideos.length > 0;
    if (hasFullStream && !mediaForm.isPublicDomain) {
      return 'Full movie/episode Video URLs are only permitted when Verified Public Domain / Open License is enabled.';
    }

    if (mediaForm.isPublicDomain) {
      const attribution = mediaForm.sourceAttribution.trim();
      if (!attribution) {
        return 'Source Attribution is required when marking a title as Public Domain / Open License.';
      }
      const yr = Number(mediaForm.releaseYear);
      const isPreIndianCutoff = Number.isFinite(yr) && yr <= INDIAN_PD_CUTOFF_YEAR;
      if (!isPreIndianCutoff && !OPEN_LICENSE_REGEX.test(attribution)) {
        return `Titles released after ${INDIAN_PD_CUTOFF_YEAR} require verified open-license evidence (e.g., CC BY, CC0, Creative Commons) in Source Attribution.`;
      }
    }

    return '';
  };

  const handleSaveMedia = async (e) => {
    e.preventDefault();
    setError('');
    setModalError('');

    const validationMsg = validateMediaFormSources();
    if (validationMsg) {
      setModalError(validationMsg);
      return;
    }

    try {
      const payload = {
        title: mediaForm.title.trim(),
        description: mediaForm.description.trim(),
        genres: mediaForm.genres
          .split(',')
          .map((g) => g.trim())
          .filter(Boolean),
        releaseYear: Number(mediaForm.releaseYear),
        rating: Number(mediaForm.rating),
        posterUrl: mediaForm.posterUrl.trim(),
        backdropUrl: mediaForm.backdropUrl.trim(),
        trailerUrl: mediaForm.trailerUrl.trim(),
        isPublicDomain: Boolean(mediaForm.isPublicDomain),
        sourceAttribution: mediaForm.sourceAttribution.trim(),
        isFeatured: mediaForm.isFeatured,
        isTrending: mediaForm.isTrending,
        isPopular: mediaForm.isPopular,
      };

      if (mediaForm.type === 'movie') {
        payload.durationMinutes = Number(mediaForm.durationMinutes) || 120;
        payload.videoUrl = mediaForm.videoUrl.trim();
        if (editingId) {
          await movieService.update(editingId, payload);
        } else {
          await movieService.create(payload);
        }
      } else {
        payload.seasonsCount = Number(mediaForm.seasonsCount) || 1;
        payload.episodesCount = Number(mediaForm.episodesCount) || 8;
        payload.episodes = (mediaForm.episodes || []).map((ep, index) => ({
          seasonNumber: Number(ep.seasonNumber) || 1,
          episodeNumber: Number(ep.episodeNumber) || index + 1,
          title: (ep.title || `Episode ${index + 1}`).trim(),
          durationMinutes: Number(ep.durationMinutes) || 45,
          description: (ep.description || '').trim(),
          videoUrl: (ep.videoUrl || '').trim(),
        }));
        if (editingId) {
          await seriesService.update(editingId, payload);
        } else {
          await seriesService.create(payload);
        }
      }

      setMediaModalOpen(false);
      showTempNotice(`${mediaForm.type === 'movie' ? 'Movie' : 'Series'} saved successfully!`);
      await loadAllAdminData();
    } catch (err) {
      setModalError(getApiErrorMessage(err));
    }
  };

  const addEpisodeRow = () => {
    setMediaForm((prev) => ({
      ...prev,
      episodes: [
        ...(prev.episodes || []),
        {
          seasonNumber: 1,
          episodeNumber: (prev.episodes?.length || 0) + 1,
          title: '',
          durationMinutes: 45,
          description: '',
          videoUrl: '',
        },
      ],
    }));
  };

  const updateEpisodeRow = (idx, field, value) => {
    setMediaForm((prev) => ({
      ...prev,
      episodes: prev.episodes.map((ep, i) => (i === idx ? { ...ep, [field]: value } : ep)),
    }));
  };

  const removeEpisodeRow = (idx) => {
    setMediaForm((prev) => ({
      ...prev,
      episodes: prev.episodes.filter((_, i) => i !== idx),
    }));
  };

  const handleDeleteMedia = async (id, type) => {
    try {
      if (type === 'movie') {
        await movieService.remove(id);
      } else {
        await seriesService.remove(id);
      }
      showTempNotice('Title deleted.');
      await loadAllAdminData();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleToggleUserStatus = async (u) => {
    try {
      await adminService.updateUser(u._id, { isActive: !u.isActive });
      showTempNotice(`User ${u.name} updated.`);
      await loadAllAdminData();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleToggleUserRole = async (u) => {
    try {
      const nextRole = u.role === 'admin' ? 'user' : 'admin';
      await adminService.updateUser(u._id, { role: nextRole });
      showTempNotice(`${u.name} role changed to ${nextRole}.`);
      await loadAllAdminData();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await adminService.deleteUser(id);
      showTempNotice('User removed.');
      await loadAllAdminData();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await adminService.createCoupon(couponForm);
      setCouponForm({ code: '', description: '', discountPercent: 25, maxDiscountAmount: 500 });
      showTempNotice('Coupon created!');
      await loadAllAdminData();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleToggleCoupon = async (id) => {
    try {
      await adminService.toggleCoupon(id);
      await loadAllAdminData();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleDeleteCoupon = async (id) => {
    try {
      await adminService.deleteCoupon(id);
      showTempNotice('Coupon deleted.');
      await loadAllAdminData();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      await adminService.deleteReview(id);
      showTempNotice('Review removed.');
      await loadAllAdminData();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading admin dashboard..." />;

  const stats = dashboard?.stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-emerald-500 dark:text-emerald-400" />
            Admin Dashboard
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Manage catalog titles, legal video sources, users, demo subscriptions, coupons, reviews, and platform analytics.
          </p>
        </div>
        {notice && (
          <span className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {notice}
          </span>
        )}
      </div>

      {error && <ErrorBanner message={error} onRetry={loadAllAdminData} />}

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1 border-b border-stream-border">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition ${
                active
                  ? 'border-stream-accent text-zinc-900 dark:text-white bg-stream-card/70'
                  : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: stats.totalUsers || 0, icon: Users, color: 'text-sky-500 dark:text-sky-400' },
              { label: 'Movies & Series', value: (stats.totalMovies || 0) + (stats.totalSeries || 0), icon: Film, color: 'text-stream-accent' },
              { label: 'Active Demo Subs', value: stats.activeSubscriptions || 0, icon: Crown, color: 'text-amber-500 dark:text-amber-400' },
              { label: 'Demo Revenue', value: formatCurrencyINR(stats.demoRevenue || 0), icon: BarChart3, color: 'text-emerald-500 dark:text-emerald-400' },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div key={kpi.label} className="rounded-2xl bg-stream-card border border-stream-border p-5 shadow-sm dark:shadow-none">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">{kpi.label}</span>
                    <Icon className={`w-4 h-4 ${kpi.color}`} />
                  </div>
                  <p className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-2">{kpi.value}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Genre Distribution */}
            <div className="rounded-2xl bg-stream-card border border-stream-border p-5 space-y-4 shadow-sm dark:shadow-none">
              <h2 className="font-bold text-zinc-900 dark:text-white">Catalog by Genre (Movies)</h2>
              <div className="space-y-3">
                {(dashboard?.moviesByGenre || []).map((g) => {
                  const pct = Math.min(100, Math.round((g.count / Math.max(1, stats.totalMovies)) * 100));
                  return (
                    <div key={g._id} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-700 dark:text-zinc-300">{g._id}</span>
                        <span className="text-zinc-600 dark:text-zinc-400">{g.count} movies</span>
                      </div>
                      <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                        <div className="h-full bg-stream-accent" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Performing Movies */}
            <div className="rounded-2xl bg-stream-card border border-stream-border p-5 space-y-4 shadow-sm dark:shadow-none">
              <h2 className="font-bold text-zinc-900 dark:text-white">Top Viewed Movies</h2>
              <div className="space-y-2.5">
                {(dashboard?.topMovies || []).map((m) => (
                  <div
                    key={m._id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-stream-surface border border-stream-border"
                  >
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white">{m.title}</p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">{m.releaseYear} • Rating {m.rating}</p>
                    </div>
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      {(m.viewsCount || 0).toLocaleString()} views
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: MEDIA */}
      {activeTab === 'media' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => openCreateMedia('movie')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white text-xs font-semibold transition"
            >
              <Plus className="w-4 h-4" /> Add Movie
            </button>
            <button
              type="button"
              onClick={() => openCreateMedia('series')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white text-xs font-semibold transition"
            >
              <Plus className="w-4 h-4" /> Add Series
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-stream-card border border-stream-border p-5 space-y-3 shadow-sm dark:shadow-none">
              <h2 className="font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Film className="w-4 h-4 text-stream-accent" /> Movies ({movies.length})
              </h2>
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {movies.map((m) => {
                  const { status } = getMediaAvailability(m, 'movie');
                  return (
                    <div
                      key={m._id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-stream-surface border border-stream-border"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{m.title}</p>
                          {status === 'full' ? (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                              Full Movie
                            </span>
                          ) : status === 'trailer' ? (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-semibold">
                              Official Trailer
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 text-[10px] font-semibold">
                              Not Available
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400">
                          {m.releaseYear} • ★ {m.rating} • {(m.genres || []).join(', ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditMedia(m, 'movie')}
                          className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800"
                          title="Edit Movie"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMedia(m._id, 'movie')}
                          className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10"
                          title="Delete Movie"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-stream-card border border-stream-border p-5 space-y-3 shadow-sm dark:shadow-none">
              <h2 className="font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Tv className="w-4 h-4 text-stream-accent" /> Series ({seriesList.length})
              </h2>
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {seriesList.map((s) => {
                  const { status } = getMediaAvailability(s, 'series');
                  return (
                    <div
                      key={s._id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-stream-surface border border-stream-border"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{s.title}</p>
                          {status === 'full' ? (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                              Full Episodes
                            </span>
                          ) : status === 'trailer' ? (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-semibold">
                              Official Trailer
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 text-[10px] font-semibold">
                              Not Available
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400">
                          {s.releaseYear} • {s.seasonsCount}S / {s.episodesCount}E • ★ {s.rating}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditMedia(s, 'series')}
                          className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800"
                          title="Edit Series"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMedia(s._id, 'series')}
                          className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10"
                          title="Delete Series"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: USERS */}
      {activeTab === 'users' && (
        <div className="rounded-2xl bg-stream-card border border-stream-border overflow-x-auto shadow-sm dark:shadow-none">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stream-border text-xs uppercase text-zinc-600 dark:text-zinc-400 bg-stream-surface">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Tier</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stream-border">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-zinc-100/70 dark:hover:bg-zinc-900/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-zinc-900 dark:text-white">{u.name}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 uppercase text-xs font-semibold text-zinc-700 dark:text-zinc-300">{u.role}</td>
                  <td className="px-4 py-3 uppercase text-xs text-amber-600 dark:text-amber-400">{u.subscriptionTier}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        u.isActive ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-red-500/15 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleToggleUserRole(u)}
                      className="px-2.5 py-1 rounded bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs text-zinc-800 dark:text-zinc-200"
                    >
                      Toggle Role
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleUserStatus(u)}
                      className="px-2.5 py-1 rounded bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs text-zinc-800 dark:text-zinc-200"
                    >
                      {u.isActive ? 'Suspend' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteUser(u._id)}
                      className="p-1.5 rounded text-zinc-500 dark:text-zinc-400 hover:text-red-500 dark:hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB: SUBSCRIPTIONS */}
      {activeTab === 'subscriptions' && (
        <div className="rounded-2xl bg-stream-card border border-stream-border overflow-x-auto shadow-sm dark:shadow-none">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stream-border text-xs uppercase text-zinc-600 dark:text-zinc-400 bg-stream-surface">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Cycle</th>
                <th className="px-4 py-3">Demo Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stream-border">
              {subscriptions.map((sub) => (
                <tr key={sub._id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-zinc-900 dark:text-white">{sub.user?.name || 'Deleted User'}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">{sub.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-zinc-800 dark:text-zinc-200">{sub.planName}</td>
                  <td className="px-4 py-3 capitalize text-zinc-600 dark:text-zinc-400">{sub.billingCycle}</td>
                  <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-white">
                    {formatCurrencyINR(sub.finalAmount)}
                    {sub.couponCode && (
                      <span className="ml-1.5 text-[10px] text-emerald-600 dark:text-emerald-400">({sub.couponCode})</span>
                    )}
                  </td>
                  <td className="px-4 py-3 uppercase text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {sub.status}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400">{formatDate(sub.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB: COUPONS */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleCreateCoupon}
            className="rounded-2xl bg-stream-card border border-stream-border p-5 space-y-4 self-start shadow-sm dark:shadow-none"
          >
            <h2 className="font-bold text-zinc-900 dark:text-white">Create Coupon</h2>
            <input
              type="text"
              required
              placeholder="Code (e.g. FESTIVE40)"
              value={couponForm.code}
              onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white uppercase"
            />
            <input
              type="text"
              placeholder="Short description"
              value={couponForm.description}
              onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">Discount %</label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  required
                  value={couponForm.discountPercent}
                  onChange={(e) => setCouponForm({ ...couponForm, discountPercent: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">Max ₹ Off</label>
                <input
                  type="number"
                  min={50}
                  required
                  value={couponForm.maxDiscountAmount}
                  onChange={(e) => setCouponForm({ ...couponForm, maxDiscountAmount: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white text-sm font-semibold"
            >
              Add Coupon
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {coupons.map((c) => (
              <div
                key={c._id}
                className="rounded-xl bg-stream-card border border-stream-border p-4 flex items-center justify-between gap-4 shadow-sm dark:shadow-none"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-zinc-900 dark:text-white">{c.code}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold">
                      {c.discountPercent}% OFF
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        c.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                    {c.description || 'Demo promotional coupon'} • Used {c.usageCount} times
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleCoupon(c._id)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs text-zinc-800 dark:text-zinc-200"
                  >
                    {c.isActive ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCoupon(c._id)}
                    className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-red-500 dark:hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: REVIEWS */}
      {activeTab === 'reviews' && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r._id}
              className="rounded-xl bg-stream-card border border-stream-border p-4 flex items-start justify-between gap-4 shadow-sm dark:shadow-none"
            >
              <div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  <strong className="text-zinc-900 dark:text-white">{r.user?.name || 'User'}</strong> on{' '}
                  <strong className="text-stream-accent">
                    {r.movie?.title || r.series?.title || 'Media'}
                  </strong>{' '}
                  • ★ {r.rating}/10
                </p>
                {r.title && <p className="text-sm font-semibold text-zinc-900 dark:text-white mt-1">{r.title}</p>}
                <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-0.5">{r.comment}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteReview(r._id)}
                className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10"
                title="Remove Review"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Media Modal */}
      {mediaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSaveMedia}
            className="w-full max-w-2xl rounded-2xl bg-stream-card border border-stream-border p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
              {editingId ? 'Edit' : 'Add'} {mediaForm.type === 'movie' ? 'Movie' : 'Series'}
            </h3>

            {modalError && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/35 p-3 text-xs text-red-700 dark:text-red-300">
                {modalError}
              </div>
            )}

            <input
              type="text"
              required
              placeholder="Title"
              value={mediaForm.title}
              onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
            />

            <textarea
              rows={3}
              required
              placeholder="Description"
              value={mediaForm.description}
              onChange={(e) => setMediaForm({ ...mediaForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
            />

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">Release Year</label>
                <input
                  type="number"
                  required
                  value={mediaForm.releaseYear}
                  onChange={(e) => setMediaForm({ ...mediaForm, releaseYear: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">Rating (0–10)</label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={10}
                  required
                  value={mediaForm.rating}
                  onChange={(e) => setMediaForm({ ...mediaForm, rating: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
                />
              </div>
              {mediaForm.type === 'movie' ? (
                <div>
                  <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">Duration (min)</label>
                  <input
                    type="number"
                    value={mediaForm.durationMinutes}
                    onChange={(e) => setMediaForm({ ...mediaForm, durationMinutes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">Seasons</label>
                  <input
                    type="number"
                    value={mediaForm.seasonsCount}
                    onChange={(e) => setMediaForm({ ...mediaForm, seasonsCount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
                  />
                </div>
              )}
            </div>

            <input
              type="text"
              required
              placeholder="Genres (comma-separated, e.g. Sci-Fi, Thriller)"
              value={mediaForm.genres}
              onChange={(e) => setMediaForm({ ...mediaForm, genres: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
            />

            <input
              type="url"
              required
              placeholder="Poster Image URL"
              value={mediaForm.posterUrl}
              onChange={(e) => setMediaForm({ ...mediaForm, posterUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
            />

            <input
              type="url"
              required
              placeholder="Backdrop Image URL"
              value={mediaForm.backdropUrl}
              onChange={(e) => setMediaForm({ ...mediaForm, backdropUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white"
            />

            {/* Video Sources & Legal Licensing */}
            <div className="rounded-xl bg-stream-surface border border-stream-border p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                Video Sources & Legal Rights
              </p>

              <div>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                  Official Trailer URL (YouTube embed/watch or MP4/WebM)
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/embed/..."
                  value={mediaForm.trailerUrl}
                  onChange={(e) => setMediaForm({ ...mediaForm, trailerUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stream-card border border-stream-border text-sm text-zinc-900 dark:text-white"
                />
              </div>

              {mediaForm.type === 'movie' && (
                <div>
                  <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                    Full Movie Video URL (Direct MP4/WebM — Public Domain / CC Only)
                  </label>
                  <input
                    type="url"
                    placeholder="https://archive.org/download/.../film.mp4"
                    value={mediaForm.videoUrl}
                    onChange={(e) => setMediaForm({ ...mediaForm, videoUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stream-card border border-stream-border text-sm text-zinc-900 dark:text-white"
                  />
                </div>
              )}

              <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-800 dark:text-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mediaForm.isPublicDomain}
                  onChange={(e) =>
                    setMediaForm({ ...mediaForm, isPublicDomain: e.target.checked })
                  }
                  className="rounded accent-stream-accent"
                />
                Verified Public Domain / Open License (pre-{INDIAN_PD_CUTOFF_YEAR + 1} in India or CC BY / CC0)
              </label>

              <div>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                  Source Attribution / License Evidence
                </label>
                <input
                  type="text"
                  placeholder="e.g. Internet Archive — Public Domain or Blender Foundation — CC BY 3.0"
                  value={mediaForm.sourceAttribution}
                  onChange={(e) =>
                    setMediaForm({ ...mediaForm, sourceAttribution: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-stream-card border border-stream-border text-sm text-zinc-900 dark:text-white"
                />
              </div>

              {mediaForm.type === 'series' && (
                <div className="space-y-2 pt-2 border-t border-stream-border">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Episode Video Sources ({mediaForm.episodes?.length || 0})
                    </span>
                    <button
                      type="button"
                      onClick={addEpisodeRow}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-medium text-zinc-900 dark:text-white"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Episode
                    </button>
                  </div>

                  {(mediaForm.episodes || []).map((ep, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-stream-card border border-stream-border space-y-2"
                    >
                      <div className="grid grid-cols-4 gap-2">
                        <input
                          type="number"
                          min={1}
                          placeholder="Season"
                          value={ep.seasonNumber}
                          onChange={(e) => updateEpisodeRow(idx, 'seasonNumber', e.target.value)}
                          className="px-2 py-1.5 rounded-lg bg-stream-surface border border-stream-border text-xs text-zinc-900 dark:text-white"
                        />
                        <input
                          type="number"
                          min={1}
                          placeholder="Ep #"
                          value={ep.episodeNumber}
                          onChange={(e) => updateEpisodeRow(idx, 'episodeNumber', e.target.value)}
                          className="px-2 py-1.5 rounded-lg bg-stream-surface border border-stream-border text-xs text-zinc-900 dark:text-white"
                        />
                        <input
                          type="text"
                          placeholder="Episode Title"
                          value={ep.title}
                          onChange={(e) => updateEpisodeRow(idx, 'title', e.target.value)}
                          className="col-span-2 px-2 py-1.5 rounded-lg bg-stream-surface border border-stream-border text-xs text-zinc-900 dark:text-white"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="url"
                          placeholder="Episode MP4/WebM URL (Public Domain / CC Only)"
                          value={ep.videoUrl}
                          onChange={(e) => updateEpisodeRow(idx, 'videoUrl', e.target.value)}
                          className="flex-1 px-2 py-1.5 rounded-lg bg-stream-surface border border-stream-border text-xs text-zinc-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => removeEpisodeRow(idx)}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500"
                          title="Remove Episode"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-zinc-700 dark:text-zinc-300">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={mediaForm.isFeatured}
                  onChange={(e) => setMediaForm({ ...mediaForm, isFeatured: e.target.checked })}
                />
                Featured Hero
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={mediaForm.isTrending}
                  onChange={(e) => setMediaForm({ ...mediaForm, isTrending: e.target.checked })}
                />
                Trending
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={mediaForm.isPopular}
                  onChange={(e) => setMediaForm({ ...mediaForm, isPopular: e.target.checked })}
                />
                Popular
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMediaModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs text-zinc-800 dark:text-zinc-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white text-xs font-semibold"
              >
                Save {mediaForm.type === 'movie' ? 'Movie' : 'Series'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
