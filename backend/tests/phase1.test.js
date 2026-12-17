const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Movie = require('../models/Movie');
const Series = require('../models/Series');
const ViewingHistory = require('../models/ViewingHistory');
const historyController = require('../controllers/historyController');
const { buildMediaFilter } = require('../utils/mediaQuery');
const {
  VERIFIED_PUBLIC_DOMAIN_MOVIES,
  VERIFIED_OFFICIAL_TRAILERS,
} = require('../utils/seedVerifiedMedia');

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

test('Movie schema includes backward-compatible playback and public-domain fields', () => {
  const movie = new Movie({
    title: 'Test Film',
    description: 'Description',
    genres: ['Drama'],
    releaseYear: 1940,
    posterUrl: 'https://example.com/p.jpg',
    backdropUrl: 'https://example.com/b.jpg',
  });

  assert.equal(movie.videoUrl, '');
  assert.equal(movie.trailerUrl, '');
  assert.equal(movie.isPublicDomain, false);
  assert.equal(movie.sourceAttribution, '');
  assert.equal(movie.validateSync(), undefined);
});

test('Series schema includes backward-compatible episode videoUrl and public-domain fields', () => {
  const series = new Series({
    title: 'Test Series',
    description: 'Description',
    genres: ['Mystery'],
    releaseYear: 2024,
    posterUrl: 'https://example.com/p.jpg',
    backdropUrl: 'https://example.com/b.jpg',
    episodes: [{ seasonNumber: 1, episodeNumber: 1, title: 'Pilot' }],
  });

  assert.equal(series.isPublicDomain, false);
  assert.equal(series.sourceAttribution, '');
  assert.equal(series.episodes[0].videoUrl, '');
  assert.equal(series.validateSync(), undefined);
});

test('ViewingHistory schema supports currentTimeSeconds, durationSeconds, and progressPercent 0-100', () => {
  const userId = new mongoose.Types.ObjectId();
  const movieId = new mongoose.Types.ObjectId();

  const history = new ViewingHistory({
    user: userId,
    mediaType: 'movie',
    movie: movieId,
    progressPercent: 0,
    currentTimeSeconds: 0,
    durationSeconds: 3600,
  });

  assert.equal(history.validateSync(), undefined);
  assert.equal(history.currentTimeSeconds, 0);
  assert.equal(history.durationSeconds, 3600);
  assert.equal(history.progressPercent, 0);

  const invalid = new ViewingHistory({
    user: userId,
    mediaType: 'movie',
    movie: movieId,
    currentTimeSeconds: -5,
  });
  assert.ok(invalid.validateSync());
});

