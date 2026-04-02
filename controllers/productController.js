const Product = require('../models/Product');
const Category = require('../models/Category');

// @desc    Generate next SKU based on product name's first letter
// @route   GET /api/products/generate-sku?name=<productName>
const generateSku = async (req, res) => {
  try {
    const { name } = req.query;
    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Product name is required' });
    }

    const firstLetter = name.trim()[0].toUpperCase();

    // Find all products whose SKU starts with this letter followed by digits
    const regex = new RegExp(`^${firstLetter}(\\d+)`, 'i');
    const existingProducts = await Product.find({ sku: { $regex: regex } }).select('sku');

    // Extract the numeric parts and find the max
    let maxNum = 0;
    existingProducts.forEach(p => {
      const match = p.sku.match(regex);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxNum) maxNum = num;
      }
    });

    const nextNum = maxNum + 1;
    const sku = `${firstLetter}${String(nextNum).padStart(3, '0')}`;

    res.json({ sku });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all products
// @route   GET /api/products
const getProducts = async (req, res) => {
  try {
    const products = await Product.find().populate('category');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a product
// @route   POST /api/products
const createProduct = async (req, res) => {
  const { name, sku, category, purchaseRate, saleRate, stock, unit, size, description, imageUrl, images, isOnline, gender } = req.body;

  if (!name || !sku || !category || purchaseRate === undefined || saleRate === undefined) {
    return res.status(400).json({ message: 'Please add all required fields' });
  }

  try {
    const productExists = await Product.findOne({ sku });
    if (productExists) {
      return res.status(400).json({ message: 'Product with this SKU already exists' });
    }

    const product = await Product.create({
      name, sku, category, purchaseRate, saleRate, stock, unit, size, description, imageUrl, images: images || [], isOnline, gender: gender || 'Unisex'
    });

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update product stock
// @route   PATCH /api/products/:id/stock
const updateStock = async (req, res) => {
  const { quantityChange } = req.body; // Positive to add, negative to subtract

  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.stock += quantityChange;
    if (product.stock < 0) product.stock = 0; // Safeguard

    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('category');

    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: 'Server Error during update' });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({ id: req.params.id, message: 'Product removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error during deletion' });
  }
};

// @desc    Bulk import products
// @route   POST /api/products/bulk
const bulkImport = async (req, res) => {
  try {
    const { products } = req.body;
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: 'No valid products array provided' });
    }

    const categories = await Category.find();
    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    // Process each row sequentially to catch specific errors
    for (let i = 0; i < products.length; i++) {
        const row = products[i];
        const rowNum = i + 2; // Assuming row 1 is headers

        if (!row.name || !row.sku || !row.categoryName || row.purchaseRate === undefined || row.saleRate === undefined) {
          errors.push({ row: rowNum, sku: row.sku || 'N/A', reason: 'Missing required fields (name, sku, categoryName, purchaseRate, saleRate)' });
          errorCount++;
          continue;
        }

        const category = categories.find(c => c.name.toLowerCase() === row.categoryName.toLowerCase());
        if (!category) {
          errors.push({ row: rowNum, sku: row.sku, reason: `Category '${row.categoryName}' not found in database.` });
          errorCount++;
          continue;
        }

        try {
          const productExists = await Product.findOne({ sku: row.sku });
          if (productExists) {
            errors.push({ row: rowNum, sku: row.sku, reason: `SKU '${row.sku}' already exists.` });
            errorCount++;
            continue;
          }

          await Product.create({
            name: row.name,
            sku: row.sku,
            category: category._id,
            purchaseRate: parseFloat(row.purchaseRate),
            saleRate: parseFloat(row.saleRate),
            stock: parseInt(row.stock || 0),
            unit: row.unit || 'meters',
            size: row.size || '',
            description: row.description || ''
          });
          
          successCount++;
        } catch (err) {
            errors.push({ row: rowNum, sku: row.sku, reason: err.message });
            errorCount++;
        }
    }

    res.status(200).json({
      successCount,
      errorCount,
      errors
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during bulk import' });
  }
};

// @desc    Bulk toggle online visibility for products
// @route   PATCH /api/products/bulk-online
const bulkToggleOnline = async (req, res) => {
  try {
    const { productIds, isOnline } = req.body;
    if (!Array.isArray(productIds)) {
      return res.status(400).json({ message: 'productIds must be an array' });
    }

    await Product.updateMany(
      { _id: { $in: productIds } },
      { $set: { isOnline } }
    );

    res.json({ message: `Updated ${productIds.length} products` });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all products for shop (public)
// @route   GET /api/products/shop
const getShopProducts = async (req, res) => {
  try {
    const products = await Product.find({ isOnline: true, stock: { $gt: 0 } }).populate('category');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { getProducts, createProduct, updateStock, updateProduct, deleteProduct, bulkImport, generateSku, getShopProducts, bulkToggleOnline };
