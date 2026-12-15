const User = require('../models/User');
const Movie = require('../models/Movie');
const Series = require('../models/Series');
const Subscription = require('../models/Subscription');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');

// @desc    Get admin overview dashboard analytics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalMovies,
      totalSeries,
      activeSubscriptions,
      totalReviews,
      totalCoupons,
      subscriptions,
      recentUsers,
      topMovies,
    ] = await Promise.all([
      User.countDocuments(),
      Movie.countDocuments(),
      Series.countDocuments(),
      Subscription.countDocuments({ status: 'active' }),
      Review.countDocuments(),
      Coupon.countDocuments({ isActive: true }),
      Subscription.find({ status: 'active' }),
      User.find().select('-password').sort({ createdAt: -1 }).limit(5),
      Movie.find().sort({ viewsCount: -1, rating: -1 }).limit(5),
    ]);

    const demoRevenue = subscriptions.reduce((sum, sub) => sum + (sub.finalAmount || 0), 0);

    const moviesByGenre = await Movie.aggregate([
      { $unwind: '$genres' },
      { $group: { _id: '$genres', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalMovies,
          totalSeries,
          activeSubscriptions,
          totalReviews,
          activeCoupons: totalCoupons,
          demoRevenue,
        },
        moviesByGenre,
        recentUsers,
        topMovies,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role or active status
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUser = async (req, res, next) => {
  try {
    const { role, isActive, subscriptionTier } = req.body;
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (role && ['user', 'admin'].includes(role)) user.role = role;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (subscriptionTier && ['free', 'basic', 'standard', 'premium'].includes(subscriptionTier)) {
      user.subscriptionTier = subscriptionTier;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account',
      });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all movies and series for admin management
// @route   GET /api/admin/movies
// @access  Private/Admin
const getAllMovies = async (req, res, next) => {
  try {
    const [movies, series] = await Promise.all([
      Movie.find().sort({ createdAt: -1 }),
      Series.find().sort({ createdAt: -1 }),
    ]);

    res.status(200).json({
      success: true,
      movies,
      series,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all subscriptions
// @route   GET /api/admin/subscriptions
// @access  Private/Admin
const getAllSubscriptions = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find()
      .populate('user', 'name email subscriptionTier')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: subscriptions.length,
      data: subscriptions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all coupons
// @route   GET /api/admin/coupons
// @access  Private/Admin
const getAllCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: coupons.length, data: coupons });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a coupon
// @route   POST /api/admin/coupons
// @access  Private/Admin
const createCoupon = async (req, res, next) => {
  try {
    const { code, description, discountPercent, maxDiscountAmount, applicableCycles } = req.body;

    if (!code || !discountPercent) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code and discountPercent are required',
      });
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase().trim(),
      description: description || '',
      discountPercent: Number(discountPercent),
      maxDiscountAmount: Number(maxDiscountAmount) || 1000,
      applicableCycles:
        Array.isArray(applicableCycles) && applicableCycles.length > 0
          ? applicableCycles
          : ['monthly', 'yearly'],
    });

    res.status(201).json({
      success: true,
      message: 'Coupon created successfully',
      data: coupon,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle coupon active state
// @route   PUT /api/admin/coupons/:id
// @access  Private/Admin
const toggleCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }

    coupon.isActive = !coupon.isActive;
    await coupon.save();

    res.status(200).json({
      success: true,
      message: `Coupon ${coupon.isActive ? 'activated' : 'deactivated'}`,
      data: coupon,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a coupon
// @route   DELETE /api/admin/coupons/:id
// @access  Private/Admin
const deleteCoupon = async (req, res, next) => {
  try {
    const deleted = await Coupon.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }
    res.status(200).json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for moderation
// @route   GET /api/admin/reviews
// @access  Private/Admin
const getAllReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('user', 'name email')
      .populate('movie', 'title')
      .populate('series', 'title')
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

// @desc    Delete any review
// @route   DELETE /api/admin/reviews/:id
// @access  Private/Admin
const deleteReviewByAdmin = async (req, res, next) => {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    res.status(200).json({ success: true, message: 'Review removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUser,
  deleteUser,
  getAllMovies,
  getAllSubscriptions,
  getAllCoupons,
  createCoupon,
  toggleCoupon,
  deleteCoupon,
  getAllReviews,
  deleteReviewByAdmin,
};
