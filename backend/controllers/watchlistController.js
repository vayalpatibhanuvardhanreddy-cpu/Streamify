const Watchlist = require('../models/Watchlist');
const Movie = require('../models/Movie');
const Series = require('../models/Series');

// @desc    Get user's watchlist
// @route   GET /api/watchlist
// @access  Private
const getWatchlist = async (req, res, next) => {
  try {
    const items = await Watchlist.find({ user: req.user._id })
      .populate('movie')
      .populate('series')
      .sort({ createdAt: -1 });

    const validItems = items.filter((item) => item.movie || item.series);

    res.status(200).json({
      success: true,
      count: validItems.length,
      data: validItems,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add movie or series to watchlist
// @route   POST /api/watchlist
// @access  Private
const addToWatchlist = async (req, res, next) => {
  try {
    const { mediaType, mediaId, profileId } = req.body;

    if (!['movie', 'series'].includes(mediaType) || !mediaId) {
      return res.status(400).json({
        success: false,
        message: 'Valid mediaType (movie or series) and mediaId are required',
      });
    }

    const exists =
      mediaType === 'movie'
        ? await Movie.findById(mediaId)
        : await Series.findById(mediaId);

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: `${mediaType === 'movie' ? 'Movie' : 'Series'} not found`,
      });
    }

    const query = {
      user: req.user._id,
      mediaType,
      movie: mediaType === 'movie' ? mediaId : null,
      series: mediaType === 'series' ? mediaId : null,
    };

    const existingEntry = await Watchlist.findOne(query);
    if (existingEntry) {
      return res.status(200).json({
        success: true,
        message: 'Already in your watchlist',
        data: existingEntry,
      });
    }

    const created = await Watchlist.create({
      ...query,
      profile: profileId || null,
    });

    const populated = await Watchlist.findById(created._id)
      .populate('movie')
      .populate('series');

    res.status(201).json({
      success: true,
      message: 'Added to your watchlist',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove from watchlist (by watchlist doc ID OR media ID)
// @route   DELETE /api/watchlist/:id
// @access  Private
const removeFromWatchlist = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deleted = await Watchlist.findOneAndDelete({
      user: req.user._id,
      $or: [{ _id: id }, { movie: id }, { series: id }],
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist item not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Removed from watchlist',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
};
