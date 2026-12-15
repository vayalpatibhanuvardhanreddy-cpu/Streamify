const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Profile name is required'],
      trim: true,
      minlength: [1, 'Profile name is required'],
      maxlength: [30, 'Profile name cannot exceed 30 characters'],
    },
    avatar: {
      type: String,
      default: 'crimson',
    },
    isKids: {
      type: Boolean,
      default: false,
    },
    preferredGenres: {
      type: [String],
      default: [],
    },
    language: {
      type: String,
      default: 'English',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Profile', profileSchema);