test('recordHistory stores exact timestamps and does NOT increment viewsCount on periodic progress updates', async (t) => {
  const userId = new mongoose.Types.ObjectId();
  const movieId = new mongoose.Types.ObjectId();

  let saveCount = 0;
  let lastUpdatePayload = null;

  const mockMovieDoc = {
    _id: movieId,
    viewsCount: 10,
    async save() {
      saveCount += 1;
    },
  };

  t.mock.method(Movie, 'findById', async () => mockMovieDoc);
  t.mock.method(ViewingHistory, 'findOneAndUpdate', (query, update) => {
    lastUpdatePayload = { query, update };
    const doc = {
      _id: new mongoose.Types.ObjectId(),
      ...query,
      ...update.$set,
    };
    return {
      populate() {
        return this;
      },
      then(resolve) {
        resolve(doc);
      },
    };
  });

  const req = {
    user: { _id: userId },
    body: {
      mediaType: 'movie',
      mediaId: movieId.toString(),
      currentTimeSeconds: 300,
      durationSeconds: 1200,
      incrementView: false,
    },
  };
  const res = createMockRes();

  await historyController.recordHistory(req, res, (err) => {
    throw err;
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(lastUpdatePayload.update.$set.currentTimeSeconds, 300);
  assert.equal(lastUpdatePayload.update.$set.durationSeconds, 1200);
  assert.equal(lastUpdatePayload.update.$set.progressPercent, 25);
  assert.equal(saveCount, 0);
  assert.equal(mockMovieDoc.viewsCount, 10);
});

test('recordHistory increments viewsCount once when incrementView is true', async (t) => {
  const userId = new mongoose.Types.ObjectId();
  const movieId = new mongoose.Types.ObjectId();

  let saveCount = 0;
  const mockMovieDoc = {
    _id: movieId,
    viewsCount: 10,
    async save() {
      saveCount += 1;
    },
  };

  t.mock.method(Movie, 'findById', async () => mockMovieDoc);
  t.mock.method(ViewingHistory, 'findOneAndUpdate', (query, update) => {
    const doc = { _id: new mongoose.Types.ObjectId(), ...query, ...update.$set };
    return {
      populate() {
        return this;
      },
      then(resolve) {
        resolve(doc);
      },
    };
  });

  const req = {
    user: { _id: userId },
    body: {
      mediaType: 'movie',
      mediaId: movieId.toString(),
      currentTimeSeconds: 10,
      durationSeconds: 1000,
      incrementView: true,
    },
  };
  const res = createMockRes();

  await historyController.recordHistory(req, res, (err) => {
    throw err;
  });

  assert.equal(res.statusCode, 200);
  assert.equal(saveCount, 1);
  assert.equal(mockMovieDoc.viewsCount, 11);
  assert.equal(res.body.data.progressPercent, 1);
});

test('getHistoryItem returns null when no entry exists and 400 on invalid mediaType', async (t) => {
  const userId = new mongoose.Types.ObjectId();
  const mediaId = new mongoose.Types.ObjectId();

  const badRes = createMockRes();
  await historyController.getHistoryItem(
    { user: { _id: userId }, params: { mediaType: 'podcast', mediaId: mediaId.toString() } },
    badRes,
    (err) => {
      throw err;
    }
  );
  assert.equal(badRes.statusCode, 400);

  t.mock.method(ViewingHistory, 'findOne', () => ({
    populate() {
      return this;
    },
    then(resolve) {
      resolve(null);
    },
  }));

  const okRes = createMockRes();
  await historyController.getHistoryItem(
    { user: { _id: userId }, params: { mediaType: 'movie', mediaId: mediaId.toString() } },
    okRes,
    (err) => {
      throw err;
    }
  );
  assert.equal(okRes.statusCode, 200);
  assert.equal(okRes.body.success, true);
  assert.equal(okRes.body.data, null);
});

test('getHistory filters in-progress items when inProgress=true', async (t) => {
  const userId = new mongoose.Types.ObjectId();
  let capturedQuery = null;

  t.mock.method(ViewingHistory, 'find', (query) => {
    capturedQuery = query;
    return {
      populate() {
        return this;
      },
      sort() {
        return this;
      },
      limit() {
        return Promise.resolve([]);
      },
    };
  });

  const res = createMockRes();
  await historyController.getHistory(
    { user: { _id: userId }, query: { inProgress: 'true' } },
    res,
    (err) => {
      throw err;
    }
  );

  assert.equal(res.statusCode, 200);
  assert.deepEqual(capturedQuery.progressPercent, { $gt: 0, $lt: 98 });
});

test('Verified public-domain and trailer lists uphold legal source rules', () => {
  assert.ok(VERIFIED_PUBLIC_DOMAIN_MOVIES.length >= 6);
  for (const movie of VERIFIED_PUBLIC_DOMAIN_MOVIES) {
    assert.equal(movie.isPublicDomain, true);
    assert.match(movie.videoUrl, /^https:\/\/archive\.org\/download\/.+\.mp4$/);
    assert.ok(movie.sourceAttribution.length > 0);
    // Pre-1965 under Indian Copyright Act 60-year rule OR explicit CC BY 3.0
    const isPre1965 = movie.releaseYear <= 1965;
    const isCCBy = /CC BY/i.test(movie.sourceAttribution);
    assert.ok(isPre1965 || isCCBy, `${movie.title} must satisfy Indian PD or CC-BY`);
  }

  for (const trailer of VERIFIED_OFFICIAL_TRAILERS) {
    assert.match(trailer.trailerUrl, /^https:\/\/www\.youtube\.com\/embed\//);
    assert.equal(trailer.videoUrl, undefined);
  }
});

test('recordHistory sets at least 1% progress for short non-zero playback and 0% at 0s', async (t) => {
  const userId = new mongoose.Types.ObjectId();
  const movieId = new mongoose.Types.ObjectId();
  const updates = [];

  t.mock.method(Movie, 'findById', async () => ({
    _id: movieId,
    viewsCount: 5,
    async save() {},
  }));
  t.mock.method(ViewingHistory, 'findOneAndUpdate', (query, update) => {
    updates.push(update);
    const doc = { _id: new mongoose.Types.ObjectId(), ...query, ...update.$set };
    return {
      populate() {
        return this;
      },
      then(resolve) {
        resolve(doc);
      },
    };
  });

  const resStart = createMockRes();
  await historyController.recordHistory(
    {
      user: { _id: userId },
      body: {
        mediaType: 'movie',
        mediaId: movieId.toString(),
        currentTimeSeconds: 0,
        durationSeconds: 5520,
        incrementView: true,
      },
    },
    resStart,
    (err) => {
      throw err;
    }
  );
  assert.equal(updates[0].$set.progressPercent, 0);

  const resShort = createMockRes();
  await historyController.recordHistory(
    {
      user: { _id: userId },
      body: {
        mediaType: 'movie',
        mediaId: movieId.toString(),
        currentTimeSeconds: 15,
        durationSeconds: 5520,
        incrementView: false,
      },
    },
    resShort,
    (err) => {
      throw err;
    }
  );
  assert.equal(updates[1].$set.progressPercent, 1);
});

test('recordHistory with incrementView=true and no timestamps does not overwrite existing progress', async (t) => {
  const userId = new mongoose.Types.ObjectId();
  const seriesId = new mongoose.Types.ObjectId();
  let capturedUpdate = null;

  t.mock.method(Series, 'findById', async () => ({
    _id: seriesId,
    viewsCount: 3,
    async save() {},
  }));
  t.mock.method(ViewingHistory, 'findOneAndUpdate', (query, update) => {
    capturedUpdate = update;
    const doc = { _id: new mongoose.Types.ObjectId(), ...query, ...update.$set };
    return {
      populate() {
        return this;
      },
      then(resolve) {
        resolve(doc);
      },
    };
  });

  const res = createMockRes();
  await historyController.recordHistory(
    {
      user: { _id: userId },
      body: {
        mediaType: 'series',
        mediaId: seriesId.toString(),
        incrementView: true,
      },
    },
    res,
    (err) => {
      throw err;
    }
  );

  assert.equal(res.statusCode, 200);
  assert.equal(capturedUpdate.$set.progressPercent, undefined);
  assert.equal(capturedUpdate.$set.lastEpisode, undefined);
  assert.equal(capturedUpdate.$setOnInsert.progressPercent, 0);
  assert.equal(capturedUpdate.$setOnInsert.lastEpisode, 'S1 • E1');
});

test('buildMediaFilter supports publicDomain=true and trims URLs on schemas', () => {
  assert.deepEqual(buildMediaFilter({ publicDomain: 'true' }), { isPublicDomain: true });

  const movie = new Movie({
    title: 'Trimmed Film',
    description: 'Desc',
    genres: ['Drama'],
    releaseYear: 1940,
    posterUrl: 'https://example.com/p.jpg',
    backdropUrl: 'https://example.com/b.jpg',
    videoUrl: '  https://archive.org/download/test/film.mp4  ',
    trailerUrl: '  https://www.youtube.com/embed/abc  ',
  });
  assert.equal(movie.videoUrl, 'https://archive.org/download/test/film.mp4');
  assert.equal(movie.trailerUrl, 'https://www.youtube.com/embed/abc');
});
