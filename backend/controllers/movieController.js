const Movie = require('../models/Movie');
const { buildMediaFilter, buildMediaSort } = require('../utils/mediaQuery');
const { validateMediaSourcePayload } = require('../utils/mediaSourceValidator');

// @desc    Get all movies with optional search, genre, year, sort
// @route   GET /api/movies
// @access  Public
const getMovies = async (req, res, next) => {
  try {
    const filter = buildMediaFilter(req.query);
    const sort = buildMediaSort(req.query.sort);
    const limit = Math.min(Number(req.query.limit) || 50, 100);

    const movies = await Movie.find(filter).sort(sort).limit(limit);
    const allMovies = await Movie.find({}, 'genres releaseYear');

    const genres = [...new Set(allMovies.flatMap((m) => m.genres))].sort();
    const years = [...new Set(allMovies.map((m) => m.releaseYear))].sort((a, b) => b - a);

    res.status(200).json({
      success: true,
      count: movies.length,
      data: movies,
      filters: { genres, years },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single movie by ID
// @route   GET /api/movies/:id
// @access  Public
const getMovieById = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found',
      });
    }

    const related = await Movie.find({
      _id: { $ne: movie._id },
      genres: { $in: movie.genres },
    })
      .sort({ rating: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      data: movie,
      related,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a movie
// @route   POST /api/movies
// @access  Private/Admin
const createMovie = async (req, res, next) => {
  try {
    const validationError = validateMediaSourcePayload(req.body, null, { isSeries: false });
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const movie = await Movie.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Movie created successfully',
      data: movie,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a movie
// @route   PUT /api/movies/:id
// @access  Private/Admin
const updateMovie = async (req, res, next) => {
  try {
    const existing = await Movie.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found',
      });
    }

    const validationError = validateMediaSourcePayload(req.body, existing, { isSeries: false });
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Movie updated successfully',
      data: movie,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a movie
// @route   DELETE /api/movies/:id
// @access  Private/Admin
const deleteMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Movie deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
};
