const Review = require('../models/Review');
const Movie = require('../models/Movie');
const Series = require('../models/Series');

// @desc    Get reviews for a movie or series (uses :movieId param as media ID)
// @route   GET /api/reviews/:movieId
// @access  Public
const getReviewsByMedia = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    const { mediaType } = req.query;

    const filter = {
      isApproved: true,
      $or: [{ movie: movieId }, { series: movieId }],
    };

    if (mediaType === 'movie') {
      delete filter.$or;
      filter.movie = movieId;
    } else if (mediaType === 'series') {
      delete filter.$or;
      filter.series = movieId;
    }

    const reviews = await Review.find(filter)
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a review for a movie or series
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { mediaId, movieId, mediaType = 'movie', rating, title, comment } = req.body;
    const targetId = mediaId || movieId;

    if (!targetId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Media ID, rating (1-10), and comment are required',
      });
    }

    const isSeries = mediaType === 'series';
    const mediaExists = isSeries
      ? await Series.findById(targetId)
      : await Movie.findById(targetId);

    if (!mediaExists) {
      return res.status(404).json({
        success: false,
        message: `${isSeries ? 'Series' : 'Movie'} not found`,
      });
    }

    const review = await Review.create({
      user: req.user._id,
      mediaType: isSeries ? 'series' : 'movie',
      movie: isSeries ? null : targetId,
      series: isSeries ? targetId : null,
      rating: Number(rating),
      title: title ? title.trim() : '',
      comment: comment.trim(),
    });

    const populated = await Review.findById(review._id).populate('user', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete own review (or admin)
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this review',
      });
    }

    await review.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Review deleted',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReviewsByMedia,
  createReview,
  deleteReview,
};
