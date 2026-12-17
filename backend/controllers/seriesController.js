const Series = require('../models/Series');
const { buildMediaFilter, buildMediaSort } = require('../utils/mediaQuery');
const { validateMediaSourcePayload } = require('../utils/mediaSourceValidator');

// @desc    Get all series with optional search, genre, year, sort
// @route   GET /api/series
// @access  Public
const getSeries = async (req, res, next) => {
  try {
    const filter = buildMediaFilter(req.query);
    const sort = buildMediaSort(req.query.sort);
    const limit = Math.min(Number(req.query.limit) || 50, 100);

    const seriesList = await Series.find(filter).sort(sort).limit(limit);
    const allSeries = await Series.find({}, 'genres releaseYear');

    const genres = [...new Set(allSeries.flatMap((s) => s.genres))].sort();
    const years = [...new Set(allSeries.map((s) => s.releaseYear))].sort((a, b) => b - a);

    res.status(200).json({
      success: true,
      count: seriesList.length,
      data: seriesList,
      filters: { genres, years },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single series by ID
// @route   GET /api/series/:id
// @access  Public
const getSeriesById = async (req, res, next) => {
  try {
    const series = await Series.findById(req.params.id);
    if (!series) {
      return res.status(404).json({
        success: false,
        message: 'Series not found',
      });
    }

    const related = await Series.find({
      _id: { $ne: series._id },
      genres: { $in: series.genres },
    })
      .sort({ rating: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      data: series,
      related,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a series
// @route   POST /api/series
// @access  Private/Admin
const createSeries = async (req, res, next) => {
  try {
    const validationError = validateMediaSourcePayload(req.body, null, { isSeries: true });
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const series = await Series.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Series created successfully',
      data: series,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a series
// @route   PUT /api/series/:id
// @access  Private/Admin
const updateSeries = async (req, res, next) => {
  try {
    const existing = await Series.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Series not found',
      });
    }

    const validationError = validateMediaSourcePayload(req.body, existing, { isSeries: true });
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const series = await Series.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Series updated successfully',
      data: series,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a series
// @route   DELETE /api/series/:id
// @access  Private/Admin
const deleteSeries = async (req, res, next) => {
  try {
    const series = await Series.findByIdAndDelete(req.params.id);
    if (!series) {
      return res.status(404).json({
        success: false,
        message: 'Series not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Series deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSeries,
  getSeriesById,
  createSeries,
  updateSeries,
  deleteSeries,
};
