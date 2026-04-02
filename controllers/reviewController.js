const Review = require('../models/Review');
const Product = require('../models/Product');
const OnlineOrder = require('../models/OnlineOrder');

const updateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  const avg = stats[0]?.avg || 0;
  const count = stats[0]?.count || 0;
  await Product.findByIdAndUpdate(productId, { avgRating: Number(avg.toFixed(1)), totalReviews: count });
};

// @desc    Create a review
// @route   POST /api/reviews
// @access  Private (Shop Customer)
const createReview = async (req, res) => {
  try {
    const { productId, rating, title, comment } = req.body;

    if (!productId || !rating || !title || !comment) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if already reviewed
    const existing = await Review.findOne({ product: productId, customer: req.customer._id });
    if (existing) {
      return res.status(400).json({ message: 'You have already reviewed this product' });
    }

    // Check if customer has purchased this product (verified purchase)
    const hasPurchased = await OnlineOrder.findOne({
      customerPhone: req.customer.phone,
      status: 'Delivered',
      'items.product': productId,
    });

    const review = await Review.create({
      product: productId,
      customer: req.customer._id,
      customerName: req.customer.name,
      rating: Number(rating),
      title,
      comment,
      isVerifiedPurchase: !!hasPurchased,
    });

    await updateProductRating(productId);

    res.status(201).json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error creating review' });
  }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/:productId
// @access  Public
const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ product: productId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({ product: productId });

    // Get rating breakdown
    const stats = await Review.aggregate([
      { $match: { product: reviews[0]?.product || require('mongoose').Types.ObjectId.createFromHexString(productId) } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
          fiveStar: { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } },
          fourStar: { $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] } },
          threeStar: { $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] } },
          twoStar: { $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] } },
          oneStar: { $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] } },
        }
      }
    ]);

    const ratingStats = stats[0] || {
      avgRating: 0,
      totalReviews: 0,
      fiveStar: 0, fourStar: 0, threeStar: 0, twoStar: 0, oneStar: 0,
    };

    res.json({
      reviews,
      total,
      page,
      pages: Math.ceil(total / limit),
      stats: ratingStats,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error fetching reviews' });
  }
};

// @desc    Delete own review
// @route   DELETE /api/reviews/:id
// @access  Private (Shop Customer)
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    if (review.customer.toString() !== req.customer._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const productId = review.product;
    await review.deleteOne();
    await updateProductRating(productId);
    res.json({ message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  createReview,
  getProductReviews,
  deleteReview,
};
