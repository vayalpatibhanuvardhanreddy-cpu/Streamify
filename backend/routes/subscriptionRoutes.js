const express = require('express');
const {
  getPlans,
  getMySubscription,
  validateCoupon,
  createSubscription,
  verifyDemoPayment,
} = require('../controllers/subscriptionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/plans', getPlans);
router.get('/my', protect, getMySubscription);
router.post('/validate-coupon', protect, validateCoupon);
router.post('/', protect, createSubscription);
router.post('/verify-demo', protect, verifyDemoPayment);

module.exports = router;
