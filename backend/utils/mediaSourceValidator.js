const CURRENT_INDIAN_PD_CUTOFF_YEAR = new Date().getFullYear() - 61;

const OPEN_LICENSE_ATTRIBUTION_REGEX =
  /(cc[\s-]*by|cc0|creative\s+commons|open\s+license|public\s+domain\s+dedication|blender\s+foundation|nasa|wikimedia\s+commons|archive\.org.*public\s+domain)/i;

const isValidHttpUrl = (value) => {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const isDirectVideoUrl = (url) => {
  if (!isValidHttpUrl(url)) return false;
  try {
    const parsed = new URL(url.trim());
    return /\.(mp4|webm|ogg)$/i.test(parsed.pathname);
  } catch {
    return false;
  }
};

const isSupportedTrailerUrl = (url) => {
  if (isDirectVideoUrl(url)) return true;
  if (!isValidHttpUrl(url)) return false;
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    return (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtube-nocookie.com' ||
      host === 'youtu.be'
    );
  } catch {
    return false;
  }
};

/**
 * Validates trailerUrl, full-movie/episode videoUrl, and public-domain / open-license
 * permissions (considering India's 60-year cinematograph film term under Section 26
 * of the Copyright Act, 1957).
 */
const validateMediaSourcePayload = (payload, existingDoc = null, { isSeries = false } = {}) => {
  const trailerUrl =
    payload.trailerUrl !== undefined ? String(payload.trailerUrl || '').trim() : existingDoc?.trailerUrl || '';
  const isPublicDomain =
    payload.isPublicDomain !== undefined
      ? Boolean(payload.isPublicDomain)
      : Boolean(existingDoc?.isPublicDomain);
  const sourceAttribution =
    payload.sourceAttribution !== undefined
      ? String(payload.sourceAttribution || '').trim()
      : existingDoc?.sourceAttribution || '';
  const releaseYear = Number(
    payload.releaseYear !== undefined ? payload.releaseYear : existingDoc?.releaseYear
  );

  if (trailerUrl && !isSupportedTrailerUrl(trailerUrl)) {
    return 'Trailer URL must be a valid YouTube link or direct MP4/WebM/Ogg video URL.';
  }

  const videoUrl =
    !isSeries && payload.videoUrl !== undefined
      ? String(payload.videoUrl || '').trim()
      : !isSeries
        ? existingDoc?.videoUrl || ''
        : '';

  if (!isSeries && videoUrl && !isDirectVideoUrl(videoUrl)) {
    return 'Full movie videoUrl must be a valid HTTP/HTTPS direct MP4, WebM, or Ogg URL.';
  }

  const episodeUrls =
    isSeries && Array.isArray(payload.episodes)
      ? payload.episodes.map((ep) => String(ep?.videoUrl || '').trim()).filter(Boolean)
      : [];

  for (const epUrl of episodeUrls) {
    if (!isDirectVideoUrl(epUrl)) {
      return 'Each episode videoUrl must be a valid HTTP/HTTPS direct MP4, WebM, or Ogg URL.';
    }
  }

  const hasAnyFullStream = Boolean(videoUrl) || episodeUrls.length > 0;

  if (hasAnyFullStream && !isPublicDomain) {
    return 'Full-length videoUrl can only be saved when Verified Public Domain / Open License is enabled.';
  }

  if (isPublicDomain) {
    if (!sourceAttribution) {
      return 'sourceAttribution is required to document verified public-domain or open-license evidence.';
    }

    const isPreIndianCutoff = Number.isFinite(releaseYear) && releaseYear <= CURRENT_INDIAN_PD_CUTOFF_YEAR;
    const hasOpenLicenseEvidence = OPEN_LICENSE_ATTRIBUTION_REGEX.test(sourceAttribution);

    if (!isPreIndianCutoff && !hasOpenLicenseEvidence) {
      return `Titles released after ${CURRENT_INDIAN_PD_CUTOFF_YEAR} cannot be marked public domain under Indian Copyright Act rules without verified open-license attribution (e.g., CC BY, CC0, Blender Foundation).`;
    }
  }

  return null;
};

module.exports = {
  isValidHttpUrl,
  isDirectVideoUrl,
  isSupportedTrailerUrl,
  validateMediaSourcePayload,
  CURRENT_INDIAN_PD_CUTOFF_YEAR,
};
