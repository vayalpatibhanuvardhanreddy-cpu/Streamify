const express = require('express');
const {
  getProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
} = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.use(protect);
router.route('/').get(getProfiles).post(createProfile);
router
  .route('/:id')
  .put(validateObjectId('id'), updateProfile)
  .delete(validateObjectId('id'), deleteProfile);

module.exports = router;
