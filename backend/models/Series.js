const mongoose = require('mongoose');

const episodeSchema = new mongoose.Schema(
  {
    seasonNumber: {
      type: Number,
      default: 1,
    },
    episodeNumber: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    durationMinutes: {
      type: Number,
      default: 45,
    },
    description: {
      type: String,
      default: '',
    },
    videoUrl: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { _id: false }
);

const seriesSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Series title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Series description is required'],
      trim: true,
    },
    genres: {
      type: [String],
      required: [true, 'At least one genre is required'],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one genre is required',
      },
    },
    releaseYear: {
      type: Number,
      required: [true, 'Release year is required'],
      min: [1900, 'Release year must be valid'],
      max: [2035, 'Release year must be valid'],
    },
    releaseDate: {
      type: Date,
      default: Date.now,
    },
    seasonsCount: {
      type: Number,
      default: 1,
      min: [1, 'Seasons count must be at least 1'],
    },
    episodesCount: {
      type: Number,
      default: 8,
      min: [1, 'Episodes count must be at least 1'],
    },
    rating: {
      type: Number,
      default: 8.2,
      min: [0, 'Rating cannot be less than 0'],
      max: [10, 'Rating cannot exceed 10'],
    },
    maturityRating: {
      type: String,
      default: 'TV-14',
    },
    language: {
      type: String,
      default: 'English',
    },
    creator: {
      type: String,
      default: 'Streamify Originals',
    },
    cast: {
      type: [String],
      default: [],
    },
    posterUrl: {
      type: String,
      required: [true, 'Poster URL is required'],
    },
    backdropUrl: {
      type: String,
      required: [true, 'Backdrop URL is required'],
    },
    trailerUrl: {
      type: String,
      default: '',
      trim: true,
    },
    isPublicDomain: {
      type: Boolean,
      default: false,
    },
    sourceAttribution: {
      type: String,
      default: '',
      trim: true,
    },
    episodes: {
      type: [episodeSchema],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

seriesSchema.index(
  { title: 'text', description: 'text', genres: 'text' },
  { default_language: 'english', language_override: 'textSearchLanguage' }
);

module.exports = mongoose.model('Series', seriesSchema);
