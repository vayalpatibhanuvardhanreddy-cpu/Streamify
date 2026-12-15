const express = require('express');
const {
  getSeries,
  getSeriesById,
  createSeries,
  updateSeries,
  deleteSeries,
} = require('../controllers/seriesController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.route('/').get(getSeries).post(protect, adminOnly, createSeries);
router
  .route('/:id')
  .get(validateObjectId('id'), getSeriesById)
  .put(protect, adminOnly, validateObjectId('id'), updateSeries)
  .delete(protect, adminOnly, validateObjectId('id'), deleteSeries);

module.exports = router;
