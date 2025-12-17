const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');

// Import the Controller functions
const { 
  createOrder, 
  getUserOrders, 
  getAllOrders, 
  updateStatus 
} = require('../controllers/orderController');

// -------------------------------------------------------
// USER ROUTES
// -------------------------------------------------------

// @route   POST /api/orders
// @desc    Create new order
// @access  Private (User must be logged in)
router.post('/', protect, createOrder);

// @route   GET /api/orders/myorders
// @desc    Get logged in user's orders
// @access  Private
router.get('/myorders', protect, getUserOrders);


// -------------------------------------------------------
// ADMIN ROUTES
// -------------------------------------------------------

// @route   GET /api/orders
// @desc    Get all orders (for Admin Dashboard)
// @access  Private (Admin only)
router.get('/', protect, admin, getAllOrders); 

// @route   POST /api/orders/status
// @desc    Update order status (e.g., Pending -> Shipped)
// @access  Private (Admin only)
// Matches the AdminDashboard.jsx call
router.post('/status', protect, admin, updateStatus);

module.exports = router;