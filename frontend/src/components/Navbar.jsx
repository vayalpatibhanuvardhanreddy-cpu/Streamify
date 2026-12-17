import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Clock,
  Crown,
  Film,
  Home,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  Tv,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { notificationService } from '../services/streamifyService';
import { getAvatarGradient } from '../utils/formatters';

const Navbar = () => {
  const { user, activeProfile, logout, watchlist } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    if (user) {
      notificationService
        .getAll()
        .then((res) => {
          if (active) setNotifications(res.data || []);
        })
        .catch(() => {});
    } else {
      setNotifications([]);
    }
    return () => {
      active = false;
    };
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      // ignore
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setMobileOpen(false);
    const targetBase = location.pathname.startsWith('/series') ? '/series' : '/movies';
    navigate(`${targetBase}?search=${encodeURIComponent(trimmed)}`);
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 text-sm font-medium transition-colors px-2 py-1 rounded-md ${
      isActive
        ? 'text-zinc-900 dark:text-white bg-zinc-900/10 dark:bg-white/10'
        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-stream-bg/85 backdrop-blur-xl border-b border-stream-border transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand + Main Links */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="w-8 h-8 rounded-lg bg-stream-accent flex items-center justify-center shadow-lg shadow-red-900/30">
              <Film className="w-4 h-4 text-white" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              STREAM<span className="text-stream-accent">IFY</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-2">
            <NavLink to="/" end className={navLinkClass}>
              <Home className="w-4 h-4" />
              Home
            </NavLink>
            <NavLink to="/movies" className={navLinkClass}>
              <Film className="w-4 h-4" />
              Movies
            </NavLink>
            <NavLink to="/series" className={navLinkClass}>
              <Tv className="w-4 h-4" />
              Series
            </NavLink>
            {user && (
              <>
                <NavLink to="/watchlist" className={navLinkClass}>
                  <Bookmark className="w-4 h-4" />
                  Watchlist
                  {watchlist.length > 0 && (
                    <span className="ml-0.5 text-[10px] px-1.5 py-0.2 rounded-full bg-stream-accent text-white">
                      {watchlist.length}
                    </span>
                  )}
                </NavLink>
                <NavLink to="/history" className={navLinkClass}>
                  <Clock className="w-4 h-4" />
                  History
                </NavLink>
              </>
            )}
            <NavLink to="/subscription" className={navLinkClass}>
              <Crown className="w-4 h-4 text-amber-400" />
              Plans
            </NavLink>
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search movies..."
              className="w-48 lg:w-60 pl-9 pr-3 py-1.5 text-sm rounded-full bg-stream-card border border-stream-border text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-stream-accent transition"
            />
          </form>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-full bg-stream-card border border-stream-border text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-400 dark:hover:border-zinc-500 transition"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="relative p-2 rounded-full bg-stream-card border border-stream-border text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-stream-accent text-[10px] font-bold text-white flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl bg-stream-card border border-stream-border shadow-2xl p-3 z-50">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-stream-border">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Notifications
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 py-4 text-center">No notifications yet.</p>
                    ) : (
                      <div className="max-h-64 overflow-y-auto space-y-2">
                        {notifications.map((n) => (
                          <div
                            key={n._id}
                            onClick={() => !n.isRead && handleMarkRead(n._id)}
                            className={`p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                              n.isRead
                                ? 'bg-zinc-100 dark:bg-zinc-900/40 border-transparent text-zinc-500 dark:text-zinc-400'
                                : 'bg-zinc-100 dark:bg-zinc-800/70 border-stream-accent/30 text-zinc-900 dark:text-zinc-100'
                            }`}
                          >
                            <p className="font-semibold">{n.title}</p>
                            <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">{n.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Active Profile / Profile Page Link */}
              <Link
                to="/profile"
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-stream-card border border-stream-border hover:border-zinc-400 dark:hover:border-zinc-500 transition"
              >
                <span
                  className={`w-6 h-6 rounded-full bg-gradient-to-br ${getAvatarGradient(
                    activeProfile?.avatar
                  )} flex items-center justify-center text-[11px] font-bold text-white`}
                >
                  {(activeProfile?.name || user.name || 'U')[0].toUpperCase()}
                </span>
                <span className="hidden sm:inline text-xs font-medium text-zinc-800 dark:text-zinc-200 max-w-[90px] truncate">
                  {activeProfile?.name || user.name}
                </span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Sign out"
                className="hidden sm:inline-flex p-2 rounded-full bg-stream-card border border-stream-border text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:border-red-500/50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-1.5 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="px-4 py-1.5 rounded-lg text-sm font-semibold bg-stream-accent hover:bg-stream-accentHover text-white transition shadow-md shadow-red-900/30"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg bg-stream-card border border-stream-border text-zinc-700 dark:text-zinc-200"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-stream-border bg-stream-surface px-4 py-4 space-y-3">
          <form onSubmit={handleSearchSubmit} className="flex items-center relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search movies..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-stream-card border border-stream-border text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-stream-accent"
            />
          </form>

          <div className="grid grid-cols-2 gap-2">
            <Link to="/" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-stream-card text-sm flex items-center gap-2">
              <Home className="w-4 h-4" /> Home
            </Link>
            <Link to="/movies" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-stream-card text-sm flex items-center gap-2">
              <Film className="w-4 h-4" /> Movies
            </Link>
            <Link to="/series" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-stream-card text-sm flex items-center gap-2">
              <Tv className="w-4 h-4" /> Series
            </Link>
            <Link to="/subscription" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-stream-card text-sm flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400" /> Plans
            </Link>
            {user && (
              <>
                <Link to="/watchlist" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-stream-card text-sm flex items-center gap-2">
                  <Bookmark className="w-4 h-4" /> Watchlist
                </Link>
                <Link to="/history" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-stream-card text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4" /> History
                </Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-stream-card text-sm flex items-center gap-2">
                  <User className="w-4 h-4" /> Profile
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-stream-card text-sm flex items-center gap-2 text-emerald-400">
                    <ShieldCheck className="w-4 h-4" /> Admin
                  </Link>
                )}
              </>
            )}
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => {
                logout();
                setMobileOpen(false);
                navigate('/');
              }}
              className="w-full py-2 rounded-lg bg-red-600/20 border border-red-500/40 text-red-300 text-sm font-medium flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          ) : (
            <div className="flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 py-2 text-center rounded-lg bg-stream-card border border-stream-border text-sm font-medium"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 py-2 text-center rounded-lg bg-stream-accent text-white text-sm font-semibold"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
