const express = require('express');
const { getNotifications, markAsRead } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.use(protect);
router.get('/', getNotifications);
router.put('/:id/read', validateObjectId('id'), markAsRead);

module.exports = router;
