const express = require('express');
const {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
} = require('../controllers/watchlistController');
const { protect } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.use(protect);
router.route('/').get(getWatchlist).post(addToWatchlist);
router.delete('/:id', validateObjectId('id'), removeFromWatchlist);

module.exports = router;
