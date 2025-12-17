const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  // REQUIRED for Custom ID logic (e.g., product/1, product/2)
  id: {
    type: Number,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  // FIELD 1: NEW PRICE
  new_price: {
    type: Number,
    required: true,
    min: 0
  },
  // FIELD 2: OLD PRICE
  old_price: {
    type: Number,
    min: 0
  },
  image: {
    type: String,
    required: true
  },
  // FIELD 3: BEST SELLER
  isBestSeller: {
    type: Boolean,
    default: false
  },
  // FIELD 4: RATING
  rating: {
    type: Number,
    default: 4
  },
  category: {
    type: String,
    default: 'frozen'
  },
  weight: {
    type: String,
    default: '400g'
  },
  stock: {
    type: Number,
    default: 100
  },
  available: {
    type: Boolean,
    default: true
  },
  // Link to User who created it (Optional but good practice)
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  strict: false
});

module.exports = mongoose.model('Product', productSchema);