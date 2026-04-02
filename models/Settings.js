const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  storeName: {
    type: String,
    default: 'Bharath Textiles',
  },
  phone: String,
  email: String,
  address: String,
  billHeader: {
    type: String,
    default: 'Thank you for choosing Bharath Textiles!',
  },
  billFooter: {
    type: String,
    default: 'No exchange without original bill.',
  },
  taxPercentage: {
    type: Number,
    default: 5,
  },
  // Online Store Settings
  onlineStore: {
    isEnabled: { type: Boolean, default: true },
    storeTagline: { type: String, default: 'The Art of Fine Textiles' },
    announcementBanner: { type: String, default: '' },
    announcementEnabled: { type: Boolean, default: false },
    freeDeliveryEnabled: { type: Boolean, default: true },
    minOrderAmount: { type: Number, default: 0 },
    deliveryInfo: { type: String, default: 'Free delivery on all orders' },
    returnPolicy: { type: String, default: '7 days easy return policy' },
    contactPhone: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    whatsappNumber: { type: String, default: '' },
    instagramHandle: { type: String, default: '' },
    facebookPage: { type: String, default: '' },
  },
  lastUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Settings', settingsSchema);
