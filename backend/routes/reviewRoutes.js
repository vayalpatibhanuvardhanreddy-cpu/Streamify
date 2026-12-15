const express = require('express');
const {
  getReviewsByMedia,
  createReview,
  deleteReview,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.get('/:movieId', validateObjectId('movieId'), getReviewsByMedia);
router.post('/', protect, createReview);
router.delete('/:id', protect, validateObjectId('id'), deleteReview);

module.exports = router;
