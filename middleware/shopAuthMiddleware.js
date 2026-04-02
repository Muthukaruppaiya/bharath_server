const jwt = require('jsonwebtoken');
const OnlineCustomer = require('../models/OnlineCustomer');

const protectShop = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.customer = await OnlineCustomer.findById(decoded.id).select('-password');

      if (!req.customer) {
        return res.status(401).json({ message: 'Customer not found' });
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized for shop' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { protectShop };
