const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Movie = require('../models/Movie');
const Series = require('../models/Series');
const movieController = require('../controllers/movieController');
const seriesController = require('../controllers/seriesController');
const { validateMediaSourcePayload } = require('../utils/mediaSourceValidator');

const createMockRes = () => ({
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
});

test('validateMediaSourcePayload rejects full videoUrl when isPublicDomain is false', () => {
  const err = validateMediaSourcePayload({
    title: 'Commercial Film',
    releaseYear: 2022,
    videoUrl: 'https://archive.org/download/some/movie.mp4',
    isPublicDomain: false,
  });
  assert.ok(err);
  assert.match(err, /Verified Public Domain/i);
});

test('validateMediaSourcePayload rejects recent commercial film marked public domain without open-license evidence', () => {
  const err = validateMediaSourcePayload({
    title: 'Recent Commercial Film',
    releaseYear: 2022,
    isPublicDomain: true,
    sourceAttribution: 'Random website claim',
    videoUrl: 'https://archive.org/download/some/movie.mp4',
  });
  assert.ok(err);
  assert.match(err, /Indian Copyright Act/i);
});

test('validateMediaSourcePayload accepts pre-1965 public domain movie and CC BY open-license movie', () => {
  const pdErr = validateMediaSourcePayload({
    title: 'His Girl Friday',
    releaseYear: 1940,
    isPublicDomain: true,
    sourceAttribution: 'Internet Archive — Public Domain',
    videoUrl: 'https://archive.org/download/his_girl_friday/his_girl_friday.mp4',
    trailerUrl: '',
  });
  assert.equal(pdErr, null);

  const ccErr = validateMediaSourcePayload({
    title: 'Sintel',
    releaseYear: 2010,
    isPublicDomain: true,
    sourceAttribution: 'Blender Foundation — CC BY 3.0',
    videoUrl: 'https://archive.org/download/Sintel/sintel-2048-stereo.mp4',
  });
  assert.equal(ccErr, null);
});

test('validateMediaSourcePayload validates trailer URLs and commercial trailer-only entries', () => {
  const okTrailer = validateMediaSourcePayload({
    title: 'RRR',
    releaseYear: 2022,
    trailerUrl: 'https://www.youtube.com/embed/NgBoMJy386M',
    videoUrl: '',
    isPublicDomain: false,
  });
  assert.equal(okTrailer, null);

  const badTrailer = validateMediaSourcePayload({
    title: 'RRR',
    releaseYear: 2022,
    trailerUrl: 'https://evil.example.com/not-a-trailer',
  });
  assert.ok(badTrailer);
});

test('createMovie blocks invalid full-movie payload with HTTP 400 without touching DB', async (t) => {
  let createCalled = false;
  t.mock.method(Movie, 'create', async () => {
    createCalled = true;
    return {};
  });

  const req = {
    body: {
      title: 'Inception',
      description: 'Test',
      genres: ['Sci-Fi'],
      releaseYear: 2010,
      posterUrl: 'https://example.com/p.jpg',
      backdropUrl: 'https://example.com/b.jpg',
      videoUrl: 'https://archive.org/download/invalid/inception.mp4',
      isPublicDomain: false,
    },
  };
  const res = createMockRes();

  await movieController.createMovie(req, res, (err) => {
    throw err;
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.equal(createCalled, false);
});

test('updateSeries validates episode videoUrls against public-domain/open-license rules', async (t) => {
  const seriesId = new mongoose.Types.ObjectId();
  t.mock.method(Series, 'findById', async () => ({
    _id: seriesId,
    title: 'Commercial Series',
    releaseYear: 2023,
    isPublicDomain: false,
    sourceAttribution: '',
  }));

  const req = {
    params: { id: seriesId.toString() },
    body: {
      episodes: [
        {
          seasonNumber: 1,
          episodeNumber: 1,
          title: 'Episode 1',
          videoUrl: 'https://example.com/ep1.mp4',
        },
      ],
    },
  };
  const res = createMockRes();

  await seriesController.updateSeries(req, res, (err) => {
    throw err;
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});
