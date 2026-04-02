const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

// @desc    Get all sales
// @route   GET /api/sales
const getSales = async (req, res) => {
  try {
    const sales = await Sale.find()
      .populate('items.product')
      .populate('createdBy', 'name')
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 });

    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Make a sale
// @route   POST /api/sales
const createSale = async (req, res) => {
  const { customerId, items, subtotal, tax, adjustment, total, paymentMethod } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'No items in sale' });
  }

  try {
    // 1. Generate Voice Number (Invoice)
    const lastSale = await Sale.findOne().sort({ createdAt: -1 });
    let nextNum = 1;
    if (lastSale && lastSale.invoiceNumber) {
      nextNum = parseInt(lastSale.invoiceNumber.split('-')[1]) + 1;
    }
    const invoiceNumber = `INV-${nextNum.toString().padStart(6, '0')}`;

    // 2. Process Items and update stock
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.product}` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }

      // Update product stock
      product.stock -= item.quantity;
      await product.save();
    }

    // 3. Create Sale
    const sale = await Sale.create({
      invoiceNumber,
      customer: customerId || null,
      items,
      subtotal,
      tax,
      adjustment,
      total,
      paymentMethod,
      createdBy: req.user._id,
    });

    // 4. Update Customer Stats if provided
    if (customerId) {
      await Customer.findByIdAndUpdate(customerId, {
        $inc: { orderCount: 1, totalSpent: total }
      });
    }

    res.status(201).json(sale);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error during sale' });
  }
};

module.exports = { getSales, createSale };
