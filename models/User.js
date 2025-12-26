const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true, // Ensure email is always stored lowercase
      trim: true
    },
    password: {
      type: String,
      required: true,
    },
    // Determines access to Admin Dashboard
    role: {
      type: String,
      default: 'user',
      enum: ['user', 'admin'],
    },
    // Store cart items here { productId: quantity }
    cartData: {
      type: Object,
      default: {}
    },
    // Store default address
    address: {
      street: String,
      city: String,
      state: String,
      zip: String,
      country: String
    },
    rewardPoints: {
      type: Number,
      default: 0
    },
    referralCode: {
      type: String,
      unique: true,
      sparse: true // Allow null for existing users without immediate code
    }
  },
  {
    timestamps: true,
  }
);

// 1. Method to check if entered password matches the hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// 2. Middleware to encrypt password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);

module.exports = User;