const express = require('express');
const router = express.Router();
const Order = require('../models/Order'); // Use the correct Model
const { protect, admin } = require('../middleware/authMiddleware');

// -------------------------------------------------------
// 1. CREATE ORDER
// @route   POST /api/orders
// -------------------------------------------------------
router.post('/', protect, async (req, res) => {
  try {
    const { 
      orderItems, 
      shippingAddress, 
      totalPrice, 
      paymentMethod 
    } = req.body;

    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    } 

    const order = new Order({
      user: req.user._id, // Get User ID from Token (Secure)
      items: orderItems,  // Map frontend 'orderItems' to Schema 'items'
      totalAmount: totalPrice,
      deliveryAddress: shippingAddress,
      paymentMethod: paymentMethod || 'online',
      status: 'pending'
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -------------------------------------------------------
// 2. GET ALL ORDERS (Admin Only)
// @route   GET /api/orders
// -------------------------------------------------------
router.get('/', protect, admin, async (req, res) => {
  try {
    // Populate User Name and Email
    const orders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
      
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders' });
  }
});

// -------------------------------------------------------
// 3. UPDATE TO DELIVERED (Admin Only)
// @route   PUT /api/orders/:id/deliver
// -------------------------------------------------------
router.put('/:id/deliver', protect, admin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.status = 'delivered'; // Update Enum Status
      order.paymentStatus = 'paid'; // Assume paid if delivered
      
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -------------------------------------------------------
// 4. GET MY ORDERS (User)
// @route   GET /api/orders/myorders
// -------------------------------------------------------
router.get('/myorders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;