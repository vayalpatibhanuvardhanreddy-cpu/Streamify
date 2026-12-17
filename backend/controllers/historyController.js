const ViewingHistory = require('../models/ViewingHistory');
const Movie = require('../models/Movie');
const Series = require('../models/Series');

// @desc    Get viewing history for logged-in user
// @route   GET /api/history
// @access  Private
const getHistory = async (req, res, next) => {
  try {
    const query = { user: req.user._id };
    if (req.query.inProgress === 'true') {
      query.progressPercent = { $gt: 0, $lt: 98 };
    }

    const items = await ViewingHistory.find(query)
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

// @desc    Get viewing history entry for a specific media item
// @route   GET /api/history/item/:mediaType/:mediaId
// @access  Private
const getHistoryItem = async (req, res, next) => {
  try {
    const { mediaType, mediaId } = req.params;

    if (!['movie', 'series'].includes(mediaType)) {
      return res.status(400).json({
        success: false,
        message: 'Valid mediaType (movie or series) is required',
      });
    }

    const entry = await ViewingHistory.findOne({
      user: req.user._id,
      mediaType,
      movie: mediaType === 'movie' ? mediaId : null,
      series: mediaType === 'series' ? mediaId : null,
    })
      .populate('movie')
      .populate('series');

    res.status(200).json({
      success: true,
      data: entry || null,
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
    const {
      mediaType,
      mediaId,
      progressPercent,
      currentTimeSeconds,
      durationSeconds,
      lastEpisode,
      profileId,
      incrementView,
    } = req.body;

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

    const isPresent = (val) => val !== undefined && val !== null && val !== '';

    const parsedDuration = Number(durationSeconds);
    const parsedCurrentTime = Number(currentTimeSeconds);
    const hasValidDuration =
      isPresent(durationSeconds) && Number.isFinite(parsedDuration) && parsedDuration > 0;
    const hasValidCurrentTime =
      isPresent(currentTimeSeconds) && Number.isFinite(parsedCurrentTime) && parsedCurrentTime >= 0;

    const safeDuration = hasValidDuration ? Math.round(parsedDuration) : 0;
    const safeCurrentTime = hasValidCurrentTime
      ? safeDuration > 0
        ? Math.min(safeDuration, Math.round(parsedCurrentTime))
        : Math.round(parsedCurrentTime)
      : 0;

    const parsedProgress = Number(progressPercent);
    const hasValidProgress = isPresent(progressPercent) && Number.isFinite(parsedProgress);

    let resolvedProgress;
    if (hasValidDuration && hasValidCurrentTime) {
      if (safeCurrentTime === 0) {
        resolvedProgress = 0;
      } else if (safeCurrentTime >= safeDuration) {
        resolvedProgress = 100;
      } else {
        resolvedProgress = Math.min(
          100,
          Math.max(1, Math.round((safeCurrentTime / safeDuration) * 100))
        );
      }
    } else if (hasValidProgress) {
      resolvedProgress = Math.min(100, Math.max(0, Math.round(parsedProgress)));
    } else if (hasValidCurrentTime && safeCurrentTime === 0) {
      resolvedProgress = 0;
    } else if (!hasValidCurrentTime && !hasValidDuration && incrementView !== true) {
      resolvedProgress = 40;
    }

    const updateFields = {
      watchedAt: new Date(),
    };
    const insertDefaults = {};

    if (profileId !== undefined) {
      updateFields.profile = profileId || null;
    } else {
      insertDefaults.profile = null;
    }

    if (resolvedProgress !== undefined) {
      updateFields.progressPercent = resolvedProgress;
    } else {
      insertDefaults.progressPercent = 0;
    }

    if (lastEpisode !== undefined && lastEpisode !== '') {
      updateFields.lastEpisode = lastEpisode;
    } else {
      insertDefaults.lastEpisode = mediaType === 'series' ? 'S1 • E1' : '';
    }

    if (hasValidCurrentTime) {
      updateFields.currentTimeSeconds = safeCurrentTime;
    }
    if (hasValidDuration) {
      updateFields.durationSeconds = safeDuration;
    }

    const updateOperation = { $set: updateFields };
    if (Object.keys(insertDefaults).length > 0) {
      updateOperation.$setOnInsert = insertDefaults;
    }

    const entry = await ViewingHistory.findOneAndUpdate(
      query,
      updateOperation,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    )
      .populate('movie')
      .populate('series');

    const hasTimestampPayload = hasValidCurrentTime || hasValidDuration;
    const shouldIncrementView =
      incrementView === true || (incrementView !== false && !hasTimestampPayload);

    if (shouldIncrementView) {
      mediaDoc.viewsCount = (mediaDoc.viewsCount || 0) + 1;
      await mediaDoc.save();
    }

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
  getHistoryItem,
  recordHistory,
  removeHistoryItem,
  clearHistory,
};
