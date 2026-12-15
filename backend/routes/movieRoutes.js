const express = require('express');
const {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
} = require('../controllers/movieController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.route('/').get(getMovies).post(protect, adminOnly, createMovie);
router
  .route('/:id')
  .get(validateObjectId('id'), getMovieById)
  .put(protect, adminOnly, validateObjectId('id'), updateMovie)
  .delete(protect, adminOnly, validateObjectId('id'), deleteMovie);

module.exports = router;
