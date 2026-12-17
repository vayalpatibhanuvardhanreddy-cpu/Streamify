const express = require('express');
const {
  getHistory,
  getHistoryItem,
  recordHistory,
  removeHistoryItem,
  clearHistory,
} = require('../controllers/historyController');
const { protect } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.use(protect);
router.route('/').get(getHistory).post(recordHistory).delete(clearHistory);
router.get('/item/:mediaType/:mediaId', validateObjectId('mediaId'), getHistoryItem);
router.delete('/:id', validateObjectId('id'), removeHistoryItem);

module.exports = router;
