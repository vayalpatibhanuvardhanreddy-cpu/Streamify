import { Link } from 'react-router-dom';
import { Film } from 'lucide-react';

const Footer = () => (
  <footer className="relative z-10 border-t border-stream-border bg-stream-surface/80 backdrop-blur-md mt-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
      <div>
        <Link to="/" className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-stream-accent flex items-center justify-center">
            <Film className="w-4 h-4 text-white" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
            STREAM<span className="text-stream-accent">IFY</span>
          </span>
        </Link>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 max-w-md">
          Full-Stack MERN Movie & Series Discovery Platform. Built as a college demonstration project — subscription checkout is demo-only.
        </p>
      </div>

      <div className="flex flex-wrap gap-6 text-sm text-zinc-600 dark:text-zinc-400">
        <Link to="/movies" className="hover:text-zinc-900 dark:hover:text-white transition">Movies</Link>
        <Link to="/series" className="hover:text-zinc-900 dark:hover:text-white transition">Series</Link>
        <Link to="/subscription" className="hover:text-zinc-900 dark:hover:text-white transition">Plans</Link>
        <Link to="/watchlist" className="hover:text-zinc-900 dark:hover:text-white transition">Watchlist</Link>
        <Link to="/profile" className="hover:text-zinc-900 dark:hover:text-white transition">Profiles</Link>
      </div>
    </div>
  </footer>
);

export default Footer;
