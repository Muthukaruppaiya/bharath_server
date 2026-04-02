const Category = require('../models/Category');

// @desc    Get all categories
// @route   GET /api/categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get online-visible categories
// @route   GET /api/categories/online
const getOnlineCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isOnline: true });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a category
// @route   POST /api/categories
const createCategory = async (req, res) => {
  const { name, description, isOnline } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Please add a name' });
  }

  try {
    const categoryExists = await Category.findOne({ name });
    if (categoryExists) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const category = await Category.create({ name, description, isOnline: isOnline !== false });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const fields = ['name', 'description', 'isOnline', 'imageUrl'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        category[field] = req.body[field];
      }
    });

    await category.save();
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: 'Server Error during update' });
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    await Category.findByIdAndDelete(req.params.id);
    res.json({ id: req.params.id, message: 'Category removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error during deletion' });
  }
};

// @desc    Bulk toggle online visibility for categories
// @route   PATCH /api/categories/bulk-online
const bulkToggleOnline = async (req, res) => {
  try {
    const { categoryIds, isOnline } = req.body;
    if (!Array.isArray(categoryIds)) {
      return res.status(400).json({ message: 'categoryIds must be an array' });
    }

    await Category.updateMany(
      { _id: { $in: categoryIds } },
      { $set: { isOnline } }
    );

    res.json({ message: `Updated ${categoryIds.length} categories` });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { getCategories, getOnlineCategories, createCategory, updateCategory, deleteCategory, bulkToggleOnline };
