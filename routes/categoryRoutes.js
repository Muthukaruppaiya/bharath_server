const express = require('express');
const router = express.Router();
const { getCategories, getOnlineCategories, createCategory, updateCategory, deleteCategory, bulkToggleOnline } = require('../controllers/categoryController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/online', getOnlineCategories);
router.get('/', getCategories);
router.post('/', protect, adminOnly, createCategory);
router.patch('/bulk-online', protect, adminOnly, bulkToggleOnline);
router.put('/:id', protect, adminOnly, updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

module.exports = router;
