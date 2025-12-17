const mongoose = require('mongoose');

const promoSchema = new mongoose.Schema({
  code: { 
    type: String, 
    required: true, 
    unique: true,
    uppercase: true, // Auto-convert "sale10" to "SALE10"
    trim: true
  },
  discountType: {
    type: String,
    enum: ['percent', 'fixed'], // e.g., 10% off vs \$10 off
    default: 'percent'
  },
  discountValue: { 
    type: Number, 
    required: true,
    min: 0
  }, 
  minOrderAmount: {
    type: Number,
    default: 0 // Minimum cart value required to apply code
  },
  maxDiscountAmount: {
    type: Number, // Useful for % codes (e.g. 50% off up to \$100)
  },
  expiryDate: {
    type: Date
  },
  usageLimit: {
    type: Number, // Total times this code can be used globally
    default: 1000
  },
  usedCount: {
    type: Number,
    default: 0
  },
  active: { 
    type: Boolean, 
    default: true 
  }
}, { timestamps: true });

// Method to check if promo is valid
promoSchema.methods.isValid = function(cartTotal) {
  if (!this.active) return false;
  if (this.expiryDate && new Date() > this.expiryDate) return false;
  if (this.usageLimit && this.usedCount >= this.usageLimit) return false;
  if (cartTotal < this.minOrderAmount) return false;
  return true;
};

module.exports = mongoose.model('Promo', promoSchema);