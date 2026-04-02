const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  sku: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  purchaseRate: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  saleRate: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  unit: {
    type: String,
    default: 'meters', // meters, pieces
  },
  size: {
    type: String,
    default: '',
  },
  description: String,
  imageUrl: String,
  images: {
    type: [String],
    default: []
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  avgRating: {
    type: Number,
    default: 0,
  },
  totalReviews: {
    type: Number,
    default: 0,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Unisex'],
    default: 'Unisex'
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Product', productSchema);
