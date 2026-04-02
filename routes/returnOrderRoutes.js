const express = require('express');
const router = express.Router();
const {
  createReturnRequest,
  getMyReturns,
  getAllReturns,
  getReturnById,
  updateReturnStatus,
} = require('../controllers/returnOrderController');
const { protect } = require('../middleware/authMiddleware');
const { protectShop } = require('../middleware/shopAuthMiddleware');

// Customer routes (Shop)
router.post('/', protectShop, createReturnRequest);
router.get('/my-returns', protectShop, getMyReturns);

// Admin routes (Client POS)
router.get('/', protect, getAllReturns);
router.get('/:id', protect, getReturnById);
router.put('/:id/status', protect, updateReturnStatus);

module.exports = router;
