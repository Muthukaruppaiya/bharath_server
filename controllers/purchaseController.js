const Purchase = require('../models/Purchase');
const Product = require('../models/Product');

// @desc    Get all purchases
// @route   GET /api/purchases
const getPurchases = async (req, res) => {
  try {
    const purchases = await Purchase.find().populate('items.product').sort({ createdAt: -1 });
    res.json(purchases);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a purchase
// @route   POST /api/purchases
const createPurchase = async (req, res) => {
  const { supplierName, billNumber, items, subtotal, total } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'No items in purchase' });
  }

  try {
    // Process items and update stock
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) continue;

      // Update product stock and purchase rate
      product.stock += item.quantity;
      product.purchaseRate = item.purchaseRate; // Update latest purchase rate
      await product.save();
    }

    const purchase = await Purchase.create({
      supplierName,
      billNumber,
      items,
      subtotal,
      total,
      createdBy: req.user._id,
    });

    res.status(201).json(purchase);
  } catch (error) {
    res.status(500).json({ message: 'Server Error during purchase' });
  }
};

module.exports = { getPurchases, createPurchase };
