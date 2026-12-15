const express = require('express');
const {
  getHistory,
  recordHistory,
  removeHistoryItem,
  clearHistory,
} = require('../controllers/historyController');
const { protect } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.use(protect);
router.route('/').get(getHistory).post(recordHistory).delete(clearHistory);
router.delete('/:id', validateObjectId('id'), removeHistoryItem);

module.exports = router;
