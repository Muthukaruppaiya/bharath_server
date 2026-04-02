const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const OnlineCustomer = require('../models/OnlineCustomer');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register new online customer
// @route   POST /api/online-auth/register
exports.registerCustomer = async (req, res) => {
  const { name, email, phone, password, gender } = req.body;

  if (!name || !email || !password || !phone) {
    return res.status(400).json({ message: 'Please add all required fields' });
  }

  const customerExists = await OnlineCustomer.findOne({ $or: [{ email }, { phone }] });

  if (customerExists) {
    return res.status(400).json({ message: 'Customer already exists with this email or phone' });
  }

  const customer = await OnlineCustomer.create({
    name,
    email,
    phone,
    password,
    gender: gender || 'Other'
  });

  if (customer) {
    res.status(201).json({
      _id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      gender: customer.gender,
      token: generateToken(customer._id),
    });
  } else {
    res.status(400).json({ message: 'Invalid customer data' });
  }
};

// @desc    Authenticate online customer
// @route   POST /api/online-auth/login
exports.loginCustomer = async (req, res) => {
  const { email, password } = req.body;

  const customer = await OnlineCustomer.findOne({ email });

  if (customer && (await bcrypt.compare(password, customer.password))) {
    res.json({
      _id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      gender: customer.gender,
      addressLine: customer.address || '',
      city: customer.city || '',
      pincode: customer.pincode || '',
      token: generateToken(customer._id),
    });
  } else {
    res.status(401).json({ message: 'Invalid email or password' });
  }
};

// @desc    Get customer profile
// @route   GET /api/online-auth/me
exports.getMe = async (req, res) => {
  res.status(200).json(req.customer);
};
