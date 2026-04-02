const OnlineOrder = require('../models/OnlineOrder');
const Product = require('../models/Product');
const { incrementUsage } = require('./couponController');

// Generate unique order code
const generateOrderCode = async () => {
    const date = new Date();
    const dateStr = date.toISOString().slice(2, 10).replace(/-/g, ''); // YYMMDD
    const count = await OnlineOrder.countDocuments();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ORD-${dateStr}-${(count + 1).toString().padStart(3, '0')}${random}`;
};

// @desc    Create a new online order
// @route   POST /api/online-orders
const createOrder = async (req, res) => {
    try {
        const { customerName, customerPhone, customerAddress, items, subtotal, deliveryFee, couponCode, couponDiscount, total, paymentMethod, notes } = req.body;

        if (!customerName || !customerPhone || !customerAddress || !items || items.length === 0) {
            return res.status(400).json({ message: 'Missing required information' });
        }

        const orderCode = await generateOrderCode();

        const order = await OnlineOrder.create({
            orderCode,
            customerName,
            customerPhone,
            customerAddress,
            items,
            subtotal,
            deliveryFee: deliveryFee || 0,
            couponCode: couponCode || null,
            couponDiscount: couponDiscount || 0,
            total,
            paymentMethod: paymentMethod || 'COD',
            paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Pending',
            notes
        });

        // Increment coupon usage if applied
        if (req.body.couponId) {
            await incrementUsage(req.body.couponId);
        }

        res.status(201).json(order);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error during order creation' });
    }
};

// @desc    Get user's online orders
// @route   GET /api/online-orders/my-orders
// @access  Private (OnlineCustomer)
const getMyOrders = async (req, res) => {
    try {
        const orders = await OnlineOrder.find({ customerPhone: req.customer.phone }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server Error fetching my orders' });
    }
};

// @desc    Get single order by ID for shop customer
// @route   GET /api/online-orders/my-orders/:id
// @access  Private (OnlineCustomer)
const getMyOrderById = async (req, res) => {
    try {
        const order = await OnlineOrder.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });
        if (order.customerPhone !== req.customer.phone) {
            return res.status(403).json({ message: 'Not authorized to view this order' });
        }
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all online orders
// @route   GET /api/online-orders
const getOrders = async (req, res) => {
    try {
        const orders = await OnlineOrder.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server Error fetching orders' });
    }
};

// @desc    Get order by ID
// @route   GET /api/online-orders/:id
const getOrderById = async (req, res) => {
    try {
        const order = await OnlineOrder.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update order status
// @route   PUT /api/online-orders/:id/status
const updateOrderStatus = async (req, res) => {
    const { status } = req.body;
    try {
        const order = await OnlineOrder.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        order.status = status;
        await order.save();
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getMyOrderById,
    getOrders,
    getOrderById,
    updateOrderStatus
};
