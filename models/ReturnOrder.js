const mongoose = require('mongoose');

const returnItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  name: String,
  sku: String,
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  price: {
    type: Number,
    required: true,
  },
  total: {
    type: Number,
    required: true,
  },
  size: String,
  reason: {
    type: String,
    required: true,
  },
});

const returnOrderSchema = new mongoose.Schema({
  returnCode: {
    type: String,
    unique: true,
    required: true,
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'OnlineOrder',
    required: true,
  },
  orderCode: {
    type: String,
    required: true,
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'OnlineCustomer',
    required: true,
  },
  customerName: {
    type: String,
    required: true,
  },
  customerPhone: {
    type: String,
    required: true,
  },
  items: [returnItemSchema],
  totalRefundAmount: {
    type: Number,
    required: true,
  },
  returnReason: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Requested', 'Approved', 'Rejected', 'Pickup Scheduled', 'Picked Up', 'Refund Processing', 'Refunded'],
    default: 'Requested',
  },
  refundMethod: {
    type: String,
    enum: ['Original Payment', 'Store Credit', 'Bank Transfer'],
    default: 'Original Payment',
  },
  adminNotes: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

returnOrderSchema.pre('save', function () {
  this.updatedAt = Date.now();
});

module.exports = mongoose.model('ReturnOrder', returnOrderSchema);
