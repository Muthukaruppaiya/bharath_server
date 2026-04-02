const express = require('express');
const router = express.Router();
const { lookupCustomer, saveCustomer } = require('../controllers/onlineCustomerController');

router.get('/lookup/:phone', lookupCustomer);
router.post('/', saveCustomer);

module.exports = router;
