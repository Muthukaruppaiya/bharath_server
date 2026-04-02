const express = require('express');
const router = express.Router();
const { getSettings, updateSettings, getOnlineSettings, updateOnlineSettings } = require('../controllers/settingsController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', protect, getSettings);
router.put('/', protect, adminOnly, updateSettings);
router.get('/online', getOnlineSettings);
router.put('/online', protect, adminOnly, updateOnlineSettings);

module.exports = router;
