const express = require('express');
const router = express.Router();
const { getProducts, createProduct, updateStock, updateProduct, deleteProduct, bulkImport, generateSku, getShopProducts, bulkToggleOnline } = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');

router.get('/shop', getShopProducts);
router.get('/generate-sku', protect, generateSku);
router.get('/', getProducts);
router.post('/bulk', protect, bulkImport);
router.patch('/bulk-online', protect, bulkToggleOnline);
router.post('/', protect, createProduct);
router.patch('/:id/stock', protect, updateStock);
router.put('/:id', protect, updateProduct);
router.delete('/:id', protect, deleteProduct);

module.exports = router;
