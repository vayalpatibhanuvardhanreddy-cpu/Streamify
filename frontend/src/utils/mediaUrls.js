export const isValidHttpUrl = (value) => {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const isDirectVideoUrl = (url) => {
  if (!isValidHttpUrl(url)) return false;
  try {
    const parsed = new URL(url.trim());
    return /\.(mp4|webm|ogg)$/i.test(parsed.pathname);
  } catch {
    return false;
  }
};

export const getYouTubeVideoId = (url) => {
  if (!isValidHttpUrl(url)) return '';
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return /^[a-zA-Z0-9_-]{6,20}$/.test(seg) ? seg : '';
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        const seg = parsed.pathname.split('/')[2] || '';
        return /^[a-zA-Z0-9_-]{6,20}$/.test(seg) ? seg : '';
      }
      if (parsed.pathname === '/watch') {
        const v = parsed.searchParams.get('v') || '';
        return /^[a-zA-Z0-9_-]{6,20}$/.test(v) ? v : '';
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        const seg = parsed.pathname.split('/')[2] || '';
        return /^[a-zA-Z0-9_-]{6,20}$/.test(seg) ? seg : '';
      }
    }
    return '';
  } catch {
    return '';
  }
};

export const normalizeYouTubeEmbedUrl = (url, { autoPlay = false } = {}) => {
  const id = getYouTubeVideoId(url);
  if (!id) return '';
  const params = new URLSearchParams({ rel: '0', modestbranding: '1' });
  if (autoPlay) params.set('autoplay', '1');
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
};

export const hasValidTrailerUrl = (url) =>
  Boolean(isDirectVideoUrl(url) || getYouTubeVideoId(url));

export const getMediaAvailability = (item, mediaType = 'movie') => {
  if (!item) {
    return { hasFullMovie: false, hasOfficialTrailer: false, status: 'unavailable' };
  }

  const hasFullMovie =
    mediaType === 'series'
      ? Array.isArray(item.episodes) && item.episodes.some((ep) => isDirectVideoUrl(ep?.videoUrl))
      : isDirectVideoUrl(item.videoUrl);

  const hasOfficialTrailer = hasValidTrailerUrl(item.trailerUrl);
  const status = hasFullMovie ? 'full' : hasOfficialTrailer ? 'trailer' : 'unavailable';

  return { hasFullMovie, hasOfficialTrailer, status };
};
