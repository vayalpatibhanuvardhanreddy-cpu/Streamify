export const formatDuration = (minutes) => {
  if (!minutes || Number.isNaN(Number(minutes))) return '2h 0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
};

export const formatPlaybackTime = (totalSeconds) => {
  const secs = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const seconds = secs % 60;

  const pad = (n) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
};

export const formatRemainingTime = (currentSeconds, durationSeconds) => {
  const current = Math.max(0, Number(currentSeconds) || 0);
  const duration = Math.max(0, Number(durationSeconds) || 0);
  if (duration <= 0) return '';
  const remaining = Math.max(0, Math.round(duration - current));
  if (remaining === 0) return 'Completed';
  const mins = Math.ceil(remaining / 60);
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return remMins > 0 ? `${hrs}h ${remMins}m left` : `${hrs}h left`;
  }
  return `${mins}m left`;
};

export const formatDate = (dateValue) => {
  if (!dateValue) return 'N/A';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatCurrencyINR = (amount) => {
  if (Number(amount) === 0) return 'Free';
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
};

export const PROFILE_AVATARS = [
  { id: 'crimson', label: 'Crimson', gradient: 'from-red-600 to-rose-800' },
  { id: 'emerald', label: 'Emerald', gradient: 'from-emerald-500 to-teal-700' },
  { id: 'amber', label: 'Amber', gradient: 'from-amber-500 to-orange-700' },
  { id: 'violet', label: 'Violet', gradient: 'from-violet-600 to-indigo-800' },
  { id: 'sky', label: 'Ocean', gradient: 'from-sky-500 to-blue-700' },
];

export const getAvatarGradient = (avatarId) => {
  const found = PROFILE_AVATARS.find((a) => a.id === avatarId);
  return found ? found.gradient : PROFILE_AVATARS[0].gradient;
};
