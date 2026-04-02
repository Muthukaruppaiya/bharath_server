const Customer = require('../models/Customer');

// @desc    Get all customers
// @route   GET /api/customers
const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ name: 1 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a customer
// @route   POST /api/customers
const createCustomer = async (req, res) => {
  const { name, phone, email, address } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ message: 'Name and phone required' });
  }

  try {
    const exists = await Customer.findOne({ phone });
    if (exists) return res.status(400).json({ message: 'Customer phone already exists' });

    const customer = await Customer.create({ name, phone, email, address });
    res.status(201).json(customer);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { getCustomers, createCustomer };
