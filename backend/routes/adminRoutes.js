const express = require('express');
const {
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
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id', validateObjectId('id'), updateUser);
router.delete('/users/:id', validateObjectId('id'), deleteUser);

router.get('/movies', getAllMovies);
router.get('/subscriptions', getAllSubscriptions);

router.route('/coupons').get(getAllCoupons).post(createCoupon);
router
  .route('/coupons/:id')
  .put(validateObjectId('id'), toggleCoupon)
  .delete(validateObjectId('id'), deleteCoupon);

router.get('/reviews', getAllReviews);
router.delete('/reviews/:id', validateObjectId('id'), deleteReviewByAdmin);

module.exports = router;
