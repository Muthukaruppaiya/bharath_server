const ReturnOrder = require('../models/ReturnOrder');
const OnlineOrder = require('../models/OnlineOrder');
const Product = require('../models/Product');

// Generate unique return code
const generateReturnCode = async () => {
  const date = new Date();
  const dateStr = date.toISOString().slice(2, 10).replace(/-/g, '');
  const count = await ReturnOrder.countDocuments();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `RET-${dateStr}-${(count + 1).toString().padStart(3, '0')}${random}`;
};

// @desc    Create a return request (Customer)
// @route   POST /api/return-orders
// @access  Private (Shop Customer)
const createReturnRequest = async (req, res) => {
  try {
    const { orderId, items, returnReason } = req.body;

    if (!orderId || !items || items.length === 0 || !returnReason) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Verify the order exists and belongs to this customer
    const order = await OnlineOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.customerPhone !== req.customer.phone) {
      return res.status(403).json({ message: 'Not authorized to return this order' });
    }

    if (order.status !== 'Delivered') {
      return res.status(400).json({ message: 'Only delivered orders can be returned' });
    }

    // Check if return already exists for this order
    const existingReturn = await ReturnOrder.findOne({ orderId, status: { $nin: ['Rejected', 'Refunded'] } });
    if (existingReturn) {
      return res.status(400).json({ message: 'A return request already exists for this order' });
    }

    // Validate return items
    const returnItems = [];
    let totalRefundAmount = 0;

    for (const item of items) {
      const orderItem = order.items.find(oi => oi.product.toString() === item.productId);
      if (!orderItem) {
        return res.status(400).json({ message: `Item ${item.productId} not found in order` });
      }
      if (item.quantity > orderItem.quantity) {
        return res.status(400).json({ message: `Cannot return more than ordered quantity for ${orderItem.name}` });
      }

      const itemTotal = orderItem.price * item.quantity;
      returnItems.push({
        product: orderItem.product,
        name: orderItem.name,
        sku: orderItem.sku,
        quantity: item.quantity,
        price: orderItem.price,
        total: itemTotal,
        size: orderItem.size,
        reason: item.reason || returnReason,
      });
      totalRefundAmount += itemTotal;
    }

    const returnCode = await generateReturnCode();

    const returnOrder = await ReturnOrder.create({
      returnCode,
      orderId: order._id,
      orderCode: order.orderCode,
      customerId: req.customer._id,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      items: returnItems,
      totalRefundAmount,
      returnReason,
    });

    res.status(201).json(returnOrder);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error creating return request' });
  }
};

// @desc    Get customer's return orders
// @route   GET /api/return-orders/my-returns
// @access  Private (Shop Customer)
const getMyReturns = async (req, res) => {
  try {
    const returns = await ReturnOrder.find({ customerPhone: req.customer.phone })
      .sort({ createdAt: -1 });
    res.json(returns);
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching returns' });
  }
};

// @desc    Get all return orders (Admin)
// @route   GET /api/return-orders
// @access  Private (Admin)
const getAllReturns = async (req, res) => {
  try {
    const returns = await ReturnOrder.find()
      .populate('customerId', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(returns);
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching returns' });
  }
};

// @desc    Get return order by ID
// @route   GET /api/return-orders/:id
// @access  Private (Admin)
const getReturnById = async (req, res) => {
  try {
    const returnOrder = await ReturnOrder.findById(req.params.id)
      .populate('customerId', 'name email phone');
    if (!returnOrder) {
      return res.status(404).json({ message: 'Return order not found' });
    }
    res.json(returnOrder);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update return order status (Admin)
// @route   PUT /api/return-orders/:id/status
// @access  Private (Admin)
const updateReturnStatus = async (req, res) => {
  try {
    const { status, refundMethod, adminNotes } = req.body;

    const returnOrder = await ReturnOrder.findById(req.params.id);
    if (!returnOrder) {
      return res.status(404).json({ message: 'Return order not found' });
    }

    // If refunding, restore product stock
    if (status === 'Refunded' && returnOrder.status !== 'Refunded') {
      for (const item of returnOrder.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity }
        });
      }
    }

    returnOrder.status = status;
    if (refundMethod) returnOrder.refundMethod = refundMethod;
    if (adminNotes) returnOrder.adminNotes = adminNotes;

    await returnOrder.save();
    res.json(returnOrder);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error updating return status' });
  }
};

module.exports = {
  createReturnRequest,
  getMyReturns,
  getAllReturns,
  getReturnById,
  updateReturnStatus,
};
