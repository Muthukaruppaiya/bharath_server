const express = require('express');
const router = express.Router();
const { getPurchases, createPurchase } = require('../controllers/purchaseController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', protect, getPurchases);
router.post('/', protect, adminOnly, createPurchase);

module.exports = router;
