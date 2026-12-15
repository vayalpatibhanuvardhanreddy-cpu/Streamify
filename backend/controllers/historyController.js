const ViewingHistory = require('../models/ViewingHistory');
const Movie = require('../models/Movie');
const Series = require('../models/Series');

// @desc    Get viewing history for logged-in user
// @route   GET /api/history
// @access  Private
const getHistory = async (req, res, next) => {
  try {
    const items = await ViewingHistory.find({ user: req.user._id })
      .populate('movie')
      .populate('series')
      .sort({ watchedAt: -1 })
      .limit(40);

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

// @desc    Record or update viewing history item
// @route   POST /api/history
// @access  Private
const recordHistory = async (req, res, next) => {
  try {
    const { mediaType, mediaId, progressPercent, lastEpisode, profileId } = req.body;

    if (!['movie', 'series'].includes(mediaType) || !mediaId) {
      return res.status(400).json({
        success: false,
        message: 'Valid mediaType (movie or series) and mediaId are required',
      });
    }

    const mediaDoc =
      mediaType === 'movie'
        ? await Movie.findById(mediaId)
        : await Series.findById(mediaId);

    if (!mediaDoc) {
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

    const clampedProgress = Math.min(
      100,
      Math.max(5, Number(progressPercent) || 40)
    );

    const entry = await ViewingHistory.findOneAndUpdate(
      query,
      {
        $set: {
          profile: profileId || null,
          progressPercent: clampedProgress,
          lastEpisode: lastEpisode || (mediaType === 'series' ? 'S1 • E1' : ''),
          watchedAt: new Date(),
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    )
      .populate('movie')
      .populate('series');

    mediaDoc.viewsCount = (mediaDoc.viewsCount || 0) + 1;
    await mediaDoc.save();

    res.status(200).json({
      success: true,
      message: 'Viewing history updated',
      data: entry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove single history entry
// @route   DELETE /api/history/:id
// @access  Private
const removeHistoryItem = async (req, res, next) => {
  try {
    const deleted = await ViewingHistory.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'History item not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Removed from viewing history',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear all viewing history
// @route   DELETE /api/history
// @access  Private
const clearHistory = async (req, res, next) => {
  try {
    await ViewingHistory.deleteMany({ user: req.user._id });
    res.status(200).json({
      success: true,
      message: 'Viewing history cleared',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHistory,
  recordHistory,
  removeHistoryItem,
  clearHistory,
};
