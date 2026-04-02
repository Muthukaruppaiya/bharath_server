const express = require('express');
const router = express.Router();
const {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus,
    getMyOrders,
    getMyOrderById
} = require('../controllers/onlineOrderController');
const { protect } = require('../middleware/authMiddleware');
const { protectShop } = require('../middleware/shopAuthMiddleware');

// Customer routes
router.post('/', createOrder);
router.get('/my-orders', protectShop, getMyOrders);
router.get('/my-orders/:id', protectShop, getMyOrderById);

// Protected routes for POS admin
router.get('/', protect, getOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id/status', protect, updateOrderStatus);

module.exports = router;
