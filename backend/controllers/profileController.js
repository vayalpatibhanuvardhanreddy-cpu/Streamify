const Profile = require('../models/Profile');

// @desc    Get all profiles for logged-in user
// @route   GET /api/profiles
// @access  Private
const getProfiles = async (req, res, next) => {
  try {
    const profiles = await Profile.find({ user: req.user._id }).sort({ createdAt: 1 });
    res.status(200).json({
      success: true,
      count: profiles.length,
      data: profiles,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new viewer profile
// @route   POST /api/profiles
// @access  Private
const createProfile = async (req, res, next) => {
  try {
    const existingCount = await Profile.countDocuments({ user: req.user._id });
    if (existingCount >= 5) {
      return res.status(400).json({
        success: false,
        message: 'Maximum limit of 5 profiles per account reached',
      });
    }

    const { name, avatar, isKids, preferredGenres, language } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Profile name is required',
      });
    }

    const profile = await Profile.create({
      user: req.user._id,
      name: name.trim(),
      avatar: avatar || 'crimson',
      isKids: Boolean(isKids),
      preferredGenres: Array.isArray(preferredGenres) ? preferredGenres : [],
      language: language || 'English',
    });

    res.status(201).json({
      success: true,
      message: 'Profile created',
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a viewer profile
// @route   PUT /api/profiles/:id
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, avatar, isKids, preferredGenres, language } = req.body;

    const profile = await Profile.findOne({ _id: req.params.id, user: req.user._id });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    if (name && name.trim()) profile.name = name.trim();
    if (avatar) profile.avatar = avatar;
    if (typeof isKids === 'boolean') profile.isKids = isKids;
    if (Array.isArray(preferredGenres)) profile.preferredGenres = preferredGenres;
    if (language) profile.language = language;

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated',
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a viewer profile
// @route   DELETE /api/profiles/:id
// @access  Private
const deleteProfile = async (req, res, next) => {
  try {
    const count = await Profile.countDocuments({ user: req.user._id });
    if (count <= 1) {
      return res.status(400).json({
        success: false,
        message: 'You must keep at least one viewer profile',
      });
    }

    const deleted = await Profile.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile deleted',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
};
