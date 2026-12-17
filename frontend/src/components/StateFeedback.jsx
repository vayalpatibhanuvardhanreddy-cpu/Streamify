import { AlertCircle, Film, RefreshCw } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading Streamify...' }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-3">
    <div className="w-10 h-10 rounded-full border-2 border-zinc-300 dark:border-zinc-700 border-t-stream-accent animate-spin" />
    <p className="text-sm text-zinc-600 dark:text-zinc-400">{label}</p>
  </div>
);

export const CardGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
    {Array.from({ length: count }).map((_, index) => (
      <div
        key={index}
        className="rounded-xl overflow-hidden bg-stream-card border border-stream-border animate-pulse"
      >
        <div className="aspect-[2/3] bg-zinc-200 dark:bg-zinc-800/80" />
        <div className="p-3 space-y-2">
          <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-3/4" />
          <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

export const ErrorBanner = ({ message, onRetry }) => (
  <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
      <div>
        <h3 className="text-sm font-semibold text-red-700 dark:text-red-200">Unable to complete request</h3>
        <p className="text-sm text-red-600 dark:text-red-300/90 mt-0.5">{message}</p>
      </div>
    </div>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 dark:bg-red-600/80 dark:hover:bg-red-600 text-white text-sm font-medium transition self-start sm:self-auto"
      >
        <RefreshCw className="w-4 h-4" />
        Retry
      </button>
    )}
  </div>
);

export const EmptyState = ({
  icon: Icon = Film,
  title = 'Nothing here yet',
  description = 'Try adjusting your filters or explore the catalog.',
  action,
}) => (
  <div className="rounded-2xl border border-dashed border-stream-border bg-stream-surface/60 py-14 px-6 text-center flex flex-col items-center">
    <div className="w-12 h-12 rounded-full bg-zinc-200 dark:bg-zinc-800/80 flex items-center justify-center mb-4">
      <Icon className="w-6 h-6 text-zinc-500 dark:text-zinc-400" />
    </div>
    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-md">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
