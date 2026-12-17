import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getMediaAvailability,
  hasValidTrailerUrl,
  isDirectVideoUrl,
  normalizeYouTubeEmbedUrl,
} from '../src/utils/mediaUrls.js';

test('getMediaAvailability returns "full" only when a valid MP4/WebM/Ogg videoUrl exists', () => {
  const movie = {
    title: 'His Girl Friday',
    videoUrl: 'https://archive.org/download/his_girl_friday/his_girl_friday.mp4',
    trailerUrl: '',
  };
  assert.deepEqual(getMediaAvailability(movie, 'movie'), {
    hasFullMovie: true,
    hasOfficialTrailer: false,
    status: 'full',
  });
});

test('getMediaAvailability returns "trailer" only when videoUrl is empty and valid trailerUrl exists', () => {
  const movie = {
    title: 'RRR',
    videoUrl: '',
    trailerUrl: 'https://www.youtube.com/embed/NgBoMJy386M',
  };
  assert.deepEqual(getMediaAvailability(movie, 'movie'), {
    hasFullMovie: false,
    hasOfficialTrailer: true,
    status: 'trailer',
  });
});

test('getMediaAvailability returns "unavailable" when neither videoUrl nor trailerUrl exists', () => {
  const emptyMovie = { title: 'Placeholder', videoUrl: '', trailerUrl: '' };
  assert.deepEqual(getMediaAvailability(emptyMovie, 'movie'), {
    hasFullMovie: false,
    hasOfficialTrailer: false,
    status: 'unavailable',
  });

  const invalidUrlsMovie = {
    title: 'Bad URLs',
    videoUrl: 'https://example.com/page.html',
    trailerUrl: 'not-a-url',
  };
  assert.deepEqual(getMediaAvailability(invalidUrlsMovie, 'movie'), {
    hasFullMovie: false,
    hasOfficialTrailer: false,
    status: 'unavailable',
  });
});

test('getMediaAvailability inspects series episodes for playable videoUrl', () => {
  const playableSeries = {
    trailerUrl: '',
    episodes: [{ seasonNumber: 1, episodeNumber: 1, videoUrl: 'https://archive.org/download/a/ep1.webm' }],
  };
  assert.equal(getMediaAvailability(playableSeries, 'series').status, 'full');

  const trailerOnlySeries = {
    trailerUrl: 'https://youtu.be/YoHD9XEInc0',
    episodes: [{ seasonNumber: 1, episodeNumber: 1, videoUrl: '' }],
  };
  assert.equal(getMediaAvailability(trailerOnlySeries, 'series').status, 'trailer');

  const unavailableSeries = { trailerUrl: '', episodes: [] };
  assert.equal(getMediaAvailability(unavailableSeries, 'series').status, 'unavailable');
});

test('URL validators distinguish YouTube trailer embeds from direct MP4/WebM streams', () => {
  assert.equal(isDirectVideoUrl('https://archive.org/download/Sintel/sintel-2048-stereo.mp4'), true);
  assert.equal(isDirectVideoUrl('https://www.youtube.com/embed/YoHD9XEInc0'), false);
  assert.equal(hasValidTrailerUrl('https://www.youtube.com/watch?v=YoHD9XEInc0'), true);
  assert.match(
    normalizeYouTubeEmbedUrl('https://youtu.be/NgBoMJy386M', { autoPlay: true }),
    /^https:\/\/www\.youtube\.com\/embed\/NgBoMJy386M\?.*autoplay=1/
  );
});
