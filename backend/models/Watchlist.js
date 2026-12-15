const mongoose = require('mongoose');

const watchlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    profile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      default: null,
    },
    mediaType: {
      type: String,
      enum: ['movie', 'series'],
      required: true,
    },
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      default: null,
    },
    series: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Series',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

watchlistSchema.index({ user: 1, mediaType: 1, movie: 1, series: 1 }, { unique: true });

module.exports = mongoose.model('Watchlist', watchlistSchema);
