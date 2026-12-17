const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Movie description is required'],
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
    durationMinutes: {
      type: Number,
      default: 120,
      min: [1, 'Duration must be positive'],
    },
    rating: {
      type: Number,
      default: 8.0,
      min: [0, 'Rating cannot be less than 0'],
      max: [10, 'Rating cannot exceed 10'],
    },
    maturityRating: {
      type: String,
      default: 'PG-13',
    },
    language: {
      type: String,
      default: 'English',
    },
    director: {
      type: String,
      default: 'Streamify Studios',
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
    videoUrl: {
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

movieSchema.index(
  { title: 'text', description: 'text', genres: 'text' },
  { default_language: 'english', language_override: 'textSearchLanguage' }
);

module.exports = mongoose.model('Movie', movieSchema);
