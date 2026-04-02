const express = require('express');
const router = express.Router();
const { registerCustomer, loginCustomer, getMe } = require('../controllers/onlineAuthController');
const { protectShop } = require('../middleware/shopAuthMiddleware');

router.post('/register', registerCustomer);
router.post('/login', loginCustomer);
router.get('/me', protectShop, getMe);

module.exports = router;
