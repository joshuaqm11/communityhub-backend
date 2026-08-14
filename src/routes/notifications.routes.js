const express = require('express');
const { listNotifications, markNotificationRead } = require('../controllers/notifications.controller');
const protect = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', protect, listNotifications);
router.patch('/:id/read', protect, markNotificationRead);

module.exports = router;
