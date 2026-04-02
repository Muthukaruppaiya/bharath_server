const express = require('express');
const router = express.Router();
const {
  createReview,
  getProductReviews,
  deleteReview,
} = require('../controllers/reviewController');
const { protectShop } = require('../middleware/shopAuthMiddleware');

// Public
router.get('/:productId', getProductReviews);

// Customer
router.post('/', protectShop, createReview);
router.delete('/:id', protectShop, deleteReview);

module.exports = router;
